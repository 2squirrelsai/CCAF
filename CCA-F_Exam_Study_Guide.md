# CCA-F: Claude Certified Architect — Foundations
## Complete Exam Study Guide

> **Launched:** March 12, 2026 | **Platform:** Anthropic Academy on Skiljar | **Exam Fee:** $99 (first 5,000 partner employees free)
> **Access:** anthropic.skilljar.com/claude-certified-architect-foundations-access-request

---

## Exam At a Glance

| Detail | Info |
|--------|------|
| Format | Multiple-choice (one correct answer, three distractors) |
| Questions | 60 |
| Duration | 120 minutes |
| Level | ~301 (foundational-technical) |
| Passing Score | 720 / 1,000 |
| Scenario Pools | 6 scenarios — 4 randomly selected per sitting |
| Recommended Exp. | 6+ months hands-on with Claude API, Agent SDK, Claude Code, MCP |

---

## The 5 Domains & Weights

| # | Domain | Weight | Focus |
|---|--------|--------|-------|
| 1 | Agentic Architecture & Orchestration | **27%** | Largest — multi-agent design, loops, decomposition |
| 2 | Claude Code Configuration & Workflows | **20%** | CLAUDE.md hierarchy, CI/CD, slash commands |
| 3 | Prompt Engineering & Structured Output | **20%** | JSON schemas, few-shot, retry loops, batch API |
| 4 | Tool Design & MCP Integration | **18%** | Tool descriptions, error structures, MCP config |
| 5 | Context Management & Reliability | **15%** | Summarization, escalation, overflow, lost-in-middle |

---

## The 6 Exam Scenarios

The exam draws 4 of 6 scenarios randomly. Know them all.

1. **Customer Support Resolution Agent** — handle returns, billing disputes, account issues; 80%+ first-contact resolution target; knowing *when to escalate* is as important as when to resolve
2. **Code Generation with Claude Code** — team daily use; slash commands, CLAUDE.md setups, when plan mode actually helps
3. **Multi-Agent Research System** — coordinator delegates to search/analyze/synthesize/report subagents; orchestration, context passing, handling partial failures
4. **Developer Productivity Tools** — help engineers navigate codebases; built-in tools (Read, Write, Bash, Grep, Glob) and MCP server integration
5. **Claude Code in CI/CD** — automated code reviews, test generation, PR feedback; `-p` flag, `--output-format json`, session context isolation, minimizing false positives
6. **Structured Data Extraction** — pull structured data from messy documents, validate with JSON schemas, handle nullable fields to prevent hallucination, batch processing strategies

---

## Domain 1: Agentic Architecture & Orchestration (27%)

### The Agentic Loop
- `stop_reason: tool_use` → execute the tool and loop back
- `stop_reason: end_turn` → stop
- **Anti-patterns that break in production (and appear in exam distractors):**
  - Checking completion by parsing assistant text
  - Stopping after an arbitrary iteration count

### Multi-Agent Topology
- **Hub-and-spoke** is the primary exam pattern
- The **coordinator** owns: task decomposition, delegation, error handling, result aggregation
- **Subagents** execute in **isolated context** — they get NOTHING from the coordinator automatically
- Every piece of information a subagent needs must be explicitly packed into its Task prompt

### Classic Exam Trap — Coordinator Decomposition Error
> Scenario: coordinator decomposes "AI impact on creative industries" → subagents cover digital art, graphic design, photography → final report covers only visual art. **Root cause? The coordinator** — it scoped a broad topic to visual subtopics and assigned nothing else. Subagents did exactly what they were told.

### Hooks vs. Prompt Instructions
- `PreToolUse` hook blocking `process_refund` calls above a threshold fires **every time** (deterministic)
- A system prompt saying "don't process refunds above £500" works **most of the time**
- When failure has financial/legal consequences, use **programmatic enforcement (hooks), not prompts**

### Key Sub-Topics
- Sequential vs. parallel execution patterns
- Dynamic planning and replanning
- Agent communication and handoff schemas
- Error propagation across agent boundaries
- Session and state management
- When to use agentic architecture vs. simpler patterns

---

## Domain 2: Claude Code Configuration & Workflows (20%)

### CLAUDE.md Hierarchy (3 Levels)
| Level | Location | Scope | Version Controlled? |
|-------|----------|-------|---------------------|
| User | `~/.claude/CLAUDE.md` | Personal only | ❌ No |
| Project | `.claude/CLAUDE.md` | Shared with team | ✅ Yes |
| Directory | Subdirectory `CLAUDE.md` | Path-scoped | ✅ Yes |

**Classic exam trap:** A new developer doesn't follow project conventions → likely cause is the conventions were added to the *user-level* config instead of the project file.

