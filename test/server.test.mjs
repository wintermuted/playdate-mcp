import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

// Starts the server from source over stdio, as an MCP client would. Node strips the TypeScript types.
test('the server lists its tools', async () => {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('../src/index.ts', import.meta.url))],
  });
  const client = new Client({ name: 'playdate-mcp-test', version: '0.0.0' });
  await client.connect(transport);
  try {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name).sort(), [
      'build_game',
      'get_build_errors',
      'read_pdxinfo',
      'run_lua_tests',
      'run_simulator',
    ]);
  } finally {
    await client.close();
  }
});
