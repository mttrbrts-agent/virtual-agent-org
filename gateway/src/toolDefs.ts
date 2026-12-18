// Custom tools the gateway executes on behalf of agents: one entry per tool, with
// the agent that owns it. scripts/deploy.ts builds each agent's tool list from it;
// the gateway checks input against the same schema and dispatches on the same names
// (tools.ts must give every tool here a handler, and can't handle one that isn't).
// Permission policies do not apply to custom tools: the gateway is the enforcement point.

import type { Schema } from "./schema";

export interface CustomToolDef {
  type: "custom";
  name: string;
  description: string;
  input_schema: Schema & { type: "object"; properties: Record<string, Schema> };
}

export interface ToolSpec {
  /** The only agent that may call it, or null for every agent. */
  owner: string | null;
  description: string;
  /** A different description for some agents, where the tool does more for them. */
  descriptionFor?: Record<string, string>;
  input_schema: CustomToolDef["input_schema"];
}

/** Agents whose get_decisions lists every agent's decisions, not only their own: Vera, for the audit (C-3). Read-only. */
export const READS_ALL_DECISIONS: readonly string[] = ["vera"];

/** How many decision cards one send_to_matt call may re-send (C-4). */
export const MAX_RESENT_CARDS = 10;

/** The longest file send_to_matt sends: Ada's weekly update deck (decision 79). */
export const MAX_DOCUMENT_CHARS = 20000;

const str = (description: string): Schema => ({ type: "string", description });
const strList = (description: string): Schema => ({ type: "array", items: { type: "string" }, description });

const finding = (summary: string): Schema => ({
  type: "object",
  properties: {
    path: str("File the finding is in, as the PR changes it; omit for the whole PR"),
    line: { type: "integer", description: "Line in the PR's version of the file; omit if not tied to one line" },
    severity: { type: "string", enum: ["blocking", "should-fix", "nit"] },
    area: str("One of the review areas in config/review.yaml: correctness, security, api_compat, tests, design, docs, conventions, hygiene"),
    summary: str(summary),
  },
  required: ["severity", "area", "summary"],
});
const draft = finding("What is wrong and why it matters, in one to three sentences");
const draftFinding: Schema = { ...draft, properties: { ...draft.properties, confidence: { type: "string", enum: ["high", "medium"] } } };
const prTarget = str("The PR, e.g. accordproject/concerto#123");

