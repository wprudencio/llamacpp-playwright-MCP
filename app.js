import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import OpenAI from "openai";

// 1. Connect to Playwright MCP
const transport = new StdioClientTransport({
    command: "npx",
    args: [
        "@playwright/mcp@latest",
    ],
});

const mcp = new Client(
    { name: "llama-mcp-client", version: "1.0.0" },
    { capabilities: { tools: {} } }
);

await mcp.connect(transport);

// 2. Get available tools from MCP
const toolsList = await mcp.listTools();

// 3. Convert MCP tools to OpenAI tool format
const tools = toolsList.tools.map(tool => ({
    type: "function",
    function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.inputSchema,
    },
}));

// 4. Connect to llama.cpp
const openai = new OpenAI({
    apiKey: "none",
    baseURL: "http://localhost:8080/v1",
});

// 5. Ask LLM what to do (with tools available)
let messages = [
    {
        role: "system",
        content: `You are a Playwright browser automation assistant.

CRITICAL: You must use tools for all browser operations. You cannot browse without tools.

`,
    },
    {
        role: "user",
        content: `navigate https://news.ycombinator.com using the playwright tool`,
    },
];

const completion = await openai.chat.completions.create({
    model: "llama",
    messages: messages,
    tools: tools, // Pass the MCP tools here
    tool_choice: "auto",
    temperature: 0.1
});

const responseMessage = completion.choices[0].message;
console.log("AI Response:", responseMessage);

// 6. If AI wants to call tools, execute them
if (responseMessage.tool_calls) {
    for (const toolCall of responseMessage.tool_calls) {
        console.log(`\nCalling tool: ${toolCall.function.name}`);
        console.log(`Arguments:`, toolCall.function.arguments);

        const result = await mcp.callTool({
            name: toolCall.function.name,
            arguments: JSON.parse(toolCall.function.arguments),
        });

        console.log("Tool result:", result);

        // Add tool result to conversation
        messages.push(responseMessage);
        messages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify(result.content),
        });

        messages.push(
            {
                role: "user",
                content: `using the tool text result, list 5 news title the word upvote is not part of the title`,
            },
        )
    }

    // 7. Get final response from AI after tool execution
    const finalCompletion = await openai.chat.completions.create({
        model: "llama",
        messages: messages,
        temperature: 0.1
    });

    console.log("\nFinal AI Response:", finalCompletion.choices[0].message.content);

    // Check usage
    console.log("Token usage:", completion.usage);
    console.log("Prompt tokens:", completion.usage?.prompt_tokens);
    console.log("Completion tokens:", completion.usage?.completion_tokens);
    console.log("Total tokens:", completion.usage?.total_tokens);
}