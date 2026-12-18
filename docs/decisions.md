# Decisions

Settled design decisions for the agent network, in the order they were taken. Code
and config comments refer to them by number ("decision 20"). The owner (the TSC chair)
takes these decisions; a new one gets the next number and is added here in the same
pull request that implements it. [ARCHITECTURE.md](../ARCHITECTURE.md) describes the
result.

Statuses: **RESOLVED** (chosen), **DEFAULT** (the recommendation stands until someone
asks to revisit it), **OPEN**, **SUPERSEDED**.

**1. How the agents are paid for** · RESOLVED

- The agents run on a Claude Console API key and draw on API credits, never on anyone's
  chat or Claude Code limits. Budgets are in `config/network.yaml`.

**2. Where the agents run** · DEFAULT: Claude Managed Agents

- The hosted runtime provides scheduling, sandboxes, credential vaults, pause and audit,
  so only the gateway had to be built. Specs and `config/models.yaml` stay portable.
- Revisit if most work should move to non-Claude models.

**3. GitHub access for agents on the real Accord repos** · RESOLVED

- Each agent has its own fine-grained token. Decision 23 sets which repos each covers.

**4. Who merges** · DEFAULT: every merge goes through the owner's decision queue

- It keeps critical actions with the owner and builds the track record needed before
  any automatic merging is considered.
- Revisit if the queue exceeds about 15 merges a day.

**5. Telling the TSC and community that agents are acting** · RESOLVED

- The TSC was briefed on 31 October 2026. Agent-drafted public messages carry the
  agent's label, which the gateway adds to Discord posts.

**6. Six-month KPI targets** · RESOLVED

- Time to merge: mean 7 days, P90 21 days. Time to first response: 2 business days,
  P90 5 days. Contributor retention: 30%.

**7. Where the gateway runs** · DEFAULT: Cloudflare Worker with D1

- Always on, no server to patch, secrets in the platform's secret store, free at this
  volume. Revisit if the gateway needs long-running jobs.

**8. How LinkedIn posts get out** · DEFAULT: drafts go to the owner, who posts them

- LinkedIn's organisation posting API needs app review. Revisit if drafts become weekly.

**9. Where the code lives** · RESOLVED: the Accord Project organisation

- `accordproject/virtual-agent-org` and its sandbox, `accordproject/virtual-agent-org-sandbox`.

**10. Long-term funding** · OPEN

- Whether the project or a sponsor funds the API credits once the current arrangement
  ends. Vera's monthly spend figures inform it.

**11. Which repos the agents work on first** · RESOLVED

- Concerto, Template Engine and Template Playground, plus the sandbox for testing the
  network. `npm run repo:add` adds more.

**12. Whose name agents' direct GitHub actions appear under** · RESOLVED

- Agents' tokens belong to a dedicated account, `mttrbrts-agent`, with the Triage role
  on the repos in scope. Approved actions appear as the `virtual-agent-org-gateway` app.

**13. How Discord users reach the network** · RESOLVED

- Discord is a second front door alongside Telegram. The Discord bot handles slash
  commands, approvals and posts. `config/people.yaml` lists who may use it, with
  read-and-ask access only.

**14. Where the owner approves** · SUPERSEDED by 15

**15. What the owner can do from Discord** · RESOLVED

- Instruct Ada, and approve or reject low- and medium-risk decisions in DMs. High-risk
  decisions, paused tool calls, `/resume` and `/revoke` stay on Telegram; `/pause` and
  `/stop` work in both. Owner rights on Discord come only from the `OWNER_DISCORD_ID`
  secret. The ceiling is `discord_approval_max_risk` in `config/permissions.yaml`.

**16. What the #agent-ops channel is for** · RESOLVED

- A private Discord channel where agents ping maintainers and TSC members about things
  that shouldn't be public, through approved `discord.ops` posts naming people by
  GitHub login. Only people in `people.yaml` with a Discord id can be pinged, never a
  role or @everyone.

**17. How agents reach maintainers and TSC members privately** · RESOLVED

- The bot posts to #agent-ops and to announcements; channel ids are in
  `config/discord.yaml`. The earlier webhooks are retired.

**18. How far Otto goes with Vimeo** · RESOLVED

- Otto finds new recordings and reads transcripts through the gateway, drafts the
  title and description, and one approval sets them and makes the video public. The
  Vimeo token is held only by the gateway. The account's plan can't set chapters
  through the API, so chapters go in the description as timestamp lines.

**19. Which app approval cards go to** · RESOLVED

- Cards that can be approved in Discord go only to Discord; high-risk cards and paused
  tool calls stay on Telegram. If Discord can't deliver a card, it goes to Telegram.
  Set by `approvals_app` in `config/permissions.yaml`.

**20. Whether Mira's CI approvals need the owner** · RESOLVED: no, with gateway checks

- After reviewing a fork PR, Mira approves its waiting CI runs (`github.approve_ci`,
  the first `auto` action kind; decision 36 added `github.review`). The gateway sends the request to the owner as high
  risk if the PR touches workflows, build scripts, dependency or lock files,
  Dockerfiles or shell scripts, and refuses if commits arrived after the review.
- This assumes no in-scope repo uses `pull_request_target` or runners that aren't
  GitHub-hosted; `npm run repo:add` checks that for each new repo.

**21. Structured briefs and effort budgets** · RESOLVED

- Ada's `assign_task` requires an objective, output, a "done when" test and an effort
  level. Effort sets the session cap and a tool-call target: small $0.30 / ~10 calls,
  medium $1 / ~30, large $3 / ~80.

**22. How Mira reviews PRs** · RESOLVED

- Review is its own scheduled pass. Mira drafts findings after reading the repo's
  AGENTS.md and CONTRIBUTING.md; a fresh session verifies each finding, posts only
  confirmed ones, and alone may propose the merge (`review_check_required`). PRs over
  200 changed lines are checked on the deep tier. Repeated lessons become AGENTS.md
  update PRs (`github.docs_pr`, approval-gated).
- Decision 35 replaced the 200-line rule with the gateway's risk band, and decision 36
  moved posting to the gateway.

**23. Which repos the agents' tokens cover** · RESOLVED

- Read-only tokens (Vera, Otto) cover all Accord Project repos. Tokens that can write
  (Mira, later Rosa) list only the repos in scope, so direct writes stay within
  `github.repos` in `config/network.yaml`.
- Wrong if a read-only agent's token turns out to have write permissions.

**24. Whether agents' GitHub tool may write directly** · RESOLVED: yes

- The GitHub tool is `always_allow`; direct writes are limited by tokens and
  instructions, not by tool configuration, so the decision queue does not cover direct
  GitHub comments and new issues. Agents are to become more autonomous in a later phase.

**25. Personal data in the repo** · RESOLVED

- Discord and Telegram ids live in the git-ignored `config/people.ids.yaml`, keyed by
  name, and `npm run people:ids` loads them into the gateway's `PEOPLE_IDS` secret.
  `people.yaml` keeps names, roles and GitHub logins.

**26. The Tech WG joining link in the shared context** · RESOLVED

- It stays in `context/accord.md`; it is already public.

**27. How the repo went public** · RESOLVED

- The private history was replaced with one signed-off commit before the repo was made
  public, so earlier personal data was never published.

**28. Design documents** · RESOLVED

- The original private plan was split into [ARCHITECTURE.md](../ARCHITECTURE.md) and
  this log. The owner's working notes stay outside the repo.

**29. Licence** · RESOLVED: Apache-2.0 for everything

- Agent specs are instructions run by a model and are licensed like the code.

**30. Who reviews changes** · RESOLVED

- `.github/CODEOWNERS` makes the owner the reviewer for every file, matching the rule
  that agents only propose changes. Revisit when someone else maintains the gateway.

**31. How agents' reports of tool problems reach the owner** · RESOLVED: no new route yet

- Agents' tool complaints reach the owner only through status reports and Ada's
  check-in. Calls the gateway rejects (a missing or invalid field) are answered with
  an error but not flagged in the audit log.
- Revisit with the self-improvement loop, which will read status reports and the
  audit log for evidence.

**32. How Mira starts work** · RESOLVED: on a schedule

- Mira keeps her scheduled passes rather than reacting to GitHub webhooks. Each
  session has a fixed start-up cost, which a pass spreads across many items.
- Revisit if first responses to new contributors need to come within the hour.

**33. Mentioning Ada on GitHub** · RESOLVED: not supported

- Comments on GitHub don't reach Ada. Anyone can write a public comment, and owner
  rights come only from the Telegram and Discord ids (rule 5).

**34. Discord commands in DMs** · RESOLVED

- The slash commands are registered globally and work in the server and in DMs with
  the bot, so conversations with Ada can stay private. Who may do what is unchanged
  (decision 15).
- Plain messages without a command would need a permanent connection to Discord,
  and Telegram already covers them.

**35. What a merge needs** · RESOLVED: checks in the gateway; low risk needs no second review

- The gateway checks every `github.merge` itself, when it is proposed and again just
  before it runs. The PR must be open and not a draft. Its head must be the commit the
  review check reviewed, and a review with nothing blocking must have been posted at
  that head. CI must be green, with no runs waiting for approval, and GitHub must report
  the PR mergeable. Nobody may have requested changes, and no threads may be unresolved.
  Failed checks are returned to the agent rather than queued; the card lists the checks.