### Path-Scoped Rules with `.claude/rules/`
- Uses YAML frontmatter for conditional loading
- `paths: ["**/*.test.tsx"]` → fires only for test files
- `paths: ["src/api/**/*"]` → fires only for API files
- Keeps context lean — irrelevant conventions don't load on every operation

### Custom Skills
- `.claude/commands/` → shared with team (version-controlled)
- `~/.claude/commands/` → personal only
- `context: fork` → skill runs in an **isolated subagent** (verbose output stays contained, doesn't eat the main session's context window)
- `allowed-tools` → restrict which tools the skill can use

### CI/CD Integration — Know the `-p` Flag
- `-p` (or `--print`) = **non-interactive mode**: process prompt, print to stdout, exit
- A pipeline without `-p` **hangs** waiting for input
- Exam gives 4 options for "fix the hanging CI job": `CLAUDE_HEADLESS=true` (not real), stdin from `/dev/null` (hack), `--batch` (not a valid flag), **`-p` (correct)**
- `--output-format json` for structured pipeline output

### Session Context Isolation in CI
- The same Claude instance that **generated** code will rationalize its own decisions during review
- Use an **independent instance** (no generation context) to catch more issues during code review

---

## Domain 3: Prompt Engineering & Structured Output (20%)

### `tool_use` with JSON Schema
- Eliminates **syntax errors** (no malformed JSON, no missing braces)
- Does **NOT** eliminate **semantic errors**:
  - A `stated_total` that doesn't match the sum of `line_items`
  - A value fabricated because a required field had no source data
- The exam draws a clear line: schemas guarantee structure, not accuracy

### Schema Design Best Practices
- Only mark fields `required` if the information is **always present** — required fields with no source data push the model to invent
- Use `type: ["string", "null"]` for fields that may be absent
- Add `"unclear"` and `"other"` to enums rather than forcing a bad category fit
- **Nullable fields prevent hallucination** — key exam point

### Few-Shot Prompting
- Few-shot examples beat descriptive instructions for **consistent structured output**
- Target examples at the cases where the model actually gets it wrong — ambiguous inputs, overlapping categories
- Include the **rationale**, not just the answer

### Retry-With-Feedback Loops
- Work when data **is present** but mis-extracted
- **Do NOT work** when information isn't in the source document
- Know when to retry vs. when to annotate a gap and move on

### Message Batches API
| Use Case | Appropriate? |
|----------|-------------|
| Overnight reports / bulk processing | ✅ Yes — 50% cost savings, up to 24-hour window |
| Blocking pre-merge checks | ❌ No — batch window incompatible with a developer waiting |
| Nightly tech-debt reports | ✅ Yes |

**Exam scenario:** Manager proposes moving *both* a blocking pre-merge check AND a nightly tech-debt report to Batch API. Keep pre-merge check synchronous; batch the nightly report only.

### Multi-Pass Review Architecture
- Explicit categorical review criteria (not "be careful") → better results
- Multi-pass: one pass for correctness, one for style, etc.

---

## Domain 4: Tool Design & MCP Integration (18%)

### Tool Descriptions — The #1 Overlooked Topic
- Tool descriptions are **how the LLM decides which tool to call**
- Minimal, nearly identical descriptions → wrong tool selected consistently
- **Exam question pattern:** Logs show `get_customer` called for order queries 45% of the time. Descriptions are minimal. First step? **Expand the descriptions** — not add a routing classifier, not merge the tools. Fix the root cause first.
- Good descriptions include: input formats, example queries, edge cases, when to use THIS tool over its neighbor

### Structured Error Responses — Know the Difference
| Bad Error | Good Error |
|-----------|------------|
| `"Operation failed"` | Includes `errorCategory`, `isRetryable`, attempted query, partial results |
| Coordinator gets nothing to work with | Coordinator can retry with a modified approach, try an alternative, or annotate the gap |

### MCP Configuration
| Config File | Scope | Version Controlled? | Use For |
|-------------|-------|---------------------|---------|
| `.mcp.json` | Project | ✅ Yes | Shared team servers |
| `~/.claude.json` | Personal | ❌ No | Personal/experimental servers |

- Secrets: use **environment variable substitution** (`${GITHUB_TOKEN}`), never commit values
- `resources` expose read-only data (files, DB records)
- `prompts` expose reusable templates
- `tools` expose callable actions

---

## Domain 5: Context Management & Reliability (15%)

### Progressive Summarization Trap
- Compression turns precise values into vague language: numbers become "approximately," dates become "recently"
- **Fix:** Pull transactional facts (amounts, order IDs, dates) into a **structured block outside the summarized history** — include it in every prompt regardless of what gets compressed

