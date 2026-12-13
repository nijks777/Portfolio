/**
 * In-memory limits for the public chat endpoint, so a visitor (or a bot)
 * can't run up the AI bill. They reset when the server restarts, which is
 * fine for a single-instance portfolio.
 */

const WINDOW_MS = 10 * 60 * 1000;
const PER_IP = Number(process.env.CHAT_LIMIT_PER_IP) || 20;
const PER_DAY = Number(process.env.CHAT_DAILY_LIMIT) || 300;

const perIp = new Map<string, number[]>();
let day = '';
let dayCount = 0;

/** Returns null when allowed, or a reason the request was refused. */
export function takeChatSlot(ip: string): 'ip' | 'day' | null {
  const now = Date.now();
  const today = new Date(now).toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    dayCount = 0;
  }
  if (dayCount >= PER_DAY) return 'day';

  const recent = (perIp.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= PER_IP) {
    perIp.set(ip, recent);
    return 'ip';
  }
  recent.push(now);
  perIp.set(ip, recent);
  dayCount += 1;

  // Keep the map from growing without bound.
  if (perIp.size > 5000) {
    for (const [key, times] of perIp) {
      if (times.every((t) => now - t >= WINDOW_MS)) perIp.delete(key);
    }
  }
  return null;
}