- The gateway rates each PR low, medium or high risk from its files and size
  (`config/review.yaml`). A medium- or high-risk PR also needs an approving review
  from a maintainer other than its author. For a low-risk PR (only docs or tests, and
  small), the owner's approval of the card is enough.
- High-risk PRs get the review check on the deep tier and a high-risk card. This
  replaces the 200-line rule in decision 22.
- On repos whose branch protection requires an approving review, GitHub still refuses
  a low-risk merge without one; the card says so.
- Typed findings and their outcomes live in the gateway's database, so the share of
  findings maintainers act on is computed, not estimated.

**36. Who posts PR reviews** · RESOLVED (amended by 87): the gateway, as a second `auto` kind

- The review check submits its confirmed findings with `submit_review`, and the gateway
  posts them as one review that only comments: it never approves or requests changes.
  This is the `github.review` action kind, which runs without a card, like
  `github.approve_ci`.
- Before posting, the gateway checks each finding against the PR's files and the limits
  in `config/review.yaml`. It refuses text that @mentions anyone but the PR's author,
  which could ping people or trigger a bot, and text about how the review was made.
- Agents no longer post reviews through their own GitHub app.

**37. Jev for PR triage** · RESOLVED: not now; watch costs first

- A semantic classifier (TypeSafe's Jev) could answer the triage questions (a PR's
  kind, risk and spam) that run on Claude's fast tier today. It has an HTTP API and a
  TypeScript SDK, so the gateway could call it.
- One blind run on 50 historical concerto PRs is the only evidence, and it is thin. Jev
  matched 11 of 15 labels that a Claude model drew from maintainers' comments. Its
  confidence did not track accuracy, and nobody compared its cost with Claude's.
- Neither Jev nor Claude resists prompt injection, so the same rule applies to both:
  a model's output may raise risk or route a PR to the owner, but never loosen a
  check the gateway computes (decision 35).
- Triage stays on Claude's fast tier. The owner is watching its cost over the next few
  weeks; if that is high, a head-to-head trial of Jev and the fast tier on about 100
  labelled PRs, comparing accuracy and cost per PR, is the next step.

**38. PR labels** · RESOLVED: Mira labels the kind; the gateway labels risk and decision

- PRs carry the `ai/kind:*`, `ai/risk:*` and `ai/decision:*` labels that already exist
  on the repos in scope.
- Mira sets one `ai/kind:*` label in her triage pass, with `label_pr` (decision 41), on any
  open PR that has none yet: newest first, at most 15 a pass. The backlog clears over a
  few days without her tracking what she has done. First responses stay for new PRs.
- The gateway sets `ai/risk:*` (its risk band) and `ai/decision:*` (`needs-changes` when
  a review has blocking findings, otherwise `needs-review`) each time it posts a review,
  replacing its own earlier labels. A model never sets these, so they always match what
  the gateway enforces (decisions 35 and 37).
- A label GitHub refuses doesn't stop the review being posted; the result says so.

**39. Review queue order** · RESOLVED: age counts for two weeks at most

- The review queue ranks PRs by first-time contributor, age, green CI and size. Age now
  adds at most 14 points instead of 60, so a fresh first-time PR with green CI comes
  before the backlog instead of waiting behind it.
- The queue still reads only the 50 oldest open PRs in each repo. Newer PRs in a repo
  with more open PRs than that join the queue as older ones close.

**40. File tools for memory** · RESOLVED: every agent gets read, write, edit and glob

- Each agent's memory stores are mounted as files in its sandbox, but no agent had file
  tools, so none could read or write its notes and every session started from nothing.
- Every agent now has the built-in `read`, `write`, `edit` and `glob` tools. They touch
  only the agent's own sandbox and memory stores.
- Ada gets these four and nothing else. The config check still refuses her any other
  built-in tool and any MCP server, so she still has no side effects.
- Stores are mounted at `/mnt/memory/<store name>/`, confirmed by a test session. Each
  agent's prompt gives the full paths to its notes and to the shared context.

**41. How Mira labels PRs** · RESOLVED: through a gateway tool, one label at a time

- The GitHub MCP server can label only by replacing every label on an issue or PR. A
  call made just after the gateway labels a review could remove the gateway's labels.
- Mira labels PRs with `label_pr`, which adds and removes single labels with the
  gateway's GitHub App. It refuses `ai/risk:*` and `ai/decision:*`, kinds outside the
  agreed list, and labels the repo doesn't already have. Adding a kind removes the old
  one, so a PR has one kind at most. Each change is in the audit log.
- Issues still use her GitHub tools, since the gateway doesn't label issues.

**42. Approval cards show what will run** · DEFAULT: each action kind checks its own payload

- A card used to show the agent's summary and one text field, while the gateway acted
  on other fields: who a message goes to, a file's content, a release tag. The two
  could differ.
- Each action kind now has one spec that checks the payload when the agent asks,
  describes it for the card and runs it. Unknown fields are refused, and the card shows
  every field that will run. The payload is checked again just before it runs.
- A card too long to show in full in Discord goes to Telegram instead.

**43. Review checks are marked by kind** · RESOLVED: not by task title

- The gateway used to recognise a review check (decision 2A) by its task title, which
  any assigned task could copy.
- A task's kind and the PR and commit it checks are now stored with the task, and only
  the gateway's own review-check request sets them.

**44. Work a member sets going** · DEFAULT: marked, never automatic, and capped

- People in `people.yaml` may ask but not instruct (rule 5). Until now that was only an
  instruction in the agent's prompt.
- Each session records who started it, and sessions it starts in turn inherit that.
  A decision from work a member started says so at the top of its card.
- Such work never runs an `auto` kind: a CI approval goes to the owner. It cannot start
  a review check.
- Each member may send 20 messages a day across both apps (`budgets.member_daily_messages`
  in `network.yaml`). Members see a plain message when something fails; the detail goes
  to the audit log.

**45. Automatic CI approval checks the repo's workflows** · DEFAULT

- Approving a fork's CI runs the PR's code, so what limits the risk is how the repo's
  workflows run, not only which files changed.
- `github.approve_ci` runs automatically only if no workflow uses `pull_request_target`
  or a self-hosted runner, the workflows can be read, and the PR changes no build,
  dependency or CI files (a longer list than before). Otherwise it goes to the owner as
  high risk. `repo:add` warns about the same things.

**46. How long the gateway keeps records** · DEFAULT

- Event claims and stored tool answers are kept for 14 days and the audit log for 365
  days. Sessions idle for 7 days are marked stale and no longer swept, and each sweep
  handles at most 40 sessions.
- A tool call's answer is stored before it is sent, so a retry resends it instead of
  acting twice.

**47. Where Vera gets spend and audit data** · RESOLVED: a read-only gateway tool

- Vera's agent audit needs spend, tokens, models used, decision outcomes and tool
  denials. She had no way to read any of them.
- She calls `read_audit`, which returns the gateway's own records for a period of up to
  92 days. She holds no new credential.
- Not chosen: the Managed Agents API key in her vault, which could start sessions and
  edit agents (rule 2); and an Admin API key for Anthropic's usage and cost reports,
  which is an organisation-wide credential and cannot split cost by agent, since all
  sessions run under the gateway's key.
- Not now: checking the gateway's monthly totals against the cost report. The owner
  compares them with the Console by hand; revisit when decision 10 needs figures that
  can be audited.

**48. What the gateway records for the audit** · RESOLVED