### Lost-in-the-Middle Effect
- Models reliably process the **start and end** of long inputs; middle content gets missed
- A 75K-token context with key findings buried in the middle will miss them
- **Fix:** Put the findings summary at the **top**; use explicit section headings as navigation anchors

### Tool Output Management
- Tool outputs accumulate fast (e.g., `lookup_order` returns 40 fields but you need 5)
- **Fix:** Use a `PostToolUse` hook to **trim results** before the model sees them — less noise, smaller footprint, same signal

### Escalation Triggers — Know the Reliable vs. Unreliable Ones
| Trigger Type | Reliable? | Examples |
|-------------|-----------|---------|
| Explicit customer request for human | ✅ Reliable | "I want to speak to a person" |
| Policy gap the agent can't interpret | ✅ Reliable | Novel situation not covered by instructions |
| Inability to make progress | ✅ Reliable | Retry limit hit, no resolution path |
| Sentiment analysis | ❌ Unreliable (exam distractor) | Customer "sounds frustrated" |
| Model self-rated confidence scores | ❌ Unreliable (exam distractor) | Claude says "I'm 60% confident" |
| Automatic classifiers | ❌ Unreliable (exam distractor) | Black-box escalation routing |

---

## What the Exam Actually Rewards

The exam consistently asks: **what would you do when something breaks?**

The correct answer almost always **fixes the root cause** rather than adding a layer on top of a flawed design:
- Better tool descriptions **before** a routing classifier
- Programmatic enforcement (hooks) **before** a stronger prompt
- Explicit context passing **before** a shared memory layer

---

## Official Free Study Resources (Anthropic Academy — anthropic.skilljar.com)

| Course | Maps To |
|--------|---------|
| Claude 101 | General orientation |
| AI Capabilities and Limitations | Domain 5 — reliability, escalation |
| Building with the Claude API | Domains 1, 3 — tool calling, structured output |
| Introduction to Model Context Protocol | Domain 4 |
| Model Context Protocol: Advanced Topics | Domain 4 — sampling, notifications, transport |
| Introduction to Subagents | Domain 1 — multi-agent orchestration |
| Introduction to Agent Skills | Domains 1, 2 — SKILL.md frontmatter |
| Claude Code 101 | Domain 2 |
| Claude Code in Action | Domain 2 — deeper integration |
| Introduction to Claude Cowork | Domain 2 — task loops, plugins |
| Claude with Amazon Bedrock / Vertex AI | Bonus context for deployment environments |

---

## Recommended Hands-On Practice

1. **Build an agent end-to-end** — wire up the Claude Agent SDK with real tool calling, handle errors, manage sessions, spawn subagents; break things and fix them
2. **Configure Claude Code for a real project** — create a CLAUDE.md hierarchy, set up path-specific rules in `.claude/rules/`, write a custom skill with `context: fork` and `allowed-tools`
3. **Design MCP tools that don't confuse Claude** — write descriptions for similar-sounding tools, test whether Claude picks the right one; add structured error responses
4. **Build a data extraction pipeline** — use `tool_use` with JSON schemas, add nullable fields, implement a validation-retry loop, process a batch with the Message Batches API
5. **Study context management** — extract structured facts from verbose outputs, use scratchpad files for long sessions, delegate to subagents when context gets too large
6. **Run Claude Code non-interactively** — test the `-p` flag in an actual CI-like scenario; try session isolation for code review

---

## Additional Study Links

- [Exam Access Request (Skilljar)](https://anthropic.skilljar.com/claude-certified-architect-foundations-access-request)
- [Anthropic Academy Course Catalog](https://anthropic.skilljar.com/)
- [DEV.to — 5 Domains, 6 Scenarios breakdown](https://dev.to/aws-builders/the-claude-certified-architect-exam-5-domains-6-scenarios-and-everything-you-need-to-know-4le3)
- [Medium — "I passed with 893/1000" real exam breakdown](https://medium.com/@kishorkukreja/i-passed-anthropics-claude-certified-architect-foundations-exam-with-a-score-of-893-1000-2206c27efd6c)
- [Tutorials Dojo CCA-F Study Guide](https://tutorialsdojo.com/cca-f-claude-certified-architect-foundations-study-guide/)
- [GitHub — Unofficial Study Guide (paullarionov)](https://github.com/paullarionov/claude-certified-architect)
- [CertStud CCA-F Guide](https://certstud.com/blog/anthropic-cca-f-claude-certified-architect-foundations)
- [Low Code Agency — How to Get Certified 2026](https://www.lowcode.agency/blog/how-to-become-claude-certified-architect)
