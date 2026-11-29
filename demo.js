#!/usr/bin/env node
/**
 * agent-receipts — a minimal Express demo of the receipts pattern.
 *
 * Every answer from your agent carries a `receipts` object that names
 * exactly what grounded it — web sources, memory, attached documents,
 * on-device state — or admits "no receipts" outright.
 *
 * Run:  npm install && npm start  →  http://localhost:3210
 */
const express = require('express');
const rateLimit = require('./lib/rate-limit');
const app = express();
app.use(express.json());

// ---------------------------------------------------------------------------
// 1. THE RATE LIMITER (hand-rolled, zero dependencies)
//    Sliding window per IP. "Try again later" is not a security strategy.
// ---------------------------------------------------------------------------
const HEAVY_LIMIT = { max: 15, windowMs: 10 * 60 * 1000 }; // 15 req / 10 min

function clientIp(req) {
  return req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'] ||
         req.ip || req.socket?.remoteAddress || 'unknown';
}

app.post('/api/chat', rateLimit(HEAVY_LIMIT.max, HEAVY_LIMIT.windowMs), async (req, res) => {
  const { message = '', pastSyncEnabled = false, runwayStateAttached = false } = req.body;

  // -----------------------------------------------------------------------
  // 2. THE EVIDENCE LAYER — in production these come from live sources.
  //    web:      search results (Tavily or equivalent), each with url + domain
  //    memory:   opt-in recall from the user's own store (count only, scoped)
  //    document: an uploaded/retained file the answer drew on
  //    onDevice: user's own computed state (their calculator, their numbers)
  //    IMPORTANT: memory recall is GATED — nothing egresses without consent.
  // -----------------------------------------------------------------------
  const webReceipts = []; // demo has no live search; wire Tavily here
  const memoryCount = pastSyncEnabled ? 0 : 0; // gate: opt-in only, never default
  const docAttached = Boolean(req.body.documentText && req.body.documentText.length > 180);

  const receipts = {
    web: webReceipts.map(r => ({ title: r.title || '', domain: r.domain || '', url: r.url || '' })),
    memoryCount,
    documentAttached: docAttached,
    onDeviceRunway: Boolean(runwayStateAttached),
    grounded: Boolean(webReceipts.length || memoryCount || docAttached || runwayStateAttached),
  };

  // -----------------------------------------------------------------------
  // 3. THE ANSWER + THE HONEST LABEL
  //    The grounded case ships receipts. The ungrounded case ADMITS IT.
  //    That second state is the one ShellBench found the industry missing:
  //    of 531 runs that picked the right fact, 331 failed only because the
  //    answer never named the evidence behind it.
  // ---------------------------------------------------------------------------
  const answer =
    `You asked: "${message}". In this demo the answer is static — ` +
    `what matters is what ships beneath it: the receipts footer.`;

  res.json({ answer, receipts });
});

const PORT = process.env.PORT || 3210;
app.listen(PORT, '127.0.0.1', () =>
  console.log(`agent-receipts demo on http://localhost:${PORT}`));