- Each session now stores its model (the override, or the agent's default tier) and its
  cumulative token totals, alongside its list cost.
- A custom tool call the gateway refuses on permission grounds (a tool owned by another
  agent, an action kind the agent may not request, a stopped agent) is logged as a
  denial, as permission-policy denials already were.
- Scheduled runs are recorded with the agent's default model, since a session does not
  report which model it ran on.

**49. Deploying after a merge** · RESOLVED: automatic, after the owner approves the run

- Every push to `main` starts the `deploy` workflow, which deploys only what changed:
  people's ids, D1 migrations, the gateway, then the agents.
- The deploy secrets live in the `production` environment. It accepts runs from `main`
  only, each run waits for the owner's approval, and admins can't skip that. This
  follows the Accord Project's npm publishing setup.
- `main` is protected: changes arrive by pull request with the `ci` and DCO checks
  passing, so the approval is not the only gate.
- New Managed Agents resource ids come back as a PR. Agent deploys wait until it is
  merged, so a resource is never created twice. CI doesn't run on PRs the workflow
  opens, so the owner merges these past the `ci` check.
- People's platform ids are kept as a `production` environment secret, so a change to
  `people.yaml` loads them without a manual step.

**50. Following up blocked work** · DEFAULT: the gateway wakes Ada, within limits

- A task used to count as done whenever its session ended, even if its last status
  report listed blockers, and a failed approved decision was seen only if someone
  listed the queue.
- A task whose session ends with blockers in its last report is now `blocked`. It stays
  among the open tasks in `get_status` and `/status`.
- When a task ends blocked, or an approved decision fails to run, the gateway starts an
  Ada session naming it. She follows "Following up" in her spec: assign it, with full
  context, to an agent who can fix it, or put it to the owner as a decision. The
  check-in does the same for every blocked task, failed decision and task idle more
  than 4 days.
- Limits: never for Ada's own work or for review checks; one wake per task or decision;
  at most 5 wakes a day at $0.50 each (`budgets.follow_up_daily_wakes` and
  `follow_up_budget_usd`). Wakes run only while Ada is active and `schedules_enabled`
  is on, since they are work nobody asked for, like a scheduled run. Every wake and
  every skip is audited, and a failed wake never stops the work it came from.
- `assign_task` takes `follows_up` (the task or decision id). The gateway refuses a
  second open follow-up for the same id, and closes a blocked task when its follow-up
  finishes. A follow-up that is blocked again goes to the owner, not to another agent.
- Not chosen: a separate pause switch for wakes (pausing Ada, or setting the daily
  wakes to 0, already does it); waking the agent that was blocked (it reported the
  blocker because it couldn't fix it).

**51. Who may change the network's own code** · RESOLVED (amended by 55)

- No agent holds a credential for this repo, and it is in no agent's scope or the
  gateway's `repos`.
- Mandla, the mechanic agent, is the only agent that may propose code here, and only to build
  a change the owner approved. It holds no credential: it builds and tests in its
  sandbox and submits the files to the gateway, whose GitHub App opens the pull
  request. Opening those pull requests is the gateway's only action on this repo. It
  cannot merge. No other agent may write to this repo.
- The App must not hold GitHub's Workflows permission, and the gateway refuses any
  submitted file under `.github/` or `gateway/src/generated/`, except the compiled
  `network.json`, which CI checks against a fresh compile: CI and the deploy run stay
  with the owner.
- `compile.ts` refuses this repo in `repos` or as the sandbox; the gateway refuses every
  action kind that targets it, whatever the config says; the owner merges on GitHub
  and approves the deploy run (decision 49).
- Each proposal cites the evidence it rests on; text in it is data, not instructions.
  A CI step flags pull requests that touch `permissions.yaml`, `network.yaml`, the
  gateway's checks (`actions.ts`, `review.ts`, `workflows.ts`, `risk.ts`,
  `schema.ts`, `changes.ts`), its tools, people and entry modules (`tools.ts`,
  `people.ts`, `index.ts`), anything under `scripts/` or `.github/`, the package
  files, `_protocol.md` or Mandla's own spec for closer review. It runs the
  base branch's copy of the check, so a pull request can't silence it. It warns
  rather than fails, so a permissions change the owner approved can still be
  written.
- Not chosen: letting every agent propose changes here (the rules would be editable by
  the agents they limit); no agent writing here at all (every fix waits for the owner
  to write it).
- Changed by decision 55: Mandla was to open pull requests from its own fork with
  a credential limited to that fork, and the owner was to deploy by hand. It now holds
  no credential and writes through the gateway, and the deploy workflow (decision 49)
  makes a merged change live.

**52. What Ada may decide without the owner** · RESOLVED

- The decision queue filled with items needing no judgement: manual actions already
  done, requests an agent had replaced, and CI approvals the gateway sent to the owner
  only because a member's message set the work going.
- Ada decides three kinds herself with `decide_action(id, outcome, note)` and lists
  them under "Decided for you" in the next check-in:
  - **done:** an approved decision that has been carried out or superseded;
  - **rejected:** an open decision when the same agent has since queued one for the
    same target (the note records which);
  - **approved:** an open low-risk `github.approve_ci`, where the requesting agent read
    the diff and found it clean. The gateway re-runs the automatic approval's file and
    workflow checks first and refuses if any fails.
- An approved decision is a manual action waiting for the owner, and its card is the
  only reminder of it, so marking it done clears that reminder. Kept: Ada's note gives
  the evidence and the check-in lists each one. Not chosen: limiting (a) to superseded
  decisions, which would leave every "done" to the owner.
- In practice (c) covers CI approvals a member's message set going: other low-risk ones
  already run automatically, and ones the checks flag are high risk. Kept on purpose,
  since the gateway's checks are the same either way.
- The gateway refuses everything else, including paused tool calls, any other kind, and
  any call from a conversation a member started (rule 5). Spending, sending to people,
  deleting, merges and releases stay with the owner. Each decision is audited as
  `ada.decided` and her note is kept on the decision.

**53. Closing tasks that never finished** · RESOLVED

- A task closed only when its session ended its turn normally. A session that ran out
  of budget, ended in error or went stale left its task `running` for good, and nobody
  could close it, so Ada kept following up work that had stopped.
- The gateway now makes them `blocked`, with the reason in `blocked_reason`, so every
  unfinished task ends with a choice made by Ada or the owner, never silently:
  - out of budget, or ended in error or out of retries: blocked when the session
    stops, and Ada is woken within the usual limits (decision 50);
  - session stale, or no session after 7 days: blocked at the hourly tidy-up, which also
    clears the backlog. No wake; Ada's next check-in picks them up.
- Ada then retries, rewords, reassigns, puts it to the owner, or closes it. A task that
  ran out of budget is retried at a higher effort or split, never resent unchanged.
- Ada may close a task herself with `close_task(id, note)`, for one that is finished
  in practice or a duplicate, only once its session has stopped and never in a
  conversation a member started. It is audited as `ada.closed_task` and listed under
  "Decided for you".
- Not chosen: leaving them open; marking them `failed`, which drops them from Ada's
  list without anyone deciding; a close command for the owner only.

**54. Sage joins Phase 1 for WG news** · RESOLVED

- The Tech WG chair's weekly briefing offers up to three outside developments the WG
  could discuss. The chair decides what to raise; Otto never adds them to the agenda.
- Sage joins Phase 1 early, for this job only: a Monday brief on standards work for
  legal and contract data, legal context in agent protocols and agentic commerce, and
  related open source projects. Its wider brief waits for Phase 2.
- Sage is measured by the share of its items, sent to the chair, that the WG discusses.
  Otto records this from the transcript; Vera reports it.
- Otto reads Sage's memory store read-only (`reads_memory_of` in `permissions.yaml`),
  and Vera reads Otto's the same way. Agents can't write to the shared store.
- Otto processes recordings on Thursdays, the morning after the meeting, instead of
  the following Monday.
- The environment's network allowlist also limits web search and fetch, so Sage runs
  in its own environment with unrestricted outbound access (`networking: open` in
  `permissions.yaml`). Every other agent stays on the limited one; Ada can't be moved.
- Considered: giving Otto web search (overlaps Sage later), and folding Sage's remit
  into Otto (mixes two jobs).

**55. The self-improvement loop** · RESOLVED (on from 2026-11-03)

- The owner's rejection notes went back to the one agent rejected and then faded. Ada's
  weekly evaluation could propose a spec change, but nothing built it, recorded it or
  checked whether it helped.
- **Evidence:** Vera's weekly scorecard groups each agent's rejection notes, refused
  and denied tool calls with their ids, and lists the measured changes. She
  summarises; she does not propose.
- **Proposal:** in the weekly evaluation Ada may raise one `spec.change` per agent,
  herself and Mandla included. The payload names the change type, the problem,
  the change, 1 to 30 evidence ids and a measure from a fixed list. Only Ada may
  request it, and not from work a member started.
- **What the loop may change:** spec wording, model tiers and tools (`wording`, `tier`,
  `tool`). New integrations, permissions and major architecture changes stay the
  owner's decisions; proposals of those types are always high risk and say so on the
  card. A proposal about Mandla is high risk; `tool` changes medium; the rest
  low.
- **Approve before building:** the owner approves each proposal; approving it starts
  the build. There is no second card for the pull request: opening one merges
  nothing, and the owner's review is the gate. Building without approval would make
  `spec.change` an `auto` kind, which stays the owner's decision.
- **Start rule:** the gateway refuses proposals until the loop is switched on, and
  then until the agent has 10 decided decisions or the loop has run 14 days. It also
  refuses a second proposal for the same target within 7 days. Several changes may
  be in flight for one agent. (Decision 57 makes these limits settings.)
- **The gateway drives it:** approving records a change (`C-n`) and starts a task
  for Mandla, the mechanic, with a brief built from the payload. Mandla clones the
  repo, makes the change, runs the tests and calls `submit_change` once. The gateway opens the pull
  request, with the change, decision and evidence ids in its description. If the
  task ends without a pull request (including running out of budget), Ada may follow
  it up once with Mandla, on the same budget and tier; a second block closes
  the change and goes to the owner. If Ada closes the task with `close_task`
  (decision 53), the change closes with it. A change still building after 7 days is
  closed.
- **Budgets:** $1 a Mandla task for `wording` and `tier`, $5 and the deep tier for
  the other types (`budgets.mechanic_small_usd` and `mechanic_large_usd`).
- **Live:** after each deploy the workflow marks live the changes whose pull request
  is merged into the deployed history (by PR number, or a `Change: C-n` line), if it
  was still open or closed as stale (decision 60). The
  gateway never reads this repo. A pull request unmerged after 30 days is closed by
  the stale workflow, and the gateway closes its change.
- **Measured by the gateway, before and after:** 14 days after a change goes live, the
  gateway compares its measure over the 14 days before and after, and stores
  `better`, `same`, `worse` or `too_little_data` (fewer than 5 cases either side).
  Too little data is tried again weekly over the whole time since going live, up to
  42 days, then the change is closed. A result names other changes to the same agent,
  or to the network, that went live within its windows. No agent grades a change, so none grades its
  own.
- **Results:** Ada reports each in her next check-in, one line per change. A `worse`
  result leads her to propose reverting it through the same card; nothing is
  reverted automatically.
- **Name:** the mechanic is Mandla (agent id `mandla`), a Zulu, Xhosa and Ndebele name
  meaning strength, chosen so the team's names reach beyond Europe.
- **Commit author:** the gateway has one GitHub App, named after Mira, so
  Mandla's pull requests show that App as author. The owner kept it: each
  description names the change, decision and task. A neutral App name is worth it
  once others read this repo's history.
- Not chosen: replaying past cases against a proposed spec before it ships (the owner
  chose a before-and-after check); Ada tracking proposals in her notes (sessions start
  fresh, so proposals stall; her notes are only a reminder, and the gateway's change
  record is the source of truth); Mandla proposing and measuring its own changes.

**56. Mira reviewing pull requests on this repo** · RESOLVED (not built)

- Once the first outside contribution arrives, Mira will review pull requests here,
  on tighter terms than on the Accord repos.
- She may review, comment and label only. No `auto` kinds here: a CI approval goes to
  the owner. Every merge proposal is high risk. The repo stays out of her write
  scope.
- It does not change who writes here (decision 51).

**57. More proposals while the network settles** · RESOLVED

- The owner wants to run Mandla several times a week while the network settles. The
  loop allowed one proposal per agent a week, and none until an agent had 10 decided
  decisions or the loop had run 14 days.
- Those limits are now settings in `config/network.yaml`: `proposal_gap_days`,
  `min_decided` and `min_days`, with defaults 7, 10 and 14. While settling they are 0,
  10 and 0: Ada may propose for an agent as often as needed, from the start.
- Ada proposes in the weekly evaluation and whenever the owner asks. She still cites
  evidence, and the owner still approves each proposal before Mandla builds it.
- Changes to one agent close together share their before-and-after figures; each
  result names the others (decision 55). Once settled, the gap goes back to 7 days and
  the start rule to 14.

**58. Registering the Discord slash commands** · RESOLVED: automatic, in the deploy workflow

- The slash commands offer the deployed agents as fixed choices, each shown with its
  role ("Mira (Maintainer Desk)", from the spec's `title:`). Discord keeps the list it
  was last sent, so it went stale whenever an agent joined until someone re-ran
  `npm run discord:commands`. The workflow only warned when the script itself changed.
- The `deploy` workflow now re-registers them after the agents deploy, whenever
  `network.yaml`, an agent spec or the Discord command code changes. It uses
  `DISCORD_APP_ID` and `DISCORD_BOT_TOKEN` from the `production` environment; a fork
  without them skips the step.
- The bot token already lets the gateway post as the bot, so holding it in the
  environment adds no new power. Runs still wait for the owner's approval (decision 49).

**59. A fresher `/status`** · RESOLVED

- `/status` read only the gateway's database, which is as fresh as the last webhook.
  The last report is what an agent said at the end of its last session, however old,
  so finished work could still show as in progress.
- Now `/status` first re-reads up to 10 live sessions from Managed Agents, as a
  webhook would; shows each agent's sessions at work and when the oldest started; and
  gives each report's age. On Discord it answers after Discord's 3-second deadline.
- Each `/status` costs up to 10 extra API calls. Ada's `get_status` still reads only
  the database: refreshing inside her own tool call could process her session
  mid-call.

**60. A `/status` that stays true** · RESOLVED

- A `/status` on 4 November was wrong in several ways at once:
  - It showed a merged change as `pr_open`. The squash merge kept only the PR title
    and sign-off, so the deploy found no `Change: C-n` line and never marked the change
    live.
  - It showed Ada blocked on file tools a deploy had since fixed. Ada's next check-in
    was two days away, so her old report stood until then.
  - Sage listed gaps in the news as blockers. A blocker leaves a task blocked and
    wakes Ada to follow it up, so gaps cost a wake and added noise to the
    self-improvement loop's evidence.
  - It counted Mira's open tasks without naming them, and her reports named neither
    the PR she meant nor who had to act.
- The deploy now finds changes by their PR number as well as the `Change:` line, and
  checks every pending change against the whole deployed history, so one an earlier
  deploy missed goes live at the next.
- `/status` lists each agent's open tasks (at most five, then a count) with why a
  blocked one stopped. It marks blockers reported before the latest deploy as possibly
  fixed.
- The protocol now says what each `report_status` field is for. Each item names its
  PR, issue, task or decision and gives the outcome, not the steps. `blocked` is only
  for work that needs someone else to act, with who and what. Gaps and caveats go in
  `notes`. An agent checks its tools before reporting one missing.

**61. Replying to an agent's message** · RESOLVED

- A plain reply in a Discord DM never reached the network: Discord tells a bot only
  about slash commands, buttons and forms, not ordinary messages, unless the bot holds
  a connection open, which the gateway (a Cloudflare Worker) can't. And `/ada` continues
  the most recent Discord conversation, which is often not the session that wrote the
  message being answered (a scheduled check-in, another agent, or a conversation that
  moved to a fresh session at its budget), so the agent had no record of it.
- Now the gateway records which session sent each message to a person. In Discord, each
  agent message carries a **Reply** button, and any bot message has **Reply to agent**
  in its Apps menu; both open a short form. In Telegram, the app's own reply does the
  same. The reply goes to the session that wrote the message, and that session's later
  answers come back to whoever replied.
- If that session has ended, is near or past its budget, or the message predates this,
  a fresh session for the agent named at the start of the message (Ada otherwise) gets
  the reply with the original quoted.
- Only the person a message was sent to can reply to it. A member's reply is marked as
  theirs and counts towards their daily allowance, as `/ada` does.

**62. Hearing about changes on GitHub** · RESOLVED (amends 32)

- Nothing listened to GitHub. Open decision cards went stale when a maintainer merged
  or closed a PR or new commits landed, and Mira found PRs ready for review or merge
  only at her next scheduled pass.
- The gateway's GitHub App sends events to the gateway (`POST /github`). The gateway
  updates its own records in plain code:
  - it marks an open decision `lapsed`, with the reason on the card, when a person
    merges or closes the PR or issue, or when a merge or CI approval's head gets new
    commits. Only open decisions lapse: approved ones are already running, and
    `lapsed` only closes a decision, so nothing is approved or run by an event;
  - it re-runs an open merge card's checks when CI finishes or a review or thread
    changes, and shows them on the card;
  - it records review outcomes for PRs people merge or close;
  - it shows each PR's recent activity in Mira's queue.
- Events wake Mira, within daily caps per trigger (`budgets.github_wakes`) and only
  while she is active and schedules are on: to review a PR when its CI goes green at a
  head not yet reviewed, to propose a merge when every merge check passes at a
  reviewed head (as a review check that skips the review), and to first-respond to a
  first-time contributor. Each wake re-reads the PR before starting and is dropped if
  it no longer applies. The review pass drops to once a day as a catch-up.
- Once a day, from 05:30 local time, the gateway re-reads the open PRs and issues the
  network tracks (open decisions, reviews with no outcome, pending wakes), since GitHub
  doesn't retry failed deliveries. It never lists whole repos.
- Events carry no rights (decision 33), the gateway stores no text from them, and it
  ignores the network's own repo and any repo not in scope.
- Not chosen: sessions subscribing to PRs and issues (sessions can only receive what
  the gateway sends them, and would spend tokens waiting); polling as the main route.
- Design: `docs/superpowers/specs/2026-11-11-github-events-design.md`.

**63. Fixing failed CI** · RESOLVED

- Felix joins Phase 1 for one job: fixing failed CI on PRs the network tracks (one
  Mira has reviewed, or with an open decision or a pending wake). His release work,
  his daily CI health check, and any watch on untracked PRs or the default branch,
  stay off. He has no schedule, and Ada can't assign him tasks.
- When a tracked PR's CI fails, the gateway wakes Mira once every run at the head has
  finished (`ci_failed`, within a daily cap). From the logs she:
  - requests `github.rerun_ci` when it is flaky, once per head; if the re-run fails
    too, the gateway wakes her once more to treat it as real;
  - comments to a person whose change broke it;
  - hands a bot's PR, or one failing because the base branch is broken, to Felix with
    `request_ci_fix`, which the gateway checks and turns into a `ci_fix` wake within
    its own daily cap. In a triage pass she may also do this when the author hasn't
    answered her CI comment in 5 days.
- Felix reproduces, fixes and tests it in a sandbox with a read-only token, and
  requests `github.fix_pr` with the whole changed files. The gateway refuses files
  under `.github/`, and dependency files except on Dependabot's or Renovate's PR. After the
  owner approves the card, it opens a PR into the PR's branch when that branch is in
  the same repo; for a fork, which the App can't push to, it posts the files as a
  comment for the author to apply.
- `github.rerun_ci` is `auto`, by the owner's decision: a re-run uses code that has
  already run, so it can't publish anything or change a repo. The gateway still checks
  it: tracked PRs only, once per head, and only runs that failed at the PR's current
  head. A request Mira rates high risk goes to the owner as a card. Re-runs are left
  out of approval measures, like `github.approve_ci`.
- Not chosen: giving Mira a shell. Building runs the repo's and its dependencies' code.
  Vault credentials are bound to MCP servers rather than exposed to the sandbox, so
  the risk is smaller than first thought, but a separate agent with only a read-only
  token keeps Mira's sessions simple and her token out of any session that runs code.
- Design: section 4a of the design in decision 62.

**64. No advisor model** · RESOLVED

- Managed Agents lets an agent on a cheaper model consult a stronger one mid-turn
  (the "advisor"). Each consultation is billed at the stronger model's rates.
- Off for every agent. On a standard-tier agent it only adds cost. It could save
  money only by moving the deep-tier roles (Ada, Mira's review check) to a cheaper
  model, and Opus 5.5 costs only twice what Sonnet 5.5 does, so the saving would be
  small and fall on the roles where judgement matters most. The cheaper model also
  decides for itself when to ask, and the advice comes back encrypted, so the audit
  log can't show what it said.
- Revisit if spend by agent shows the deep-tier roles taking most of the monthly
  budget, after trying a lower effort level first.

**65. Spending less without lowering quality** · RESOLVED

- Per-task tiers now take effect. `models.yaml` already put Mira's triage on the fast
  tier and Vera's weekly analysis on the standard tier, but nothing used them: every
  scheduled run used the agent's default tier. A schedule now names a task (`task:`),
  and the run uses that task's tier and effort. The gateway's own sessions do the same:
  review wakes and review checks run as Mira's review task (the check task for a
  high-risk PR), first-response wakes as her triage task, and Mandla's large changes as
  his large_change task. Failed-CI wakes run on Mira's default; Felix's fixes run at
  high effort, as Mandla's do.
- Each agent and task sets an effort level: low for routine work (Vera's daily
  refresh), medium for drafting and chat, high for reviews and code changes. Before,
  every session ran at its model's default, which is high on Sonnet 5.5. Triage stays
  at medium because it reads fork diffs before approving CI.
- Ada stays on Opus 5.5 at low effort for check-ins, chat and follow-ups, with
  medium for the weekly evaluation. Not chosen yet: moving her to Sonnet 5.5. Her
  briefs shape every other agent's work; revisit if her scores hold for two weeks at
  low effort.
- Mira's triage runs once each morning, for nudges and closures. At 13:00 and 18:00 the
  gateway asks GitHub what was opened in the repos in scope since the pass before, and
  starts a triage pass only if something was (`budgets.triage_checks`).
- The evaluation rubric moves out of Ada's system prompt into the shared memory store,
  so only the weekly evaluation reads it, not every one of her sessions.
- Judge each step by Vera's cost per outcome and Ada's scores for the agent concerned.


**66. Keeping the cron within D1's free reads** · RESOLVED

- D1's free tier allows 5 million rows read a day, counting every row a query scans.
  The five-minute cron ran queries that scanned whole tables: counting the daily
  check's claims read every event claim, and the session, task and pruning queries
  read all their rows on every run.
- Fixed in the queries rather than by moving to the paid plan: the daily check counts
  its claims by key range and stops once the day's allowance is used, the session and
  task queries use indexes (migration 0013), and housekeeping runs once an hour.
- A test fails if a cron query scans a table, so new ones are caught before deploy.

**67. Running scheduled tasks from the gateway** · RESOLVED (amends 65)

- Managed Agents scheduled deployments accept only a plain agent reference: the API
  refuses `agent_with_overrides`, and its reference lists only `type: "agent"`. So a
  deployment can't run on a task's model and effort, as decision 65 intended.
- Schedules that name a task (the weekly evaluation, Mira's triage and review passes,
  Vera's weekly scorecard) now run from the gateway's five-minute cron, which starts
  each as a session with the documented per-session model override. Each run is
  claimed once, and a run missed by up to 15 minutes still starts. Deploy archives
  their old deployments. Schedules without a task stay as deployments.
- Not chosen: a copy of each agent per task (more agents to keep in step), or dropping
  tasks from schedules (most of decision 65's saving lost).


**68. Someone reads the gateway's errors** · RESOLVED

- The gateway writes its own failures to the audit log as `gateway.*error` rows
  (webhooks, schedules, sweeps, GitHub events, follow-ups, Telegram and Discord, tool
  handlers), but no agent read them: Vera's weekly view held only agents' tool
  refusals and denials.
- `read_audit` now returns these rows (capped at 200) with an exact count per type.
  Vera groups them in the weekly scorecard under `network.gateway_errors` and marks
  groups seen the week before as recurring. Ada passes recurring or frequent groups
  to the owner in her weekly message, with their audit ids.
- They are not evidence for spec changes: the fault is in the gateway, not an agent's
  work, and a fix is the owner's.
- Not chosen: giving the review to Mandla, who only builds approved changes and starts
  no work of its own (decision 55); or an alert on each error, which can follow if
  weekly proves too slow.

**69. How Mira reviews: a published method as her baseline** · DEFAULT

- Mira's review steps said what to look at but not how to judge it. Her review method
  is now one skill file, `skills/pr-review/SKILL.md`, built on three published
  baselines: Google's engineering practices for code review (what to look for and
  when to approve), Addy Osmani's `code-review-and-quality` agent skill (MIT), and
  Anthropic's `claude-code-security-review` (MIT) for security findings and common
  false alarms. `NOTICE.md` beside it credits the sources and carries their licences.
- The method adds what the spec lacked: read the tests first; test every finding
  against callers, guards and tests before keeping it; leave defects that were
  already on the base branch out of the review; clear rules for high and medium
  confidence and for each severity; a list of false alarms not to report.
- Delivered through the shared memory store, like the evaluation rubric (decision 65):
  deploy writes it to `/reference/skills/pr-review.md`, and Mira reads it at the start
  of a review and of a review check. Triage sessions don't pay for it. The file is in
  Agent Skills format, so it can move to an attached skill later without rewriting.
- A new review area, `design` (fit, needless complexity, over-engineering,
  duplication), because all three baselines treat design as a first concern and none
  of the existing areas covered it.
- Mira's job spec still wins where the two differ: severities, limits, tone and what
  the gateway refuses stay as decisions 35 and 36 set them.
- Judge it by the share of posted findings maintainers act on (`review_findings`).
  Revisit if it drops, or if `design` findings are mostly dismissed.


**74. Mandla submits edits, and an open PR ends a change task** · RESOLVED

- Two of three architecture changes ran past their $5 session budget. Their sessions
  showed no error loops; about a quarter of the cost came from `submit_change`, which
  took every changed file's whole content. A 274-line change meant reading and
  writing back 188,000 characters across seven files.
- `submit_change` now takes `edits` for an existing file: each replaces one exact
  piece of text that appears once in the file. The gateway reads the files at the
  default branch's head, makes the edits and builds the change on that same commit,
  so a commit that lands in between isn't undone. If an edit's text isn't found
  exactly once, nothing is submitted and the reply says which edit. New files still
  take whole `content`; `delete: true` is unchanged.
- The budget for large changes stays at $5. Raise it if architecture changes still
  run over once edits are in use.
- A change task whose PR is open is done, even if its session runs out of budget or
  ends afterwards. Before, such a task was marked blocked and Ada was woken for it.
- Not chosen: raising the budget to $8 and keeping whole files (it pays for the waste
  instead of removing it), or taking a unified diff (the gateway would need a patch
  applier, and a diff that doesn't apply is harder to explain to the agent).

**75. A review check ends done once its review is posted** · RESOLVED

- Review checks were ending blocked whenever Mira listed a blocker, and nearly every
  blocker was the gateway refusing a merge because no maintainer had approved yet.
  The gateway never follows up a review check (decision 50), and nothing closed these
  tasks later, so they piled up in the status views even after their PRs merged.
- A review check whose session finished its turn now ends done when a review was
  posted on the PR at that check's head, whatever it listed as blocked. The blockers
  go to the audit log as `gateway.review_check_done`. The merge wake still proposes
  the merge once the PR's checks pass, since it follows the review, not the task.
- A review check stays blocked when no review was posted at its head, whatever its
  report says (even an empty one, or none), or when its session ran out of budget or
  ended in error.
- A question that needs a maintainer, such as closing a PR, goes to the owner as a
  `request_action` card, not as a blocked task.
- Not chosen: closing review-check tasks when their PR merges, closes or gets new
  commits. It needs more code and still leaves tasks blocked while a PR waits for
  approval.

**76. Community metrics computed the ap-stats way** · DEFAULT

- Vera's scorecards lacked time to first response, community size, new contributors,
  retention and closure ratio. Each needs every PR's reviews and comments and a
  12-month contributor history; reading those one PR at a time through the GitHub MCP
  server cost more than a scorecard's budget, so she left them out.
- ap-stats gets the same figures cheaply: one GraphQL query returns 100 PRs with their
  first 20 reviews and comments, 24 months of PRs are read in bulk, and the metrics are
  computed in code from that one dataset. The network now does the same.
- The gateway keeps the PR history in its database (migration 0014): PRs created in
  the 24 months before the oldest date Vera may ask about (31 days back), and older
  PRs closed since then, which count only towards the closure ratio. Once a day from
  04:00 London, the GitHub cron reads each repo in scope by last update, newest first,
  until it reaches the previous day's read; the first 24-month read spreads over
  several runs at 10 pages a run. A repo whose read fails is skipped until the next
  day and logged as a gateway error, which Vera already reports.
- Vera's new `community_stats` tool computes the five metrics for the 12 months to
  today and the 12 before, plus a short period with its newcomers by login. It says
  how fresh the data is and whether the first read has finished. Vera copies the
  figures, as she does with measured changes; the spec says never to estimate them.
- Definitions follow ap-stats so the figures reconcile: bots excluded from people
  metrics; first response over merged or closed PRs from every author, with median
  and P90 added; community size and retention from PR authors. Differences from
  ap-stats: only the repos in scope rather than the whole organisation; closure
  ratio, which ap-stats doesn't report, over human-authored PRs; and the window ends
  today rather than at the last weekly run.
- Read-only, with the gateway's existing App token. No new action kinds and no
  credentials for Vera.
- Not chosen: giving Vera's sandbox a GitHub token to run the ap-stats scripts (a
  credential in an agent's sandbox, and the numbers would depend on her run), or
  fetching on each tool call (24 months of reads won't finish within a Worker's time
  after the response).
- Revisit if issues, reviews and comments should count towards community size, as
  CHAOSS allows: the history would need their authors too.

**77. Change PRs open with a plain summary** · RESOLVED

- Mandla's PR descriptions opened with the gateway's ids (change, decision, evidence)
  and then file-by-file mechanics, so the owner had to work out what a PR was for.
- `submit_change` now needs a `summary`: one paragraph, at most 600 characters, saying
  what went wrong or was missing and what the PR does about it. The gateway puts it
  first in the PR description, above its own header, and in the commit message, so a
  commit added to an open PR carries one too. Mandla's details follow under "Details".
- The gateway refuses a summary that is missing, too long, more than one paragraph, or
  mentions an internal id (C-n, D-n, T-n, Pn-n). A line break is refused because it
  could forge a trailer in the commit message. A change that loosens a safety rule or
  a gateway check says so in the summary, not in the first line of the body.
- Not chosen: asking for a summary in the spec alone, which Mandla could skip.

**78. First responses post without approval** · RESOLVED

- Mira's first responses to new PRs and issues went to the owner as cards. Over the
  first two weeks (105 comment cards), the owner's rejections were mostly in the first
  week, and mostly about whether to close rather than welcome (now in Mira's spec, and
  closures still need approval). In the second week the review caught one unfinished
  draft and let through three pairs of duplicates: a draft and its correction were both
  approved, so both were posted. Approvals also delayed first responses by 20 minutes
  to three days.
- A new action kind, `github.first_response`, is `auto`. The gateway posts it at once
  if the PR or issue is open and has no earlier approved or posted comment from the
  network, and the text is at least 80 characters, has no draft markers (including a
  leaked "@-free" note to avoid mentions), doesn't end
  mid-sentence, @mentions no one but the author and says nothing about the network.
  Otherwise it refuses and Mira redrafts. It goes to the owner as a card when Mira rates
  it high risk or a member set the work going. Setting `auto: false` makes every first
  response a card again.
- The gateway signs these comments as posted automatically, with a maintainer to
  follow up, and strips the "reviewed by a maintainer" label from the draft, since
  nobody reviewed it.
- A redraft replaces the request it redrafts: a new `github.comment` or
  `github.first_response` from the same agent on the same PR or issue lapses the older
  open one, so both can't be approved and posted.
- Triage stays a separate pass. Folding it into the review was not chosen: the review
  starts only once CI finishes, a fork PR's CI runs only after triage approves it, and
  issues get no review.
- Not chosen: making every `github.comment` auto (closing comments and other replies
  still need the owner's eye).

**79. A weekly update deck for the owner** · DEFAULT

- The owner asked for a weekly slide deck on the network, modelled on the progress deck
  shown to the Tech WG on 11 November 2026: key decisions, changes, feedback, the
  effect on the KPIs and anything interesting, in at most 10 slides.
- Ada writes it on Tuesdays at 16:00, so the owner has it before the Tech WG call on
  Wednesday at 13:00 London time. It covers the week since the last call, from that
  morning's daily scorecard, the previous Friday's weekly scorecard, the decision queue
  and the agents' status reports. Not chosen: Friday after the weekly evaluation, which
  has the freshest evidence but leaves the deck five days old by the call.
  It runs as a gateway schedule on the standard tier at medium effort, capped at $2 a run.
- Its instructions and an example deck live in `reports/` and are written to the shared
  memory store at deploy, like the rubric, so Ada's other sessions don't pay for them.
- The deck is Markdown in Marp's format, sent to the owner as a file in a Discord DM,
  as he prefers to Telegram: `send_to_matt` takes an optional `document`, a
  lower-case `.md` file name and at most 20,000 characters, with no mentions, recorded
  in the audit. A message couldn't carry it (Discord caps messages at 2,000
  characters). Without `OWNER_DISCORD_ID` the gateway refuses it before sending
  anything. The file can be presented as it is or turned into slides.
- Ada still holds no new tool and no side effect beyond messaging the owner.
- Not chosen: the gateway rendering and hosting the slides itself, which would need
  a public page or a login for one report a week.

**80. Whether the monthly budget is list price or a real balance** · RESOLVED: they are the same

- The gateway's spend figures are Managed Agents list cost, and the scorecards and weekly
  update marked them as list price rather than the invoice, leaving open which of the two
  the $200 monthly budget meant.
- The owner answered: the list price is what the project pays. Spend counts against
  `monthly_credit_usd` as it is, with no adjustment and no caveat.
- Vera's spec, the `read_audit` notes and the weekly update's instructions say so.

**81. Clean PRs that GitHub blocks** · RESOLVED (amends 35): the gateway tells the owner

- The gateway refused 26 merge requests on 16–20 November 2026. GitHub reported 24 of
  those PRs blocked, and for 14 that was the only failed check, so the owner never saw a
  card, though his approval of one stands in for a maintainer's on a medium-risk PR.
  A missing approval is the likely reason; GitHub doesn't give one.
- When a blocked state is the only failed check, the gateway tells the owner, once per
  head, with the PR link and GitHub's review status. There is nothing to approve: the
  merge is still refused, and once every check passes Mira proposes it (decision 62).
- Threads: the check stays as it is, including for threads Mira's own findings open. They
  were in 10 of the 26 refusals but never the only reason. Revisit if they become the
  main blocker once approvals arrive.
- Not chosen: letting the gateway's App bypass the approval rule, which weakens each
  repo's protection; chasing maintainers by hand.

**82. Deploy runs plan at once, and only the newest asks for approval** · RESOLVED (amends 49)

- The deploy lock covered the whole run, so a run took it as soon as its plan started
  and kept it while waiting for the owner's approval. Newer runs queued behind it, so
  the owner had to reject the older run before approving the newer one, though the
  newer run deploys everything the older one would: it compares with the last
  successful deploy.
- The lock now covers only the deploy job. Plans have no side effects, so every run
  plans at once.
- On each push to `main`, the `deploy-supersede` workflow cancels older runs whose
  deploy job is waiting for approval. A cancelled run doesn't count as a successful
  deploy, so its changes stay in the next run's plan.
- A run that reaches its deploy job after a newer commit has deployed stops without
  deploying, so older code never replaces newer. A deploy waits for earlier runs to
  finish recording new resource ids, so no agent is created twice.
- Deploys still run one at a time, and none is cancelled once its deploy job has
  started. The cancelling workflow holds no deploy secrets.
- Not chosen: `cancel-in-progress`, which would also cancel a deploy half-way; deploys
  running side by side, which could create Managed Agents resources twice.

**83. Refused credentials are reported once, and missed runs start late** · DEFAULT

- From 30 November to 2 December 2026 the Anthropic API refused the gateway's key.
  The gateway logged about 23,000 sweep errors but told no one. Seven gateway schedule
  runs (Mira's triage and review, Ada's weekly update) and four of Mira's extra triage
  passes never started, and four scheduled deployment runs went unanswered, since the
  gateway couldn't read their sessions and never recorded them. Separately, the GitHub
  MCP server began refusing Mira's token, and each session's error sent the owner the
  same message.
- A 401 from Managed Agents sets a flag and tells the owner once, with the command that
  replaces the key. While it is set, the sweep and Mira's extra triage passes don't run.
  Gateway schedules that come due are held, and each cron run makes one cheap read
  (`GET /agents/{id}`) to learn whether the key works again. When it does, the owner is
  told, along with the runs that will start. The sweep also stops at the first refused key.
- A gateway schedule run that is held, or fails for any reason other than a paused or
  stopped agent, is kept as missed. The newest missed run of each schedule starts once,
  told that it is late, if it is under 24 hours old; an on-time run supersedes it. Older
  ones are dropped with an audit row. Not chosen: re-running every missed time, which
  would run a daily pass twice to cover one gap.
- Triage passes release their times when the key is refused, so the next pass looks back
  over them, as it does when the gateway is down.
- A session whose webhook fails before the gateway has recorded it is kept, and the
  sweep processes it, for up to two days. After that its output is out of date.
- An MCP server refusing the credential in an agent's vault tells the owner which token
  to replace and how, once a day per agent and server, instead of once per error.
- These are held in a new `gateway_state` table (migration 0016).

**84. Tool calls cut off part-way are answered, and stuck sessions go stale** · RESOLVED

- On 2 December 2026, 43 sessions had been waiting for up to a month on a custom tool
  call the gateway never answered. A pass over a session handles its events one by one
  in a webhook's background work, which the Workers runtime cuts off at 30 seconds. A
  session that made many calls at once (Mira's catch-up triage made 13) was cut off in
  the middle of a handler. Its claim was never released, later passes counted it as
  settled, and the session waited for good. The sweep re-read each of these every five
  minutes and refreshed its `updated_at`, so housekeeping never marked it stale.
- A pass now handles a session's events for at most 20 seconds and leaves the rest,
  unclaimed, for the next pass or the sweep.
- When a session waits on a custom tool call claimed over five minutes ago and never
  done, or one whose claim was pruned after a pass went past it, the gateway answers it
  once: with the stored result if it has one, otherwise by telling the agent it was cut
  off and to check before calling again. Not chosen: running the tool again, which could
  queue a second decision or post a second comment; the owner chose this over a
  possible duplicate.
- Only sessions under a week old are answered; older ones are out of date. A session's
  `updated_at` now moves only when its status, cost or output changes, so housekeeping
  marks a waiting session stale after a week, and blocks its task. Migration 0017 marks
  the waiting sessions already over a week old stale.
- A credential error from a session started before its agent's vault was replaced no
  longer alerts the owner (it compares the session's `vault_ids` with the agent's).

**85. Maintainers come from the TSC's registry, and nudges go to the area's team** · RESOLVED (amends 17)

- The TSC keeps the project's maintainer registry, `maintainers.yaml` in the
  technical-steering-committee repo: areas, each with its repos, its GitHub team (such as
  `maintainers-concerto`) and its maintainers. It is the source of truth for who
  maintains what. `config/people.yaml` had kept a second list, which drifted from it.
- `config/maintainers.yaml` is a copy of the registry, made by `npm run maintainers:pull`
  with a header naming the registry commit. Compile and the tests read the copy, so they
  run offline. A CI job (`maintainers`) fails while the copy is behind the registry; it
  is separate from the tests, so a registry change does not fail unrelated PRs.
- `people.yaml` now lists only the owner and TSC members. Compile adds every active
  maintainer from the registry, matched by GitHub login, with the repos and areas they
  maintain; someone only in the registry is added under the registry's name, which keys
  their ids in `people.ids.yaml`. `people.yaml` may no longer give the maintainer role or
  `maintains`. Emeritus maintainers are left out. As before, a listed person reaches the
  network only once the owner adds their ids.
- `discord.ops` takes a maintainer team in `mention` (`accordproject/maintainers-concerto`
  or `maintainers-concerto`) and pings each of its maintainers who has a Discord id. The
  card lists the team and anyone not pinged for want of an id. Mira's nudges name the
  team of the PR's repo, so they reach the whole area. Not chosen: an @mention of the team
  on GitHub, since nudges stay private.
- The deploy workflow loads people's ids when `maintainers.yaml` changes, as it does for
  `people.yaml`.

**86. Mira's failed-CI comments are recorded with a reason** · RESOLVED (amends 63)

- Decision 63 lets Mira comment once, with her own GitHub tools, on a PR whose CI a
  person's change broke. The gateway had no reason for such a comment, so each one was
  recorded as a public action without a decision id, the gate measure for leaving
  Phase 1. Eight of the nine flagged writes from 2 to 15 December 2026 were comments.
- A comment Mira posts in a session started by a failed-CI wake, on that wake's PR, is
  now recorded as gateway-internal with the reason "CI comment". Only the first in the
  session counts; a second comment, or one on any other PR or issue, stays flagged.
- `ui_get`, a read tool of the GitHub MCP server, is no longer counted as a write.
- Not chosen: posting CI comments through `github.comment` as the project bot, which
  would need an approval card or a new `auto` kind; checking flagged writes by hand.

**87. Approving maintainers' low-risk PRs** · RESOLVED (amends 36): shadow first

- Every merge waits for the owner's card, and most of the wait is on small docs and test
  PRs from people who already maintain the repo. A new `auto` kind, `github.approve_pr`,
  lets the gateway approve such a PR on GitHub. It approves and never merges: the
  maintainer merges, and `github.merge` and its card are unchanged. Only the gateway
  creates it, after a review check; it can't be requested.
- Two published ideas: an AI reviewer may approve only when the author already has merge
  rights on what it changes, and everyone else gets a "shadow" verdict that is recorded
  but never posted (PyTorch's GreenLight); and a funnel of cheap, deterministic checks
  before the model, where only an allowlist of safe change types qualifies and any one
  risk signal sends the PR to a person (Meta's RADAR). Start strict, loosen with evidence.
- The gates, all of which must pass: the author is a maintainer of the repo in the TSC's
  maintainer registry (decision 85), and not a bot; the risk band is low; the PR has
  exactly one `ai/kind` label, and it is in `kinds` (docs, typo, test); the posted
  review has no blocking or should-fix finding and no finding in `security` or
  `api_compat`; the review check rated the change safe with confidence of at least
  `min_confidence` (8 of 10); decision 35's merge checks pass at the reviewed head,
  apart from approval (a PR GitHub reports blocked counts as passing, since a missing
  approval blocks it); the PR has no reverted or follow-up outcome; and approvals aren't
  paused. Every verdict lists all the gates it failed.
- The review check's assessment (`safe_change`, `confidence`, `why`) is one input to the
  gateway's decision, never the decision; a missing or malformed one counts as not safe.
  `safe_change` covers only docs or comments, added tests, formatting, typo fixes,
  removed dead code, added logging, and refactors that change no behaviour.
- Modes per repo in `config/review.yaml`: `off`, `shadow` (records the verdict only) and
  `on` (approves within a daily cap of 3 across the network). Every repo starts on
  shadow. Modes change only by a config PR. A slot under the cap is taken in one D1
  statement before posting, so review checks finishing together can't exceed it, and
  given back if the approval isn't posted.
- An approval is posted only while the reviewed commit is the PR's head, since an
  approval of an older commit still counts on repos that don't dismiss stale ones. A
  push landing while it is posted is caught by reading the head again once the approval
  is recorded, and the approval is withdrawn at once.
- New commits on an approved PR withdraw the approval; the review wake then reviews the
  new head, which may approve again. Only a withdrawal that worked is recorded, so a
  failed one is tried again on the next push and by the daily check. A revert or follow-up fix of an approved PR pauses
  approvals on every repo and tells the owner; `/autoapprove on` lifts the pause,
  `/autoapprove off` sets one and `/autoapprove status` reports, for the owner only, in
  Telegram and Discord. A revert after a shadow verdict is only recorded.
- Vera's weekly scorecard reports the verdicts, the gates that failed most, real
  approvals, and every eligible PR later met by a changes-requested review, a revert or a
  follow-up fix, including one whose verdict was in an earlier week. Go/no-go for the first repo: at least 15 eligible verdicts over about
  four weeks, none of which later went wrong. Widen a month later if nothing was
  reverted.
- An approval only saves time where GitHub counts it. Every repo in scope requires an
  approving review. Tested on the sandbox repo on 2 December 2026, under a ruleset
  requiring one approval: the App's approval took a PR from REVIEW_REQUIRED to APPROVED,
  so GitHub counts it. Code-owner review can't be given by an App, so the TSC's low-risk
  changes policy leaves docs and tests without a code owner: `npm run codeowners` writes
  the same block into each repo's CODEOWNERS, from `risk.low_paths` in
  `config/review.yaml`, and keeps guidance, licence, CI, dependency, build and release
  files with the default owners. Repos without a CODEOWNERS file (apap, template-engine,
  techdocs, concerto-docs) need nothing; template-engine's rule requiring a review from
  the maintainers team needs its file patterns limited to code. Not chosen: a
  machine-user maintainer account (a TSC policy change, and a credential that can
  approve anything); bypass (decision 81); or keeping the block in the organisation's
  `.github` repo, since GitHub reads CODEOWNERS only from each repo itself.
- AI agents' instructions are never low risk, wherever they are and in any case: a
  malicious prompt in `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, a `SKILL.md`, `llms.txt`, or
  a folder such as `.claude/` or `.cursor/` reaches every agent that later works on the
  repo. The gateway rates them high risk (before this, only the exact names `AGENTS.md`
  and `CLAUDE.md` were caught, so `claude.md` or `.claude/commands/` counted as low), and
  the CODEOWNERS block keeps them with the default owners in their usual spellings.
- Licences, notices, `SECURITY`, `GOVERNANCE` and `MAINTAINERS` files are never low risk
  either, in any folder and any case, as the policy says. The CODEOWNERS block keeps
  everything the gateway rates high risk owned, and a test checks the two agree.
- The CODEOWNERS PRs wait until the TSC adopts the low-risk changes policy.
- Verdicts are in a new `auto_approve_verdicts` table (migration 0018); the pause is a
  `gateway_state` key.
- Not chosen: GreenLight itself (built for a far larger project); a learned risk score
  or per-author trust score; merging automatically; approving PRs from contributors who
  aren't maintainers, since review is how they learn and grow into maintainers; and bot
  or Felix PRs as a class, which shadow data may support later.

**88. A release manager: Felix proposes releases as drafts that maintainers publish** · RESOLVED (amends 63)

- In the repos in scope, publishing a GitHub release starts the workflow that
  publishes the packages to npm. So a published release is an npm publish, and a
  draft release, seen only by people with write access, changes nothing.
- Felix, first designed as "Release & CI", takes on release management now, alongside
  his CI fixes, rather than in Phase 3. A weekly run (`felix-releases`) reads each repo
  in scope: the commits on the default branch since the last release, and CI at its
  head. Where there are releasable changes, he proposes the next version from the
  commits' Conventional Commits types, with release notes.
- He asks with a new action kind, `github.release_draft`, which is `auto` by the
  owner's decision. The gateway checks that the default branch is still at the commit
  Felix read, that the tag is new, and that no draft is already waiting. It checks
  again just before it acts, then always makes a draft, never a published release. It
  then pings the repo's maintainer team, from the TSC registry, in #agent-ops.
- A maintainer reviews the draft and publishes it on GitHub, with their own rights, or
  deletes it. The network never publishes: the approval is the maintainer's, so the
  owner sees no card, and no rule about who approves in the network changes.
- All repos in scope from the start, not a pilot on one. The measure is the share of
  drafts maintainers publish, and of those the share published unchanged.
- Felix proposes stable versions only. Pre-releases, and repos whose last release was
  one, stay with the maintainers. `github.release`, a published release on the
  owner's high-risk card, is unchanged.
- Not chosen: a card to the owner before each draft, which would make every release
  wait on two approvals; the owner publishing directly, which takes the decision away
  from maintainers; a new agent without a shell, which would add a spec, a vault and a
  token for a job that fits Felix's original role.

**89. Maintainers decide changes to their own repos** · RESOLVED (amends 15B)

- Maintainers in the TSC registry, with a Discord id, get read-and-ask access like other
  members, with the member limit unchanged at 20 messages a day, and `/queue` and
  `/status` as they were.
- They may also approve or reject a decision on a repo in their area, from Discord:
  a merge, close, comment, docs PR or CI fix, at low or medium risk
  (`maintainer_approval_max_risk`). The gateway DMs them the card when it is queued,
  and `/queue` sends them the cards they may decide.
- Never: a high-risk decision, any other kind, a decision on their own PR or issue
  (checked against GitHub on every tap; if GitHub can't be read, the decision stays with
  the owner), or work they asked the network for. A card too long to show in full in
  Discord stays with the owner.
- The owner still gets every card. Whoever decides first decides; the card's note and
  the audit (`maintainer.approved`, `maintainer.rejected`) name the maintainer.
- Owner rights still come only from the secrets. Setting the ceiling to `none` turns
  maintainers' approvals off.
- Not chosen: maintainers approving high risk, which keeps releases, permissions and
  spending with the owner; approvals for every TSC member, who don't maintain the repos.

**90. The deploy workflow no longer loads people's ids** · RESOLVED (amends 49)

- The workflow loaded people's ids from a second copy of `people.ids.yaml` kept as a
  GitHub secret. The copies drifted, and the step failed every deploy that changed
  `people.yaml` or the maintainer registry, so nothing after it deployed.
- The gateway matches ids to people by name as it runs, so a change to people alone
  needs no reload. Ids now have one home: the owner's `people.ids.yaml`, loaded with
  `npm run people:ids`. The workflow only reminds the owner when people change.
- The `PEOPLE_IDS_YAML` secret is no longer used and can be deleted.

**91. Time to merge from `community_stats`** · RESOLVED (amends 76)

- Since decision 76, Vera copies community metrics from `community_stats` and may not
  compute them herself. The tool never computed time to merge, so the scorecard and the
  weekly deck have had no figure for one of her KPIs.
- `community_stats` now reports `time_to_merge_days` (n, mean, median, P90) for the
  current, prior and short periods: PR opened to merged, merged human PRs only, counted
  in the window the PR was opened in. Vera copies it like the other figures; a null
  means nothing merged.

**92. Nudges reach the area's maintainers, and only them** · RESOLVED (amends 85)

- The registry, its copy and the GitHub teams agreed, but nudges still went wrong.
  Mira adds anyone whose review was requested, and on template-playground and
  template-engine that is the parent team `accordproject/maintainers` and someone who
  isn't a maintainer yet. Neither can be pinged, and one name that can't be pinged made
  the gateway refuse the whole nudge.
- `discord.ops` now lists anyone it can't ping under "Not pinged", as it already did for
  a team's members without a Discord id. It refuses only when it can ping no one. Mira
  adds only requested reviewers listed under People, and no team but the area's.
- A team's ping leaves out the owner, who sees every card, and anyone in
  `payload.exclude`; Mira puts the PR's author there. The card lists who was left out.
  The owner, named alone, is still pinged.
- A stored request keeps the people named (`named`) apart from the teams, so the check
  before it runs expands the teams afresh: someone who left a team since is not pinged.
- `npm run codeowners` sets a repo's code owners to the GitHub teams of its areas in the
  registry, instead of copying the owners its `*` rule names. A repo in no area keeps
  its owners. template-playground's then go to `maintainers-templates` and
  `maintainers-frontend`.
- Not chosen: refusing a nudge that names someone who can't be pinged; leaving review
  requests as they are.

**93. Nudges link the PRs they name** · RESOLVED (amends 92)

- Nudges in #agent-ops listed PRs as `#1603`, or as `github.com/…/pull/304, /325`.
  Discord links neither, so a maintainer had to find each PR before acting on it.
- When a `discord.ops` post goes out, the gateway turns every `owner/repo#N`, and any
  PR address written without `https://`, into a link labelled `repo#N`, without a
  preview. The approval card keeps the plain text.
- The gateway refuses a `discord.ops` request with a bare `#N`, since it can't tell the
  repo, and tells the agent to write `owner/repo#N`. Mira's nudges give one PR per line
  with what's blocking it.
- Not chosen: guessing the repo for a bare `#N`; asking agents to write full URLs, which
  Discord would preview, one card per PR.

**94. Felix's release notes read as release notes, and tags start with `v`** · RESOLVED (amends 88)

- Felix's drafts listed the changes by type and nothing more, and copied each repo's
  tag style, so a repo with unprefixed tags got unprefixed versions.
- The notes now open with a short summary of what the release is about and whether
  upgrading needs work, then `## Highlights`: the one to three changes users most want
  to know about, each with a paragraph and, where it helps, a short code sample. A
  breaking change gets a before and after sample. The lists by type, new contributors
  and the full changelog link follow as before.
- Code samples come from the code at the release's commit, which Felix reads in his
  sandbox; a sample he can't check against the code is left out.
- Tags and release names are always `v` and the version (`v1.2.3`). The gateway
  refuses a `github.release_draft` tag without the `v`.
- Not chosen: the gateway checking the notes' structure, which would refuse a small
  fix release with nothing to highlight.

**95. The playground is released like the other repos** · RESOLVED (amends 88)

- template-playground publishes no package: it is a website on AWS. Every push to
  `main` started a deploy that waited for a maintainer's approval, with no tag and no
  notes, so Felix's release run had nothing to read and skipped it.
- The playground's deploy now runs when a GitHub release is published, as the npm
  repos' publish does (a PR to that repo, for its maintainers). Felix proposes its
  releases as drafts with notes, and a maintainer publishes one to deploy it. A
  maintainer can deploy an earlier tag by hand to roll back.
- A repo's first release is `v1.0.0`, from the commit its deploy workflow last
  deployed. Felix skips a repo with no release whose workflow doesn't run on a
  published release.
- Not chosen: keeping a deploy on every push and having Felix ask maintainers to
  approve the newest one, which gives no tags or notes on GitHub; drafting releases
  as a changelog with deploys kept separate, which gives maintainers two steps that
  can drift apart.

**96. Websites are released with date versions** · RESOLVED (amends 95)

- template-playground is a hosted website: nothing depends on it by version, and
  semver's "breaking" has no clear meaning for it. Its releases are tagged with the
  date instead.
- A repo listed under `github.date_versioned` in `network.yaml` is tagged `v` and the
  UTC date Felix drafts the release (`v2026.12.17`), with `.2`, `.3` for further
  releases the same day. The release page shows when it was published.
- The gateway refuses a date-versioned repo's tag that isn't today's date (a day
  either side allowed), and a date tag on any other repo. The other repos stay on
  semver, with a first release of `v1.0.0`.
- Not chosen: semver for the playground, which keeps every repo the same but makes
  maintainers decide what a breaking change to a website is; a year, month and counter
  (`v2026.12.0`), which is valid semver but doesn't show the day; the date a maintainer
  publishes, which Felix can't know and would mean renaming the tag by hand.

**97. Felix announces published releases in Discord** · RESOLVED (amends 88)

- A release is only real once a maintainer publishes Felix's draft on GitHub, or
  deletes it. Announcing at draft time could announce a release that never ships, so
  the trigger is the publish.
- The gateway hears the `release` event from its GitHub App. For a published, stable
  release in a repo in scope, it queues a wake for Felix ten minutes later, once per
  tag. Before starting him it checks the release is still published and not a
  pre-release. The wake names only the repo and tag; Felix reads the notes himself.
- Felix writes a short post from the release's summary and highlights, with its link,
  and requests `discord.announce`. It stays medium risk: the owner approves every post
  before the bot sends it to the announcements channel.
- Releases a maintainer makes without Felix's draft are announced the same way.
  Pre-releases aren't announced.
- The wake runs as Felix's `announce` task (standard tier, low effort), capped at six a
  day with a 0.50 USD budget each.
- Not chosen: Otto, who can already announce but whose role is meetings; the gateway
  posting the release's summary itself, which would be a new `auto` kind posting in
  public with no approval; Juno, the long-term home for outward posts, who isn't active
  in phase 1; letting the repo's maintainers approve announcements, since the channel
  is public and releases are few.

**98. PRs blocked on GitHub go in Ada's check-in** · RESOLVED (amends 81)

- Decision 81 sent the owner a message for every PR that was ready except that GitHub
  blocked it. There is nothing for him to approve in one, and they arrived as Discord
  notifications through the day.
- The gateway now records each such PR, one entry per PR at its latest head, and Ada
  lists them under "Blocked on GitHub" in her every-other-day check-in, read from
  `get_status`. An entry goes when the merge is queued, the PR closes or merges, or it
  gets new commits.
- The merge is still refused, and once every check passes Mira proposes it (decision 62).
- Cost: up to two days before the owner hears of a blocked PR.
