#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { resolve, join } from 'node:path';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';

const execFileAsync = promisify(execFile);

// ---- SDK path resolution -----------------------------------------------

/**
 * Returns the Playdate SDK folder to use, after checking that it exists.
 *
 * @param sdkPath - The SDK folder from a tool's input. Defaults to `PLAYDATE_SDK_PATH`, then to
 *   `Developer/PlaydateSDK` in `HOME`, or in `/Users/Shared` when `HOME` isn't set.
 * @throws `Error` if the folder doesn't exist. The message names the folder it checked.
 */
function resolveSdkPath(sdkPath?: string): string {
  const candidate =
    sdkPath ??
    process.env['PLAYDATE_SDK_PATH'] ??
    join(process.env['HOME'] ?? '/Users/Shared', 'Developer', 'PlaydateSDK');

  if (!existsSync(candidate)) {
    throw new Error(
      `Playdate SDK not found at: ${candidate}. ` +
        `Set PLAYDATE_SDK_PATH or pass sdkPath explicitly.`,
    );
  }
  return candidate;
}

// ---- MCP Server --------------------------------------------------------

const server = new McpServer({ name: 'playdate', version: '0.1.0' });

// Tool: build_game
server.registerTool(
  'build_game',
  {
    description:
      'Compile a Playdate Lua project using pdc. Returns build success, ' +
      'full compiler output, and the path to the .pdx bundle.',
    inputSchema: z.object({
      projectPath: z
        .string()
        .optional()
        .describe('Absolute path to the project root. Defaults to cwd.'),
      sdkPath: z
        .string()
        .optional()
        .describe('Path to Playdate SDK. Defaults to $PLAYDATE_SDK_PATH.'),
    }),
  },
  async ({ projectPath, sdkPath }) => {
    const root = resolve(projectPath ?? process.cwd());
    let sdk: string;
    try {
      sdk = resolveSdkPath(sdkPath);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({ success: false, output: msg, pdxPath: null }),
          },
        ],
      };
    }

    const pdc = join(sdk, 'bin', 'pdc');
    const src = join(root, 'src');
    const out = join(root, 'build', 'game.pdx');

    try {
      const { stdout, stderr } = await execFileAsync(pdc, [src, out], {
        env: { ...process.env, PLAYDATE_SDK_PATH: sdk },
      });
      const output = [stdout, stderr].filter(Boolean).join('\n');
      return {
        content: [
          { type: 'text' as const, text: JSON.stringify({ success: true, output, pdxPath: out }) },
        ],
      };
    } catch (err: unknown) {
      const e = err as NodeJS.ErrnoException & { stdout?: string; stderr?: string };
      const output = [e.stdout, e.stderr].filter(Boolean).join('\n');
      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({ success: false, output, pdxPath: null }),
          },
        ],
      };
    }
  },
);

// Tool: run_simulator
server.registerTool(
  'run_simulator',
  {
    description:
      'Launch the Playdate Simulator with a .pdx bundle. ' +
      'The simulator opens in the background; this tool returns immediately.',
    inputSchema: z.object({
      pdxPath: z
        .string()
        .optional()
        .describe('Path to the .pdx bundle. Defaults to build/game.pdx in cwd.'),
      sdkPath: z.string().optional().describe('Path to Playdate SDK.'),
    }),
  },
  async ({ pdxPath, sdkPath }) => {
    let sdk: string;
    try {
      sdk = resolveSdkPath(sdkPath);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ launched: false, error: msg }) }],
      };
    }

    const resolvedPdx = resolve(pdxPath ?? join(process.cwd(), 'build', 'game.pdx'));
    const simulatorBin = join(
      sdk,
      'bin',
      'Playdate Simulator.app',
      'Contents',
      'MacOS',
      'Playdate Simulator',
    );

    if (!existsSync(simulatorBin)) {
      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({
              launched: false,
              error: `Simulator binary not found at: ${simulatorBin}`,
            }),
          },
        ],
      };
    }

    if (!existsSync(resolvedPdx)) {
      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({
              launched: false,
              error: `PDX bundle not found at: ${resolvedPdx}`,
            }),
          },
        ],
      };
    }

    const child = spawn(simulatorBin, [resolvedPdx], { detached: true, stdio: 'ignore' });
    child.unref();

    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify({
            launched: true,
            simulatorPath: simulatorBin,
            pdxPath: resolvedPdx,
          }),
        },
      ],
    };
  },
);

