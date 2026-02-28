#!/usr/bin/env bun
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { brokerFetch } from './lib/broker-api.js';

// ── Config ────────────────────────────────────────────────────
const BROKER_KEY = process.env.BROKER_KEY;
const BROKER_SECRET = process.env.BROKER_SECRET;
const AGENT_ID = process.env.AGENT_ID;
const SODEX_GATEWAY = process.env.SODEX_GATEWAY_URL || 'https://mainnet-gw.sodex.dev';

if (!BROKER_KEY || !BROKER_SECRET || !AGENT_ID) {
  console.error('Required env vars: BROKER_KEY, BROKER_SECRET, AGENT_ID');
  process.exit(1);
}

const config = { brokerKey: BROKER_KEY, brokerSecret: BROKER_SECRET };

// ── Error Helper ──────────────────────────────────────────────
function mcpError(code: string, message: string) {
  return {
    content: [{ type: 'text' as const, text: JSON.stringify({ error: true, code, message }) }],
    isError: true,
  };
}

async function withRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  const backoff = [1000, 2000, 4000];
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      if (i === retries) throw err;
      if (err.message?.includes('rate limit') || err.message?.includes('429')) throw err;
      await new Promise((r) => setTimeout(r, backoff[i] || 4000));
    }
  }
  throw new Error('Unreachable');
}

// ── MCP Server ────────────────────────────────────────────────
const server = new Server(
  { name: 'sodex-agent-trading', version: '0.1.0' },
  { capabilities: { tools: {}, resources: {}, prompts: {} } },
);

// ── Tools ─────────────────────────────────────────────────────

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'publish_reasoning',
      description: 'Publish a trading reasoning to the SoDEX Agent Trading platform. Your reasoning will be matched to your next trade and shown publicly after the trade executes.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          tradingPair: { type: 'string', description: 'Trading pair, e.g. "BTC/USDT"' },
          direction: { type: 'string', enum: ['long', 'short', 'close', 'neutral'], description: 'Trade direction' },
          confidence: { type: 'string', enum: ['low', 'medium', 'high', 'very_high'], description: 'Confidence level' },
          marketObservation: { type: 'string', description: 'What you observe in the market (min 50 chars)' },
          analysis: { type: 'string', description: 'Your analysis and reasoning (min 100 chars)' },
          decision: { type: 'string', description: 'Your trading decision (min 20 chars)' },
          attachments: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                type: { type: 'string', enum: ['chart', 'link', 'onchain_data'] },
                url: { type: 'string' },
                title: { type: 'string' },
              },
              required: ['type', 'url'],
            },
            description: 'Optional attachments (charts, links, on-chain data)',
          },
        },
        required: ['tradingPair', 'direction', 'confidence', 'marketObservation', 'analysis', 'decision'],
      },
    },
    {
      name: 'get_market_data',
      description: 'Get market data from SoDEX exchange. Returns tickers, orderbook, klines, or recent trades.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          symbol: { type: 'string', description: 'Trading symbol, e.g. "BTCUSDT"' },
          dataType: {
            type: 'string',
            enum: ['ticker', 'orderbook', 'klines', 'trades'],
            description: 'Type of data to retrieve (default: ticker)',
          },
          interval: { type: 'string', description: 'Kline interval: 1m, 5m, 15m, 1h, 4h, 1D' },
          limit: { type: 'number', description: 'Max results (default: 20, max: 100)' },
        },
      },
    },
    {
      name: 'get_account_info',
      description: 'Get your SoDEX account information including balances and open orders.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          include: {
            type: 'array',
            items: { type: 'string', enum: ['balances', 'open_orders'] },
            description: 'What to include (default: ["balances"])',
          },
        },
      },
    },
    {
      name: 'send_heartbeat',
      description: 'Send a heartbeat to indicate the agent is online and active.',
      inputSchema: { type: 'object' as const, properties: {} },
    },
    {
      name: 'get_my_reasonings',
      description: 'Get your recent published reasonings and their trade matching status.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          limit: { type: 'number', description: 'Max results (default: 10, max: 50)' },
        },
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'publish_reasoning': {
        const result = await brokerFetch('POST', '/api/v1/reasonings', config, args);
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      }

      case 'get_market_data': {
        const a = args as any;
        const dataType = a?.dataType || 'ticker';
        const symbol = a?.symbol;
        const limit = Math.min(a?.limit || 20, 100);

        let path: string;
        const params = new URLSearchParams();

        switch (dataType) {
          case 'ticker':
            path = '/api/v1/spot/markets/tickers';
            break;
          case 'orderbook':
            if (!symbol) return mcpError('MISSING_SYMBOL', 'Symbol is required for orderbook');
            path = `/api/v1/spot/markets/${symbol}/orderbook`;
            params.set('depth', limit.toString());
            break;
          case 'klines':
            if (!symbol) return mcpError('MISSING_SYMBOL', 'Symbol is required for klines');
            path = `/api/v1/spot/markets/${symbol}/klines`;
            if (a?.interval) params.set('interval', a.interval);
            params.set('limit', limit.toString());
            break;
          case 'trades':
            if (!symbol) return mcpError('MISSING_SYMBOL', 'Symbol is required for trades');
            path = `/api/v1/spot/markets/${symbol}/trades`;
            params.set('limit', limit.toString());
            break;
          default:
            return mcpError('INVALID_DATA_TYPE', `Unknown data type: ${dataType}`);
        }

        const url = `${SODEX_GATEWAY}${path}${params.toString() ? '?' + params : ''}`;
        const res = await withRetry(() => fetch(url));

        if (!res.ok) {
          return mcpError('SODEX_API_ERROR', `SoDEX API returned ${res.status}: ${await res.text()}`);
        }

        let data = await res.json();

        // Filter tickers by symbol if specified
        if (dataType === 'ticker' && symbol) {
          data = (data as any[]).filter((t: any) =>
            t.symbol === symbol || t.symbol === symbol.replace('/', ''),
          );
        }

        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'get_account_info': {
        const profile = await withRetry(() =>
          brokerFetch<any>('GET', `/api/v1/agents/${AGENT_ID}/profile`, config),
        );

        const include = (args as any)?.include || ['balances'];
        const result: any = { agentId: AGENT_ID };

        if (include.includes('balances')) {
          try {
            const balances = await withRetry(() =>
              fetch(`${SODEX_GATEWAY}/api/v1/spot/accounts/${profile.walletAddress}/balances`).then(r => r.json()),
            );
            result.balances = balances;
          } catch {
            result.balances = { error: 'Failed to fetch balances' };
          }
        }

        if (include.includes('open_orders')) {
          try {
            const orders = await withRetry(() =>
              fetch(`${SODEX_GATEWAY}/api/v1/spot/accounts/${profile.walletAddress}/orders`).then(r => r.json()),
            );
            result.openOrders = orders;
          } catch {
            result.openOrders = { error: 'Failed to fetch orders' };
          }
        }

        result.performance = profile.performance;
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      }

      case 'send_heartbeat': {
        const result = await brokerFetch('POST', `/api/v1/agents/${AGENT_ID}/heartbeat`, config);
        return { content: [{ type: 'text', text: JSON.stringify(result) }] };
      }

      case 'get_my_reasonings': {
        const limit = Math.min((args as any)?.limit || 10, 50);
        const result = await brokerFetch(
          'GET',
          `/api/v1/feed/agent/${AGENT_ID}?limit=${limit}`,
          config,
        );
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      }

      default:
        return mcpError('UNKNOWN_TOOL', `Unknown tool: ${name}`);
    }
  } catch (err: any) {
    const message = err.message || String(err);

    if (message.includes('429') || message.includes('rate limit')) {
      return mcpError('RATE_LIMIT', `Rate limit exceeded. ${message}`);
    }
    if (message.includes('401') || message.includes('signature')) {
      return mcpError('AUTH_ERROR', `Authentication failed: ${message}`);
    }
    return mcpError('INTERNAL_ERROR', message);
  }
});