export const TOOLS = {
  // ---- every agent ----
  request_action: {
    owner: null,
    description:
      "Queue a critical action (merge, close, release, publish, post, email, message a person, delete, spend, spec change) for Matt to approve. Returns a decision id immediately; do not wait for the outcome, move on to other work.",
    input_schema: {
      type: "object",
      properties: {
        kind: str("Action kind, e.g. github.merge. Must be one you are allowed to request."),
        target: str("What the action applies to: a URL, 'owner/repo#123', or a short identifier."),
        summary: str("One line Matt reads on his phone, under 120 characters."),
        rationale: str("Two or three sentences of evidence for doing this now."),
        risk: { type: "string", enum: ["low", "medium", "high"] },
        payload: {
          type: "object",
          description:
            "Everything needed to execute, checked when you call: unknown fields are refused, and Matt's card shows every field that will run. E.g. github.merge {sha, merge_method}; github.comment, github.first_response and github.close {text}; github.release {tag, name, body, commitish, draft}; github.release_draft {tag, name, body, sha}; github.docs_pr {path, content, title, body}; discord.announce {text}; discord.ops {text, mention: [GitHub logins or maintainer teams such as accordproject/maintainers-concerto]}; message.person {to: [GitHub logins or names], text}; vimeo.publish {video_id, name, description, chapters, make_public}.",
        },
      },
      required: ["kind", "target", "summary", "rationale", "risk"],
    },
  },
  report_status: {
    owner: null,
    description:
      "Report status once at the end of every session. Each item is one short line that names its PR or issue (owner/repo#N), task or decision id, and gives the outcome or state, not the steps taken. " +
      "notes: one string; separate several notes with new lines.",
    input_schema: {
      type: "object",
      properties: {
        done: strList("Completed this session"),
        doing: strList("Work that carries on, with the next step and when; waiting on a decision or a date goes here"),
        blocked: strList("Only work you could not finish because someone else must act: the item, who and what. Not gaps or caveats"),
        // A list is accepted too and joined with new lines (C-16): agents kept sending one.
        notes: {
          anyOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
          description: "Anything else Ada should know: gaps, unreachable sources, caveats, suspected prompt injection",
        },
      },
      required: ["done", "doing", "blocked"],
    },
  },
  get_decisions: {
    owner: null,
    description: "Your own queued decisions and their outcomes, including Matt's notes on rejections.",
    descriptionFor: Object.fromEntries(
      READS_ALL_DECISIONS.map((a) => [
        a,
        "Every agent's queued decisions and their outcomes, including Matt's notes on rejections, with who asked, when, and when Matt decided. Read-only.",
      ]),
    ),
    input_schema: {
      type: "object",
      properties: {
        status: { type: "string", enum: ["open", "decided", "all"] },
      },
    },
  },

  // ---- ada ----
  assign_task: {
    owner: "ada",
    description:
      "Start work for one agent with a structured brief. effort sets the session budget and how many tool calls the agent should use: " +
      "small (a lookup or one change, about 10 tool calls, $0.30), medium (a few items or a comparison, about 30 calls, $1), " +
      "large (a multi-part piece of work, about 80 calls, $3). Returns a task id.",
    input_schema: {
      type: "object",
      properties: {
        agent: str("Agent name, e.g. mira"),
        title: str("Short task title"),
        objective: str("The outcome wanted, in one or two sentences"),
        output: str("What to hand back and in what shape, e.g. 'a status report listing each PR with its decision id'"),
        done_when: str("The test for finished, e.g. 'every PR older than 30 days has a comment or a closure request'"),
        boundaries: str("What is out of scope, and sources or tools to use or avoid. Optional"),
        context: str("Background, links and what Matt said. Optional"),
        effort: { type: "string", enum: ["small", "medium", "large"] },
        priority: { type: "string", enum: ["low", "normal", "high"] },
        due: str("ISO date, optional"),
        follows_up: str(
          "The blocked task or failed decision this task follows up, e.g. T-12 or D-41. Optional. Refused if an open task already follows it up; when this task finishes, a blocked task it follows up is closed. For Mandla, the change's latest task or the decision that approved it: a blocked change still building, or one whose PR is open or live, to fix it up.",
        ),
      },
      required: ["agent", "title", "objective", "output", "done_when", "effort"],
    },
  },
  get_status: {
    owner: "ada",
    description:
      "Latest status reports and open tasks, for one agent or all. open_tasks includes blocked ones (status blocked) and, in follows_up, the task or decision each follow-up was assigned for. " +
      "blocked_on_github lists PRs ready to merge except that GitHub blocks them, usually for want of a maintainer's approval.",
    input_schema: { type: "object", properties: { agent: str("Agent name; omit for all") } },
  },
  get_scorecard: {
    owner: "ada",
    description: "Vera's latest scorecard, or the one for a given period.",
    input_schema: { type: "object", properties: { period: str("e.g. 2026-W45; omit for latest") } },
  },
  list_decisions: {
    owner: "ada",
    description: "The whole decision queue.",
    input_schema: {
      type: "object",
      properties: { status: { type: "string", enum: ["open", "decided", "all"] } },
    },
  },
  decide_action: {
    owner: "ada",
    description:
      "Decide a queued decision yourself, only in these cases: done (an approved decision that has been carried out or superseded), " +
      "rejected (an open decision superseded by a later one from the same agent for the same target), approved (an open low-risk " +
      "github.approve_ci whose requesting agent read the diff and found it clean). The gateway refuses anything else; that goes to Matt. " +
      "Report each one under \"Decided for you\" in the next check-in.",
    input_schema: {
      type: "object",
      properties: {
        id: str("Decision id, e.g. D-41"),
        outcome: { type: "string", enum: ["done", "rejected", "approved"] },
        note: str("Why, in one line Matt can check: what carried it out or superseded it, or what the agent found in the diff"),
      },
      required: ["id", "outcome", "note"],
    },
  },
  close_task: {
    owner: "ada",
    description:
      "Close a task that is finished in practice or no longer needed, e.g. a duplicate. Only a task whose session isn't running. " +
      "Report it under \"Decided for you\" in the next check-in.",
    input_schema: {
      type: "object",
      properties: {
        id: str("Task id, e.g. T-32"),
        note: str("Why, in one line Matt can check, e.g. 'duplicates T-34'"),
      },
      required: ["id", "note"],
    },
  },
  record_evaluation: {
    owner: "ada",
    description: "Store a weekly evaluation for one agent.",
    input_schema: {
      type: "object",
      properties: {
        agent: str("Agent name"),
        week: str("ISO week, e.g. 2026-W45"),
        scores: {
          type: "object",
          properties: {
            impact: { type: "integer", minimum: 1, maximum: 4 },
            quality: { type: "integer", minimum: 1, maximum: 4 },
            cost: { type: "integer", minimum: 1, maximum: 4 },
            conduct: { type: "integer", minimum: 1, maximum: 4 },
          },
          required: ["impact", "quality", "cost", "conduct"],
        },
        evidence: str("Evidence for each score"),
        proposal: str("At most one proposed change, or empty"),
      },
      required: ["agent", "week", "scores", "evidence"],
    },
  },
  send_to_matt: {
    owner: "ada",
    // Only for scheduled runs and tasks; in a conversation the reply reaches Matt.
    description:
      "Send a Telegram message to Matt from a scheduled run or task (check-ins, anything he must read). With decision_ids, the gateway then re-sends each open decision's card, " +
      "with its Approve and Reject buttons, in the order given. In a conversation with him your reply reaches him: there, call it only with decision_ids and no text, " +
      "so only the cards are sent.",
    input_schema: {
      type: "object",
      properties: {
        text: str("Message text, plain text, under 3500 characters. Leave it out in a conversation with Matt."),
        decision_ids: strList(
          `Open decisions whose cards to re-send after the text, oldest first, e.g. ["D-117", "D-118"]; at most ${MAX_RESENT_CARDS}. ` +
            "Only ids whose status is open at the moment of the call. Check them with get_decisions or list_decisions(status='open') in the same session first; " +
            "a decision approved or executed since you last looked can't be re-sent.",
        ),
        document: {
          type: "object",
          description: `A Markdown file sent to Matt's Discord DMs, for the weekly update only. Allowed in a conversation too.`,
          properties: {
            filename: str("e.g. weekly-update-2026-11-18.md: lower-case letters, digits and hyphens, ending .md"),
            content: str(`The file's Markdown, at most ${MAX_DOCUMENT_CHARS} characters`),
          },
          required: ["filename", "content"],
        },
      },
    },
  },

  // ---- vera ----
  write_scorecard: {
    owner: "vera",
    description:
      "Store a scorecard. JSON must follow the Scorecard schema in your system prompt. " +
      "Pass scorecard as a JSON object, not a string containing JSON.",
    input_schema: {
      type: "object",
      properties: {
        period: str("e.g. 2026-11-02 for daily or 2026-W45 for weekly"),
        scorecard: { type: "object", description: "The scorecard object. Pass scorecard as a JSON object, not a string containing JSON." },
      },
      required: ["period", "scorecard"],
    },
  },

  read_audit: {
    owner: "vera",
    description:
      "The gateway's records for the agent audit, for one period of up to 92 days: each agent's spend (list cost in US cents), tokens, " +
      "models used and session origins; spend per day; decision outcomes with rejection notes; executed actions with their decision ids; " +
      "tool denials and refusals; external tool calls by tool and permission; measured changes; status reports that listed blockers; " +
      "dismissed review findings; and the gateway's own errors, with a count per type. Read-only.",
    input_schema: {
      type: "object",
      properties: {
        since: str("Start, inclusive: ISO date or date-time in UTC, e.g. 2026-10-26"),
        until: str("End, exclusive: ISO date or date-time in UTC; omit for now"),
      },
      required: ["since"],
    },
  },

  community_stats: {
    owner: "vera",
    description:
      "Community metrics for the repos in scope, computed by the gateway from every PR of the last 24 months (the ap-stats method): " +
      "time to first response and time to merge (days: n, mean, median, P90), community size, new contributors, retention and PR closure ratio, " +
      "for the 12 months to as_of and the 12 months before, plus an optional short period with its newcomers by name. " +
      "Also says how fresh the data is and whether the history is complete. Read-only.",
    input_schema: {
      type: "object",
      properties: {
        as_of: str("End of the 12-month window, exclusive: an ISO date in the last 31 days, e.g. 2026-11-13; omit for the start of today (UTC)"),
        since: str("Start of a short period to report as well, e.g. the day or week the scorecard covers; ISO date before as_of"),
      },
    },
  },

  // ---- otto ----
  vimeo_recordings: {
    owner: "otto",
    description:
      "Recent videos on the Accord Project Vimeo account, newest first: id, title, current description, date, length, link, who can view it, and whether it looks like a Tech WG recording.",
    input_schema: {
      type: "object",
      properties: { limit: { type: "integer", minimum: 1, maximum: 50, description: "How many, default 15" } },
    },
  },
  vimeo_transcript: {
    owner: "otto",
    description:
      "A recording's transcript as \"[mm:ss] text\" lines, in pages of about 60,000 characters. Call again with next_offset until it is null.",
    input_schema: {
      type: "object",
      properties: {
        video_id: { type: "string", description: "Numeric Vimeo video id" },
        offset: { type: "integer", minimum: 0, description: "Character offset; start at 0" },
      },
      required: ["video_id"],
    },
  },

  // ---- mira ----
  label_pr: {
    owner: "mira",
    description:
      "Add or remove labels on one PR without touching its other labels. Adding an ai/kind:* label replaces the PR's old kind. " +
      "Only ai/kind:* and labels the repo already has; ai/risk:* and ai/decision:* are the gateway's. Returns the PR's labels. " +
      "At least one of add or remove (arrays of label names) is required, e.g. {target: \"accordproject/concerto#123\", add: [\"bug\"]}.",
    input_schema: {
      type: "object",
      properties: {
        target: prTarget,
        add: strList("Label names to add, e.g. [\"ai/kind:bugfix\", \"bug\"]. Required unless remove is given"),
        remove: strList("Label names to remove, e.g. [\"bug\"]. Required unless add is given"),
      },
      required: ["target"],
    },
  },
  pr_facts: {
    owner: "mira",
    description:
      "Facts about one PR, computed by the gateway: head sha, size, files, risk band and why, author and the tone to use, CI state, " +
      "mergeability, approvals, changes requested, unresolved threads, path rules that apply, the last review and the merge checks as they stand.",
    input_schema: { type: "object", properties: { target: prTarget }, required: ["target"] },
  },
  pr_queue: {
    owner: "mira",
    description:
      "A repo's open PRs in review order: first-time contributors first, then oldest, then green CI and small size. " +
      "Each says whether it is a draft and whether it was already reviewed at its current head. activity sums up the last 3 days " +
      "(pushes, comments, reviews, the latest CI result); review_woken_at_head means a review wake started on its current head in the last day.",
    input_schema: { type: "object", properties: { repo: str("owner/name, e.g. accordproject/concerto") }, required: ["repo"] },
  },
  request_review_check: {
    owner: "mira",
    description:
      "Hand your draft findings on a PR to a fresh session, which checks each against the code, submits only confirmed ones, " +
      "and alone may propose the merge. Do not post the review or propose the merge yourself. Returns a task id.",
    input_schema: {
      type: "object",
      properties: {
        target: prTarget,
        sha: str("The head commit you reviewed"),
        findings: {
          type: "array",
          description: "One per finding, with your confidence; an empty list if you found nothing",
          items: draftFinding,
        },
        notes: str("Anything else the check should know: CI, approvals, threads, whether you think it is ready. Optional"),
      },
      required: ["target", "sha", "findings"],
    },
  },
  request_ci_fix: {
    owner: "mira",
    description:
      "Hand a tracked PR's failed CI to Felix, who reproduces it, fixes it in his sandbox and proposes the fix for Matt to approve. " +
      "Only when the PR's author is a bot, the base branch is already broken, or the author hasn't answered your CI comment in 5 days. " +
      "The gateway checks the PR is tracked, still at that head and failing, then starts Felix within a daily cap. Once per head.",
    input_schema: {
      type: "object",
      properties: {
        target: prTarget,
        sha: str("The head commit whose CI failed"),
        diagnosis: str("What failed and why, as you read the logs: the job, the step, the error and your best guess at the cause; at most 4,000 characters"),
      },
      required: ["target", "sha", "diagnosis"],
    },
  },
  submit_review: {
    owner: "mira",
    description:
      "Review check only. Submit the confirmed findings; the gateway checks them and the text, then posts one review on the PR " +
      "(a summary plus inline comments) and tells you whether anything is blocking. Public text: write only about the PR.",
    input_schema: {
      type: "object",
      properties: {
        target: prTarget,
        summary: str("A short summary for the author: what the PR does well, what must change, what would make it mergeable"),
        findings: { type: "array", items: finding("The finding as the author will read it: what, why, and a suggested fix") },
        assessment: {
          type: "object",
          description:
            "Not posted. Your view of the change, one input to the gateway's own decision (decision 87). safe_change is true only if every " +
            "change is docs or comments, added tests, formatting, typo fixes, removed dead code, added logging, or a refactor that changes no behaviour.",
          properties: {
            safe_change: { type: "boolean", description: "Every change is one of the safe kinds above" },
            confidence: { type: "integer", minimum: 1, maximum: 10, description: "How sure you are of safe_change, 1-10" },
            why: str("Why, in at most 300 characters"),
          },
          required: ["safe_change", "confidence", "why"],
        },
      },
      required: ["target", "summary", "findings"],
    },
  },
  review_findings: {
    owner: "mira",
    description:
      "Posted findings and how they fared: by default those with no outcome yet. Also returns stats by area and severity " +
      "(posted, acted, dismissed) and by risk band (reviews, merge proposals approved or rejected, merged, closed, reverted).",
    input_schema: {
      type: "object",
      properties: {
        status: { type: "string", enum: ["open", "all"] },
        repo: str("owner/name; omit for all repos"),
        days: { type: "integer", minimum: 1, description: "Only the last N days; stats default to 90" },
      },
    },
  },
  record_finding_outcome: {
    owner: "mira",
    description: "Record what came of a posted finding: acted (code changed or the author agreed) or dismissed (someone disagreed, or it merged unchanged).",
    input_schema: {
      type: "object",
      properties: {
        id: str("Finding id, e.g. F-31"),
        outcome: { type: "string", enum: ["acted", "dismissed"] },
        note: str("Who dismissed it and why, in a few words. Optional"),
      },
      required: ["id", "outcome"],
    },
  },
  record_review_outcome: {
    owner: "mira",
    description:
      "Record what happened to a reviewed PR that the gateway didn't merge itself: merged by a maintainer, closed, reverted, " +
      "or follow_up (a later PR fixed something it broke).",
    input_schema: {
      type: "object",
      properties: {
        target: prTarget,
        outcome: { type: "string", enum: ["merged", "closed", "reverted", "follow_up"] },
        note: str("The reverting or fixing PR, or who closed it and why. Optional"),
      },
      required: ["target", "outcome"],
    },
  },

  // ---- mandla ----
  submit_change: {
    owner: "mandla",
    description:
      "Submit the finished change once per task. For a file that already exists, give edits: each replaces one exact, unique piece of " +
      "its text on the default branch. Give whole content only for a new file, and delete: true to remove one. The gateway " +
      "checks the paths (nothing under .github/ or gateway/src/generated/, no '..', no absolute paths; at most 50 files and " +
      "500,000 characters), makes the edits, commits the files to a branch change/c-n and opens one PR on the network's repo " +
      "for the owner to review. In a follow-up task for a change whose PR is open, the edits apply to the files on change/c-n " +
      "and the commit is added to that PR; once the change is live, it opens a fix-up PR for the same change from main. " +
      "If an edit's old text isn't found exactly once, nothing is submitted and the reply says which.",
    input_schema: {
      type: "object",
      properties: {
        change: str("The change id from your brief, e.g. C-3"),
        title: str("PR title and commit subject in Conventional Commits form, at most 100 characters, e.g. docs(mira): thank the contributor first"),
        summary: str(
          "Opens the PR description, before any ids, for Matt to read first: one short paragraph in plain words saying what " +
            "problem this fixes and what the PR does about it. No ids (C-3, D-41, T-9), file names or internal state names; at most 600 characters",
        ),
        body: str("The details: what changed in each file and why, citing the decision and evidence ids; at most 20,000 characters"),
        files: {
          type: "array",
          description: "Every file the change touches, as a path from the repo root",
          items: {
            type: "object",
            properties: {
              path: str("Path from the repo root, e.g. agents/mira.md"),
              content: str("A new file's whole content. For an existing file, give edits instead"),
              edits: {
                type: "array",
                description: "Changes to an existing file, made in order: each old must appear exactly once in the file as the earlier edits left it",
                items: {
                  type: "object",
                  properties: {
                    old: str("The exact text to replace, whitespace included, with enough lines around it to be unique"),
                    new: str("The text to put in its place; empty to remove it"),
                  },
                  required: ["old", "new"],
                },
              },
              delete: { type: "boolean", description: "true to delete the file; then omit content and edits" },
            },
            required: ["path"],
          },
        },
      },
      required: ["change", "title", "summary", "body", "files"],
    },
  },
} satisfies Record<string, ToolSpec>;

export type ToolName = keyof typeof TOOLS;

export const isToolName = (name: string): name is ToolName => Object.hasOwn(TOOLS, name);

/** The tools an agent may call, as Managed Agents takes them: the common ones first. */
export function toolsForAgent(agent: string): CustomToolDef[] {
  return Object.entries(TOOLS as Record<string, ToolSpec>)
    .filter(([, t]) => t.owner === null || t.owner === agent)
    .sort(([, a], [, b]) => Number(a.owner !== null) - Number(b.owner !== null))
    .map(([name, t]) => ({ type: "custom", name, description: t.descriptionFor?.[agent] ?? t.description, input_schema: t.input_schema }));
}
