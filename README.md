# product-workspace

**Paste in a meeting. Get a product plan your whole team can build from.**

Agent skills for Claude Code and Codex that turn messy meeting transcripts into a sourced product plan, a short list of decisions only you can make, a PRD, screen structure and wireframes. Every change arrives as a pull request.

[한국어](README.ko.md) · [Install](#install) · [Where to use it](#where-to-use-it) · [Example output](examples/sanchaek-mate/)

![16 wireframes generated from one kickoff meeting](examples/sanchaek-mate/exports/wireframes/board.svg)
<sub>From one 52-minute (fictional) kickoff meeting: 6 features, 12 decisions, 14 question cards, a PRD, a user flow and these 16 wireframes. [See every file it produced →](examples/sanchaek-mate/)</sub>

> [!NOTE]
> Skills, templates and generated documents are in **Korean**. You can chat with the agent in any language, but the files it writes will be Korean. Early release (v0.4): 6 skills work end to end, more are on the way.

## Why use it

You've tried asking an AI to "write a PRD from these meeting notes." It gives you something that reads well. Then the problems start.

**1. It makes things up, and you can't tell which parts.**
The AI fills every blank with something plausible. Nobody decided half of it.
→ Here, every decision carries the exact line it came from: `[M-001 47:10 "let's go with walk matching"]`. A script checks that each quote really exists in the transcript. Anything the agent guessed is tagged `[추정]` (guess) and becomes a question for you.

**2. The open questions hide inside long documents.**
A 10-page plan with "TBD" scattered around. Nobody knows what to answer first.
→ Here, each gap becomes one question card, ranked by what it blocks. Each option shows exactly what it will change. You reply with a number:

```
Q-004  Include walker ID verification in the first release?        blocks: F-001 sign-up

Why we're asking: trust came up, but cost pushed it back
  [M-001 37:30 "ID checks cost quite a bit per user"] [M-001 37:55 "let's look into it more"]

1. Phone verification only, ID check later   (recommended)
   → edits F-001.1 precondition and action · confirms D-011 · asks server team about cost
2. No verification in the first release
   → adds to "out of scope" · rejects D-011
3. Full ID verification
   → adds a requirement to F-001 · confirms D-011 · asks server team about cost and integration
4. Write your own answer
```
<sub>Translated from [Q-004](examples/sanchaek-mate/product/questions/Q-004.md) in the example.</sub>

**3. One change leaves ten stale copies.**
Scope moves, and the PRD, the flow, the screen list and the dev ticket all disagree.
→ Here, features, screens, questions and decisions have IDs (`F-001`, `S-010`, `Q-004`, `D-011`), and a fact lives in exactly one file. When you answer a question, `/refine` finds every file that points at what changed and fixes it in the same PR.

**4. Decisions from three meetings ago are gone.**
"Didn't we agree on Mapo-gu only?" Nobody can find where.
→ Here, `decisions.md` keeps every decision as confirmed / undecided / rejected / superseded, with the quote. When a new meeting contradicts a confirmed decision, the agent doesn't overwrite it. It asks you which one wins.

**5. Planning, design and dev drift apart.**
→ Here, the same repo produces the PRD for stakeholders, the screen structure and wireframes for design (drawn into Figma if you want), and numbered acceptance criteria (`AC-F002-3`) that developers can put in test names.

People do three things: **hold meetings, answer questions, approve PRs.** The agent and the check scripts do the rest.

## Install

**Requirements:** [Claude Code](https://docs.claude.com/en/docs/claude-code) or [Codex](https://developers.openai.com/codex), Node.js 18+, git. No npm install, no API keys, no server.

This is a **template repo**, not a skill pack. The skills share check scripts and a folder layout, so copy the whole thing.

**New project (recommended).** One repo per product:

```bash
gh repo create my-product --template im-dongyoon/product-workspace --private --clone
cd my-product
```

Or click **Use this template** at the top of this page.

**Inside an existing repo.** Drop it into a folder and open your agent there:

```bash
npx degit im-dongyoon/product-workspace planning
cd planning
```

**Check it worked.** Start your agent in that folder and type `/` (Claude Code) or `$` (Codex). You should see `kickoff`, `refine`, `prd`, `ia`, `wireframe` and `context`.

**5-minute test drive.** No meeting at hand? Run `/kickoff` and paste the sample transcript from [`examples/sanchaek-mate/product/meetings/M-001.md`](examples/sanchaek-mate/product/meetings/M-001.md). Then run `/refine` and answer a couple of questions.

## Where to use it

The same skills run wherever your team already works. Nobody needs an IDE: the agent edits the files and opens the PRs.

| Where | Who it suits | Notes |
|-|-|-|
| **Claude Code** in the terminal | Developers, tech leads | Reads `.claude/skills/`. Full flow, including git and PRs |
| **Codex** CLI or app | Developers on a ChatGPT plan | Reads `.agents/skills/`. Full flow |
| **Claude desktop app** (Code tab) or [claude.ai/code](https://claude.ai/code) | PMs and designers on a Claude plan | Opens the repo with nothing to install locally |
| [**Codex Cloud**](https://chatgpt.com/codex) (web, desktop, mobile) | PMs and designers on a ChatGPT plan | Same, on the ChatGPT side |
| **GitHub** pull requests | Whoever approves | Review and merge what the agent proposed |

Everyone uses their own Claude or ChatGPT subscription. Nothing to host, no shared keys. Who can change the plan is simply who has write access on GitHub.

## Commands

| Step | Claude Code | Codex | You get |
|-|-|-|-|
| Describe the project (optional) | `/context` | `$context` | Project rules in `project.config`, each tied to a line in your brief |
| Paste your first meeting | `/kickoff` | `$kickoff` | Overview, features, user flows, decision log, question cards |
| Answer questions | `/refine` | `$refine` | Your answer applied everywhere it matters, plus any new questions |
| One-page PRD | `/prd` | `$prd` | `exports/prd.md`, ready to paste into Notion |
| Screen structure | `/ia` | `$ia` | `design/ia.md`: tabs, screen list with IDs, entry points |
| Wireframes | `/wireframe` | `$wireframe` | Wireframe specs, SVGs, and code to draw them in Figma |

Plain words work too: "here are the meeting notes", "make the PRD".

**No preset project types.** Paste your brief, an RFP or hackathon judging criteria into `product/context.md`, run `/context`, and the rules adapt. A 48-hour hackathon gets 3 questions per round, no PR reviews and success measured as demo moments. A real product gets the full treatment.

## Skills

| Skill | What it does | Status |
|-|-|-|
| [`context`](.agents/skills/context/SKILL.md) | Reads your free-form project brief and proposes project rules, each with the line that justifies it | Ready |
| [`kickoff`](.agents/skills/kickoff/SKILL.md) | Meeting transcript → ideas, decisions, questions, assumptions and numbers, all quoted. If the team settled on one product: overview, features, flows, questions. If not: a comparison of the candidates | Ready |
| [`refine`](.agents/skills/refine/SKILL.md) | Asks the 3-5 most blocking questions, applies your answers, finds and fixes everything affected, logs the decision | Ready |
| [`prd`](.agents/skills/prd/SKILL.md) | Builds a one-page PRD (target and problem, goals, core features, scope) from the plan files. Never writes new content | Ready |
| [`ia`](.agents/skills/ia/SKILL.md) | Information architecture: navigation, screen list with IDs, entry points, shared screens | Ready |
| [`wireframe`](.agents/skills/wireframe/SKILL.md) | Writes a spec per screen, renders SVG wireframes and flow charts, generates Figma plugin code to draw them | Ready (drawing into Figma: see below) |
| `spec-new` · `spec-review` · `spec-confirm` | Feature spec drafting, multi-angle review, sign-off | Planned |
| `screens` | Screens and states needed per feature | Planned |
| `tech-plan` · `tech-spec` | Technical foundation, API contracts and data changes per feature | Planned |
| `align` | Sync plan status with what is actually built in your code repos | Planned |
| `setup` | One-time setup right after copying the template | Planned |

Each skill follows the same shape: `SKILL.md` (the procedure), `references/` (domain knowledge with primary sources), `scripts/` (checks), `assets/` (templates).

**Drawing into Figma.** `/wireframe` always produces SVG files and Figma plugin code. To place them in a Figma file:
- With the Figma MCP server (`use_figma`): needs a Full seat and edit access to the file. *Not yet tested against a real file.*
- Without MCP: a browser agent that can run code in an open Figma tab (tested with Aside) runs the same code through Figma's plugin API. This uses an unofficial path and may break if Figma changes.
- Or import the SVGs manually.

## What ends up in your repo

```
product/
  context.md            Your project brief, pasted as-is
  meetings/M-001.md     Meeting transcripts, never edited. The source of every quote
  overview.md           Product summary: one-liner, problem, target users, goals, success criteria, out of scope, risks
  features/F-001.md     One file per feature: requirements, 9-field spec, acceptance criteria (AC-F001-1)
  flows/F-001.md        User flow in Mermaid, with the button that moves each step
  questions/Q-001.md    One open question per file, with options and a recommendation
  decisions.md          Decision log: confirmed / undecided / rejected / superseded, with quotes
design/
  ia.md                 Screen structure
  wireframes/S-001.md   Wireframe spec per screen (input for drawing, not the final design)
  figma-links.md        Screen ID ↔ Figma frame
exports/                Generated files (PRD, SVGs, Figma code). Don't edit by hand
project.config          Platform, Figma file, code repos, project rules
```

The 9-field spec for each feature: precondition, trigger, action, result, exceptions, display, permissions, rules, data. `project.config` decides which of these must be filled before a feature is confirmed.

## Checks

Plain Node scripts, no dependencies. Agents run them before opening a PR; you can too.

```bash
node scripts/check-product.mjs                              # IDs, references, quotes exist in transcripts, decision/question/feature format
node .agents/skills/ia/scripts/check-ia.mjs                 # IA
node .agents/skills/wireframe/scripts/check-wireframe.mjs   # Wireframe specs match user flow button names
node .agents/skills/refine/scripts/next-questions.mjs --to 기획   # Next questions to ask a role
node .agents/skills/refine/scripts/impact.mjs F-002         # Everything affected by a change to F-002
node scripts/test-checks.mjs                                # Regression tests for the checks themselves
```

Run any of them against the example by adding `examples/sanchaek-mate`.

## Customizing

- **Edit skills in `.agents/skills/`** (read by Codex and other agents), then run `node scripts/sync-skills.mjs` to copy them to `.claude/skills/` (read by Claude Code). Add `--check` to only verify they match.
- When you correct something the agent produced, add the reason as one line under "우리 기준" (our rules) in that skill's `references/` file. These lines override general guidance next time.
- `AGENTS.md` holds the team rules every agent reads first.

## What this repo is not

- **Not a task tracker.** No owners, dates or progress. Use Linear, GitHub Issues or Jira alongside it if you want.
- **Not your design tool.** Figma owns how screens look. This repo holds screen IDs, states, wireframe specs and Figma links.
- **Not your code repo.** Code lives in your app and server repos. The only ask: put the feature ID (`F-001`) in branch and PR names.

## Built something with it?

We'd love to see it. [Share it in an issue](../../issues/new?template=showcase.yml): what you built, which skills you used, and what got in the way. Found a problem? [Report it here](../../issues/new?template=problem.yml).

## License

[MIT](LICENSE)