// Tool: run_lua_tests
server.registerTool(
  'run_lua_tests',
  {
    description:
      'Run desktop Lua unit tests (*_test.lua files). ' +
      'No Playdate runtime required — models and systems can be tested this way.',
    inputSchema: z.object({
      testDir: z
        .string()
        .optional()
        .describe('Directory containing *_test.lua files. Defaults to tests/ in cwd.'),
      testFile: z.string().optional().describe('Path to a specific test file (overrides testDir).'),
    }),
  },
  async ({ testDir, testFile }) => {
    const luaTestFiles: string[] = [];

    if (testFile) {
      luaTestFiles.push(resolve(testFile));
    } else {
      const dir = resolve(testDir ?? join(process.cwd(), 'tests'));
      if (!existsSync(dir)) {
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({
                passed: 0,
                failed: 0,
                output: [`Test directory not found: ${dir}`],
              }),
            },
          ],
        };
      }
      for (const entry of readdirSync(dir)) {
        if (entry.endsWith('_test.lua')) luaTestFiles.push(join(dir, entry));
      }
    }

    if (luaTestFiles.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({ passed: 0, failed: 0, output: ['No *_test.lua files found.'] }),
          },
        ],
      };
    }

    let passed = 0;
    let failed = 0;
    const outputLines: string[] = [];

    for (const file of luaTestFiles) {
      try {
        const { stdout, stderr } = await execFileAsync('lua', [file]);
        outputLines.push(`PASS: ${file}`);
        if (stdout) outputLines.push(...stdout.split('\n').filter(Boolean));
        if (stderr) outputLines.push(...stderr.split('\n').filter(Boolean));
        passed++;
      } catch (err: unknown) {
        const e = err as NodeJS.ErrnoException & { stdout?: string; stderr?: string };
        const out = [e.stdout, e.stderr].filter(Boolean).join('\n');
        outputLines.push(`FAIL: ${file}`, ...out.split('\n').filter(Boolean));
        failed++;
      }
    }

    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify({ passed, failed, output: outputLines }),
        },
      ],
    };
  },
);

// Tool: get_build_errors
server.registerTool(
  'get_build_errors',
  {
    description:
      'Compile the project with pdc and return structured compiler errors ' +
      'parsed from the output: file, line, message, severity.',
    inputSchema: z.object({
      projectPath: z.string().optional(),
      sdkPath: z.string().optional(),
    }),
  },
  async ({ projectPath, sdkPath }) => {
    const root = resolve(projectPath ?? process.cwd());
    let sdk: string;
    try {
      sdk = resolveSdkPath(sdkPath);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ errors: [], rawOutput: msg }) }],
      };
    }

    const pdc = join(sdk, 'bin', 'pdc');
    const src = join(root, 'src');
    const out = join(root, 'build', 'game.pdx');
    let rawOutput = '';

    try {
      const { stdout, stderr } = await execFileAsync(pdc, [src, out], {
        env: { ...process.env, PLAYDATE_SDK_PATH: sdk },
      });
      rawOutput = [stdout, stderr].filter(Boolean).join('\n');
    } catch (err: unknown) {
      const e = err as NodeJS.ErrnoException & { stdout?: string; stderr?: string };
      rawOutput = [e.stdout, e.stderr].filter(Boolean).join('\n');
    }

    const errors: Array<{ file: string; line: number; message: string; severity: string }> = [];
    for (const line of rawOutput.split('\n')) {
      const match = line.match(/^(.+\.lua):(\d+):\s*(.+)$/);
      if (match) {
        const [, file, lineNum, message] = match;
        errors.push({
          file: file ?? '',
          line: parseInt(lineNum ?? '0', 10),
          message: (message ?? '').trim(),
          severity: (message ?? '').toLowerCase().includes('warning') ? 'warning' : 'error',
        });
      }
    }

    return { content: [{ type: 'text' as const, text: JSON.stringify({ errors, rawOutput }) }] };
  },
);

// Tool: read_pdxinfo
server.registerTool(
  'read_pdxinfo',
  {
    description: 'Read and parse the pdxinfo metadata file for a Playdate project.',
    inputSchema: z.object({
      projectPath: z.string().optional().describe('Project root directory. Defaults to cwd.'),
    }),
  },
  async ({ projectPath }) => {
    const root = resolve(projectPath ?? process.cwd());
    const pdxinfoPath = join(root, 'pdxinfo');

    if (!existsSync(pdxinfoPath)) {
      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({ error: `pdxinfo not found at: ${pdxinfoPath}` }),
          },
        ],
      };
    }

    const content = readFileSync(pdxinfoPath, 'utf-8');
    const metadata: Record<string, string> = {};
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq > 0) {
        metadata[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
      }
    }

    return { content: [{ type: 'text' as const, text: JSON.stringify(metadata) }] };
  },
);

// ---- Connect -----------------------------------------------------------

const transport = new StdioServerTransport();
await server.connect(transport);
