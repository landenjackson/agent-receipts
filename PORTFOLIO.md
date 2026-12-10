# Portfolio — Landen Jackson

> Solo builder in Florida. Bots, scrapers, automation systems. I quote fast, deliver in 48 hours, and document everything in public — including the parts that went wrong. This page is the receipts. Scroll the repo for the raw history.

---

## 1. Telegram bot — paid client, built and delivered in 48 hours (Feb 2026)

My first client engagement: a custom Telegram bot for a paying customer. Wired the bot through OpenClaw with OpenAI on the backend, took it from spec to deployed in roughly 48 hours, handed over the source, and the client kept it running after delivery.

What made the 48 hours possible was not typing speed — it was deciding the architecture in the first hour (Telegram as the interface, OpenAI as the brain, OpenClaw as the plumbing), building only what the client asked for, and testing the real flows instead of polishing hypothetical ones. Scope stayed fixed; delivery didn't slip.

**Proves:** the delivery speed on this profile is not a marketing number. It happened before this profile existed.

---

## 2. A 12B-parameter model trained on free hardware — top 18% of 7,205 (Nov–Dec 2026)

Google ran the Gemma 4 developer competition on Kaggle: build an agent on their new model family, scored on a private set. I entered solo, on zero compute budget, and finished **0.15 private score, top ~18% of 7,205 teams**.

The interesting part is not the score. It's the six times the infrastructure killed the run, each with a different root cause:

- **The staging freeze (×4 environments).** The competition's model weights downloaded as a truncated 3.10 GB blob of a 23.92 GB file, identically, across four separate environments. Same blob corrupted three different ways — the source was bad, not my network.
- **The pivot.** With the mounted-input road closed, I moved supply to Hugging Face's CDN (the model family's Apache-2.0 twin, ungated) and never looked back.
- **The first OOM.** A 12B model in fp16 (~24 GB) does not fit two 16 GB T4s with training state attached. Fix: force real fp16 on T4 (sm_7x), cap sequence length at 512, shard weights at ~12 GiB per card. "Fit beats size."
- **The eval-pass OOM.** Training survived 90 minutes and ~500 steps; the first evaluation pass tried to allocate 2.00 GiB for full-vocabulary logits and died at the last layer. Fix: eval batch size 1, loss-only prediction. Nothing in the scoring path needed logits.
- **The harness timeout.** The final submission pipeline timed out on Kaggle's side, unscored. A resubmitted backup hit the same wall. That one had no fix after the deadline — that's competition reality.

Final trained config: fp16, seq 512, LoRA r=32/α=64 (131M trainable of 12.09B — 1.08%), train loss 0.4475 / validation 0.4586, ratio 1.02. Submission refs are in this repo's history, along with every script from v9 through v13.

**Proves:** I finish things when the infrastructure fights back, and I can tell you exactly why each attempt died. Most entries in that competition quit after the first OOM.

---

## 3. Bug reports filed against a research lab's sandbox plugin — day one, reproducible (Dec 2026)

During the first public week of NousResearch's openshell sandbox plugin (run a Hermes agent profile inside a hardened container), I hit failures on my WSL2 machine and did what I'd want any contractor to do: diagnosed instead of complained.

- **[Issue #21](https://github.com/NousResearch/hermes-nvidia/issues/21):** a first-boot crash (`persistence.core.errors.StoreUnavailable: unable to open database file`) that tore the sandbox down, plus the larger finding — with the sandbox on, **no surface could chat with the profile**: desktop app, mobile, and CLI all refused with a 409 guard. I tested all four surfaces, installed the plugin payload into both the host root and the desktop root, restarted backends, and documented each step with logs so the conclusion wasn't a guess.
- **[Issue #22](https://github.com/NousResearch/hermes-nvidia/issues/22):** a second user independently hit sandbox failures on a multiplexing setup. I cross-referenced our reports — two unrelated environments, same plugin, same week — which turns two anecdotes into a pattern a maintainer can prioritize.

**Proves:** when something breaks in my stack, the fix conversation gets logs, reproduction steps, and root cause — not "it doesn't work." That habit is in every delivery I make.

---

## 4. Local business outreach system — 50+ contacts mapped, scripts in 14 seconds each (Dec 2026)

Built an end-to-end pipeline for a regional outreach campaign, and then ran it:

- **Contact mapping:** 50+ Gulf Coast businesses (restaurants, hardware stores) scraped and verified — name, phone, public email where it exists, city, and a source column on every row. Rows I couldn't verify are marked, not guessed.
- **37 email-ready outreach blocks** staged with verified sourcing per row.
- **17 personalized phone scripts in 231 seconds** (about 14 seconds per script) with an AI-agent drafting pipeline — versus about 45 minutes per script with a local model doing the same job. Same rules baked into every prompt: one incentive only, no cost language, a real callback close.
- **Compliance as a design input:** the pipeline refuses to draft contact attempts for businesses that already have a working email route, so effort goes only where it's needed.

Redacted system documentation is available on request.

**Proves:** the lead-list gig on my profile runs on the same pipeline I use myself. The "verified from" column buyers get is not a feature I invented for the listing — it's how the thing actually works.

---

## 5. Why this repo exists

Every build gets a receipt: commits, failure logs, submissions, outcomes. The dead ends stay in the history on purpose — the corrupted staging downloads, the OOMs, the first gig drafts that sounded like a robot wrote them (they did, and I rewrote them). That's the difference between a portfolio and a paper trail: a paper trail can be checked.

---

## Working with me

- **What I sell:** custom Telegram/Discord bots (48h), fresh lead lists (48h), automation audits (48h from call). Direct only — no middleman, no platform fee: landenjackson.com/hire or Telegram @BigLandoBot.
- **How the speed works:** I run AI agents myself and use them for the heavy lifting, then test everything by hand before it ships. You pay for a working result, not for my typing speed.
- **What you own:** the source code. Every engagement ends with a full handover — no lock-in, ever.
- **Contact:** direct only — landenjackson.com/hire or Telegram @BigLandoBot. I don't do discovery calls before scope — the service list says what you get.
