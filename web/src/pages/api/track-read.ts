import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import { logger } from '@/utils/logger';
import { incrementReadCount } from '@/repositories/readCountsRepository';
import type { ApiResponse } from '@/types/api';

const trackReadSchema = z.object({
  slug: z.string().min(1).max(200),
});

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

// Best-effort, single-instance in-memory limiter. Read counts are a cosmetic metric,
// not a security boundary, so this is proportionate — it resets on cold start/redeploy
// and isn't shared across serverless instances.
const requestTimestamps = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (requestTimestamps.get(key) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  recent.push(now);
  requestTimestamps.set(key, recent);
  return recent.length > RATE_LIMIT_MAX_REQUESTS;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<{ tracked: true }>>
): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ success: false, error: { code: 'method_not_allowed', message: 'Method not allowed' } });
    return;
  }

  const ip =
    (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ??
    req.socket.remoteAddress ??
    'unknown';

  if (isRateLimited(ip)) {
    res.status(429).json({ success: false, error: { code: 'rate_limited', message: 'Too many requests' } });
    return;
  }

  const parsed = trackReadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ success: false, error: { code: 'invalid_body', message: 'A valid slug is required' } });
    return;
  }

  try {
    await incrementReadCount(parsed.data.slug);
    res.status(200).json({ success: true, data: { tracked: true } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to track read';
    logger.error('Failed to track article read', { error: message, slug: parsed.data.slug });
    res.status(500).json({ success: false, error: { code: 'track_failed', message } });
  }
}
