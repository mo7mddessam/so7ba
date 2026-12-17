import { createClient } from 'redis';

let client;

function redis() {
  if (!process.env.REDIS_URL) return null;
  if (!client) {
    client = createClient({ url: process.env.REDIS_URL, disableOfflineQueue: true });
    client.on('error', (err) => console.error('Redis:', err.message));
    client.connect().catch(() => {});
  }
  return client;
}

export async function cached(key, seconds, compute) {
  const r = redis();
  if (r?.isReady) {
    const hit = await r.get(key).catch(() => null);
    if (hit) return JSON.parse(hit);
  }
  const value = await compute();
  if (r?.isReady) r.set(key, JSON.stringify(value), { EX: seconds }).catch(() => {});
  return value;
}
