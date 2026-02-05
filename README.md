# Playwright + llamaCPP + LiquidAI 

A project to experiment with the Model Context Protocol (MCP) using a local LLM backend. This setup connects an LLM (via `llama-server`) to browser automation tools provided by Playwright MCP.

## Features

- **Local LLM Backend**: Uses `llama.cpp`'s `llama-server` for OpenAI-compatible API.
- **MCP Integration**: Connects to `@playwright/mcp` to allow the LLM to control a browser.
- **Tool Calling**: Demonstrates how to convert MCP tools into OpenAI tool formats for local LLM consumption.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later recommended)
- [llama.cpp](https://github.com/ggerganov/llama.cpp) (specifically the `llama-server` binary)
- The following model file: `lfm2.5-1.2b-instruct-q4_k_m.gguf`

## Setup and Running

### 1. Start the Llama Server

Run the `llama-server` with the specified model to provide the OpenAI-compatible API on `http://localhost:8080`:

```bash
./llama-server -m lfm2.5-1.2b-instruct-q4_k_m.gguf
```

### 2. Install Dependencies

In a separate terminal, install the project dependencies:

```bash
npm install
```

### 3. Run the Application

Execute the main script:

```bash
node app.js
```

## How it Works

1. **MCP Connection**: The app connects to the Playwright MCP server using `npx @playwright/mcp@latest`.
2. **Tool Mapping**: It fetches available tools from the MCP server and maps them to the format expected by the OpenAI SDK.
3. **OpenAI Client**: It configures an `OpenAI` client to point to the local `llama-server`.
4. **Execution Loop**: The LLM receives a prompt, decides which browser tools to call, and the app executes those tools through the MCP client, feeding the results back to the LLM for a final response.
