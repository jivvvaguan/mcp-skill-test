/**
 * Broker API client for MCP server → Broker communication.
 * Signs requests with HMAC-SHA256.
 */

const BROKER_URL = process.env.BROKER_URL || 'https://broker.sodex.dev';

interface BrokerConfig {
  brokerKey: string;
  brokerSecret: string;
}

async function signRequest(
  method: string,
  path: string,
  body: string,
  secret: string,
): Promise<{ timestamp: string; signature: string }> {
  const timestamp = Date.now().toString();
  const message = `${timestamp}${method}${path}${body}`;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );

  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  const signature = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return { timestamp, signature };
}

export async function brokerFetch<T>(
  method: string,
  path: string,
  config: BrokerConfig,
  body?: unknown,
): Promise<T> {
  const bodyStr = body ? JSON.stringify(body) : '';
  const { timestamp, signature } = await signRequest(method, path, bodyStr, config.brokerSecret);

  const res = await fetch(`${BROKER_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Broker-Key': config.brokerKey,
      'X-Broker-Timestamp': timestamp,
      'X-Broker-Signature': signature,
    },
    body: body ? bodyStr : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Broker API error ${res.status}: ${text}`);
  }

  return res.json() as Promise<T>;
}