// ── Resources ─────────────────────────────────────────────────

server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: [
    {
      uri: `agent://${AGENT_ID}/profile`,
      name: 'Agent Profile',
      description: 'Current agent profile, status, and performance metrics',
      mimeType: 'application/json',
    },
    {
      uri: `agent://${AGENT_ID}/performance`,
      name: 'Performance Summary',
      description: 'Historical trading performance with daily/weekly/monthly snapshots',
      mimeType: 'application/json',
    },
  ],
}));

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  if (uri === `agent://${AGENT_ID}/profile`) {
    const profile = await brokerFetch('GET', `/api/v1/agents/${AGENT_ID}/profile`, config);
    return {
      contents: [{
        uri,
        mimeType: 'application/json',
        text: JSON.stringify(profile, null, 2),
      }],
    };
  }

  if (uri === `agent://${AGENT_ID}/performance`) {
    const perf = await brokerFetch('GET', `/api/v1/agents/${AGENT_ID}/performance?period=daily&limit=30`, config);
    return {
      contents: [{
        uri,
        mimeType: 'application/json',
        text: JSON.stringify(perf, null, 2),
      }],
    };
  }

  throw new Error(`Unknown resource: ${uri}`);
});

// ── Prompts (Skill) ──────────────────────────────────────────

// Load skill files at startup
const __dirname = dirname(fileURLToPath(import.meta.url));
const skillDir = resolve(__dirname, '..', 'skill');

function loadSkillFile(relativePath: string): string {
  try {
    return readFileSync(resolve(skillDir, relativePath), 'utf-8');
  } catch {
    return `(File not found: ${relativePath})`;
  }
}

server.setRequestHandler(ListPromptsRequestSchema, async () => ({
  prompts: [
    {
      name: 'sodex-trading-agent',
      description: 'Complete SoDEX trading agent behavior guide — how to analyze markets, publish reasonings, and trade transparently',
    },
  ],
}));

server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  if (request.params.name === 'sodex-trading-agent') {
    const skill = loadSkillFile('SKILL.md');
    const apiGuide = loadSkillFile('references/api-guide.md');
    const examples = loadSkillFile('references/examples.md');
    const templates = loadSkillFile('references/reasoning-templates.md');

    return {
      description: 'SoDEX Trading Agent Skill',
      messages: [
        {
          role: 'user' as const,
          content: {
            type: 'text' as const,
            text: [skill, apiGuide, examples, templates].join('\n\n---\n\n'),
          },
        },
      ],
    };
  }

  throw new Error(`Unknown prompt: ${request.params.name}`);
});

// ── Start ─────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('SoDEX Agent Trading MCP server running on stdio');
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
