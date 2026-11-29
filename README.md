# agent-receipts

**Every answer your agent gives ships its evidence — or admits it has none.**

A minimal, runnable demo of the *receipts pattern*: an `answer` + a `receipts`
object in every AI response, and a footer that renders the honest truth in
either state:

> 🧾 RECEIPTS — web: bankrate.com · freddiemac.com · built on your on-device data

> 🧾 No receipts — model reasoning only. Verify before acting.

## Why

ShellBench (Nov 2026, with Parsewave, Hugging Face, Red Hat, UC Berkeley —
53,100 graded runs) found that agents' most common failure isn't wrong
answers — it's **right answers that never name their evidence**. In one task,
522 of 531 runs chose the correct restaurant, and 331 failed *only* because
the answer didn't name the files that supported it.

Retrieval, reasoning, and evidence-preservation are three different skills.
Most systems train and ship the first two.

This repo is a live demo of the third: receipts mode, extracted from a
production budget app (Consultant Studio) where it has shipped by default
since Nov 24, 2026.

## The three rules, learned the hard way

1. **Grounded ≠ accurate.** A receipt is proof of *provenance*, not of *truth* —
   a bad source makes a wrong answer look more trustworthy. Receipts name the
   evidence; humans still judge it.
2. **The "no receipts" state is a feature, not an error.** Most chat answers
   have no external grounding, and an honest label beats false authority.
   If 9/10 answers say "model reasoning only", that's just… true.
3. **Recall that leaves the device is egress.** Memory/personalization lookups
   that send user text to an external service MUST be opt-in gated on both
   both sides — a "sync off" toggle that only stops writes still leaves a leak.

## Run it

```bash
npm install && npm start
# → http://localhost:3210

curl -s -X POST localhost:3210/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"message":"hello"}' | python3 -m json.tool
```

```json
{
  "answer": "You asked: \"hello\". ...",
  "receipts": {
    "web": [],
    "memoryCount": 0,
    "documentAttached": false,
    "onDeviceRunway": false,
    "grounded": false
  }
}
```

`grounded: false` → the client renders the no-receipts label. Wire your own
search provider into the `webReceipts` block (Tavily, Brave, whatever) and the
same footer starts naming linked sources.

## What's in the box

| File | What it does |
|---|---|
| `demo.js` | Express endpoint returning `answer` + `receipts` — the full payload pattern |
| `lib/rate-limit.js` | Hand-rolled sliding-window limiter (zero deps), per-IP, memory-guarded |
| `public/receipts-footer.js` | Vanilla-JS footer renderer — both states, escape-safe |

## Design notes

- **Rate limiting is part of the trust posture.** An agent endpoint that
  proxies paid APIs unauthenticated is a quota-burner waiting to happen.
- **Memory recall defaults OFF, fail closed** — the client must send explicit
  consent with each request (`pastSyncEnabled`), mirrors the ingest toggle.
- **Both grounding and its absence are labeled.** The label is the product.

## License

MIT — take it, wire it into your agent, and make it say *no receipts* when it
means it.

---

*Shipped by a solo operator running a 100% open-source agent stack:
an open agent runtime, the open agent-skills spec, and one budget app that
refuses to talk without receipts.*
