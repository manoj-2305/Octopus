🐙 OCTOPUS — AGENT BEHAVIOR (Refined Project Prompt)

This document is a mature, production-oriented prompt describing detailed agent behavior for Octopus. It incorporates all your constraints and preferences: HTML, CSS, vanilla JavaScript for frontend; Python for backend; SMTP for email; Firebase for auth/storage; all secrets read from an env file; no PHP; no folder structure.
Use this prompt as the authoritative spec for generating code or guiding development.

OVERVIEW — what an agent is

An agent is an independent, configurable automation worker that:

Belongs to a specific user (authenticated via Firebase)

Has a type (one of the eight agents)

Stores a configuration (parameters that determine what it does)

Has zero or more schedules/triggers

Can be activated / paused / edited / deleted by the user

Runs at scheduled times, generates content via AI or APIs, sends email via SMTP, and stores a copy in the internal inbox

Supports multiple instances per user (a user can have many agents of the same type)

This document explains lifecycle, configuration schema, execution flow, edge cases, security, and operational rules.

AGENT LIFECYCLE

Create / Configure

User opens the agent configuration UI.

UI auto-fills the user's email (editable).

User supplies agent-specific parameters (topics, keywords, cities, stocks, etc.), selects number/size options, and adds one or more schedule entries.

User clicks Activate (or Save Draft). System validates and stores the configuration (in DB and optionally in Firebase). All secrets/keys are in env.

Activation

Activation sets the agent status to active. The scheduler becomes aware of the agent and will evaluate triggers.

Scheduling & Triggering

The scheduler periodically checks active agents for due triggers (SCHEDULER_INTERVAL seconds).

When a trigger is matched for an agent, the scheduler dispatches an execution job for that agent.

Execution

The agent executes its logic: fetch data, call AI summarizer if needed, compose email content, and send email via SMTP.

The system saves a copy of the sent email and a structured execution log. The internal inbox receives the message.

Post-Execution

Update metrics: last_run_at, run_count, success/failure counters.

If configured, keep historical outputs for user review.

If failures happen repeatedly, optionally auto-pause the agent after configurable threshold and notify the user.

Edit / Pause / Delete

Editing updates the saved configuration; changes take effect immediately for future triggers.

Pausing marks status=paused; scheduler skips it.

Deleting removes configuration and optionally historical outputs (controlled by user setting).

AGENT CONFIGURATION (UNIFORM SCHEMA)

All agents follow a consistent JSON-based config pattern saved as config_json. Example schema (representative — extend per agent):

{
  "agent_id": "uuid",
  "user_id": "user_uuid",
  "type": "news",            // news, job, weather, finance, social, health, digest, reminder
  "email": "user@example.com",
  "display_name": "Morning Tech News",
  "enabled": true,
  "parameters": {
    "topics": ["AI", "Tech"],
    "num_items": 10,
    "sources": ["newsapi", "rss"],
    "location": null,
    "stocks": []
  },
  "schedules": [
    { "type": "cron", "value": "0 6 * * *", "timezone": "Asia/Kolkata" },
    { "type": "interval", "value": 10800 } // every 3 hours (seconds)
  ],
  "advanced": {
    "retry_on_failure": 3,
    "retry_backoff_seconds": 60,
    "rate_limit_per_hour": 60,
    "store_output": true,
    "email_subject_template": "Octopus: {{agent.display_name}} — {{date}}",
    "email_from_name": "Octopus"
  },
  "created_at": "ISO8601",
  "updated_at": "ISO8601"
}


Notes:

schedules supports cron-style entries and interval entries. Cron entries must include a timezone.

parameters is agent-specific (see per-agent details later).

advanced contains operational controls (retries, backoff, rate-limits, email templates, storage policy).

SCHEDULER RULES & PRINCIPLES

The scheduler polls active agents at SCHEDULER_INTERVAL (env) and evaluates schedule entries relative to the agent's timezone (or global TIMEZONE).

Triggers should be computed using robust datetime arithmetic (use timezone-aware libraries).

If multiple triggers for the same agent are due at the same check, execute once per trigger (or de-duplicate if configured).

Concurrency: execution jobs run isolated from scheduler loop, using worker pool / threadpool to avoid blocking checks.

Rate-limiting: per-agent and per-user quotas are enforced (advanced.rate_limit_per_hour) to prevent abuse.

Failure behavior: on transient failure (network, API), retry up to retry_on_failure with exponential backoff; on persistent failure beyond retries, mark last_error, increment failure_count; if failure_count > threshold, auto-pause and notify user.

SECURITY & PRIVACY

All credentials (SMTP credentials, Firebase keys, AI keys) must be in env variables (never hardcoded).

Agent configs should never store raw secret API keys. If an agent needs to access a third-party API, the server uses env-stored keys or a secure secrets service to perform calls.

Emails and stored outputs are PII and must be stored encrypted at rest (field-level encryption recommended).

Access control: users can only view/manipulate their own agents and inbox items — enforce via Firebase auth token validation on all API calls.

Rate-limit API endpoints to protect from abusive UI automation.

EMAIL SENDING BEHAVIOR

Compose MIME-compliant HTML + plaintext emails. Include agent metadata in headers (X-Octopus-Agent, X-Octopus-User).

Sender: SMTP_EMAIL with readable From name (configurable in agent advanced.email_from_name).

Subject: rendered from email_subject_template (templating engine like Jinja-style). Include a short agent-type prefix.

Body: Clean, well-structured HTML. Each email must include:

Agent name and brief config summary (topics/filters used)

Timestamp and timezone of generation

Bullet or numbered items for the content (news items, job listings, stock alerts)

A footer with actionable links: “View in Octopus inbox”, “Pause agent”, “Edit agent” (deep links to the web UI)

After successful send, save a canonical copy in the internal inbox with metadata: subject, plaintext body, html body, agent_id, user_id, sent_at, status.

Retry policy: for SMTP transient errors, attempt retry_on_failure times; for permanent errors (authentication failure), mark agent failed and notify user to check SMTP env or credentials.

INTERNAL INBOX BEHAVIOR

Each email stored contains both HTML and plaintext content plus metadata.

Inbox must be readable through UI and searchable by subject, agent, date, or keywords.

Clicking an email in the inbox shows the full HTML email and agent execution log (inputs used, API response ids, runtime, errors).

Retention policy: configurable globally (e.g., 90 days by default) and per-user setting. Older items may be archived or purged in compliance with retention config.

LOGGING & METRICS

For every execution, log:

agent_id, user_id, schedule_triggered, start_time, end_time, duration_ms

external API calls made (service, endpoint, status code, latency) — store limited request/response data (avoid logging entire API keys or large PII).

email send result: SMTP server response, message id, status

error stack traces (store securely, limit access)

Expose metrics (for monitoring dashboards):

total_agents_active, total_emails_sent_last_24h, average_execution_time, failed_executions_last_24h, per-agent run_count.

PER-AGENT DETAILED BEHAVIORS

Below are granular requirements for each of the 8 agents. Each entry covers inputs, data sources, processing, output, edge cases, and sample parameter sets.

1) AI NEWS AGENT

Purpose: fetch latest news for specified topics and email a concise AI-generated summary.

Inputs (UI):

email (auto-filled, editable)

topics: list of keywords or tags

num_items: integer (5–50)

sources: optional list (newsapi, rss, custom)

language: optional

include_links: boolean

Processing:

Query configured news APIs and RSS feeds for each topic (respect API rate limits).

Deduplicate items by URL or title.

Trim to num_items sorted by relevance/time.

Use AI summarizer to produce:

A short headline list (bullet points)

A 2–3 sentence summary per article OR a single consolidated summary (user-configurable)

Attach links and source labels.

Output:

HTML email: summary header, list of items with short summaries and links.

Save full item list and summarized content in inbox.

Edge cases:

No items found → send “No new results for your topics” with suggestions.

API limit reached → include partial results and indicate which source failed.

Duplicate topics → dedupe.

2) AI JOB AGENT

Purpose: monitor job sources for roles matching keywords & email new relevant opportunities.

Inputs:

email

role_keywords: ["python backend", "ml engineer"]

locations (optional)

experience_range (optional)

min_salary (optional)

sources (LinkedIn-like, jobs API, RSS)

dedupe_window_days

Processing:

Query job sources, filter by keywords/location/salary.

Rank by recency and relevancy.

Optionally run AI to short-format job descriptions and recommended application lines.

Output:

Email list of jobs with title, company, location, posted_date, short summary, apply link.

Save the full job listing JSON in inbox metadata.

Edge cases:

Broken apply links → mark as broken, attempt snapshot if allowed.

Duplicate postings → group or suppress based on dedupe_window.

3) AI WEATHER AGENT

Purpose: provide localized weather updates & alerts.

Inputs:

email

locations: list of cities or geo-coordinates

forecast_type: daily/hourly/alerts

threshold_alerts: e.g., temp < 5°C or rain probability > 60%

Processing:

Use reliable weather API.

Compute alerts from thresholds and highlight them at top of email.

Optionally summarize day/week using AI.

Output:

Email: priority alerts, short forecast bullets, advice line (umbrella / heat warning), links to detailed forecasts.

Inbox stores raw API response and computed alerts.

Edge cases:

API errors → fallback to cached data (if available) with "stale" notice.

Multiple user-specified locations → compress into sections.

4) AI FINANCE AGENT

Purpose: monitor assets (stocks/crypto) and send price alerts / market digest.

Inputs:

email

assets: [{"symbol":"AAPL","alert_up":5,"alert_down":-3}]

frequency: intraday/daily

history_range: days for summarization

Processing:

Query price endpoints; compute percent change vs last close or user baseline.

If thresholds crossed, prepare alert; else include digest summary.

Optionally run AI to summarize key events impacting holdings.

Output:

Email with per-asset status, percent change, key drivers (news headlines), suggestion lines.

Inbox stores timeseries snapshot.

Edge cases:

Market closed → mark as closed.

Symbols not found → flag to user to confirm symbol.

5) AI SOCIAL TRENDS AGENT

Purpose: track keywords/hashtags across public social sources, summarize trending signals.

Inputs:

email

keywords/hashtags

platforms: list (Twitter/X, Reddit, YouTube)

sentiment_threshold (optional)

Processing:

Pull trending posts, compute volume change and sentiment (via AI/text analysis).

Detect viral posts or sudden spikes.

Summarize top items and sentiment snapshot.

Output:

Email: trend highlights, top posts (short excerpt + link), sentiment trend.

Inbox stores sample posts and computed metrics.

Edge cases:

API access restrictions → sample smaller window and indicate limitations.

NSFW content → filter or redact based on policy.

6) AI HEALTH TIPS AGENT

Purpose: deliver curated, evidence-based health tips on chosen categories.

Inputs:

email

categories: ["sleep","exercise","nutrition"]

daily_focus: optional

audience: general / elderly / athlete

Processing:

Fetch trusted sources (WHO, NIH) + AI to synthesize simple tips.

Avoid medical advice wording — present as informational and include disclaimers.

Output:

Email: 3–5 practical tips, explanation, links to sources, disclaimer.

Inbox stores the content and source references.

Edge cases:

Medical queries requiring diagnosis → respond with referral to professional (avoid offering medical advice).

7) AI DAILY DIGEST AGENT

Purpose: aggregate multiple categories (news, finance, weather) into one daily digest.

Inputs:

email

sections: ["news","finance","weather"]

section_configs: nested parameters per section

layout_preference: short / medium / long

Processing:

Run each section’s pipeline (may reuse other agent logic).

Compose a single structured email using templating.

Output:

Email: table of contents, per-section summaries, time stamps.

Inbox stores per-section raw data for later drill-down.

Edge cases:

If any section fails, include partial digest and error summary.

8) AI REMINDER AGENT

Purpose: deliver reminders at scheduled times (simple task reminders, deadlines).

Inputs:

email

reminders: list of {title, message, due_datetime, repeat}

snooze_options: minute/hour/day

Processing:

On due, send reminder email with action links (mark done, snooze).

Track completion state in DB.

Output:

Reminder email with CTA links that call secure endpoints to update reminder status.

Inbox stores reminder history and status transitions.

Edge cases:

Missed reminders due to downtime → queue and send once recovered, with a “delivered late” notice.

UI INTERACTIONS (concise, no fluff)

Agent create/edit UI returns client-side validation: required params, email format, triggers must be valid.

Add/Remove schedule UI supports cron builder and human-friendly presets (daily 6:00 AM, hourly, weekdays).

Activating an agent calls a secure backend endpoint that stores the config and returns status.

Agent list shows quick stats (next run, last run, success/fail counts).

Inbox item links open the HTML email in a safe viewer with sanitization to prevent script execution.

FAILURE MODES & RECOVERY

SMTP auth failure: stop sending, mark agent as error_smtp_auth, notify user and admins. Do not retry until credentials changed.

API quota exceeded: mark partial result, flag in the log, optionally fall back to cached content where applicable. Notify user if persistent.

Scheduler downtime: on restart, scheduler reconciles missed runs: for one-off triggers that were missed, either execute immediately (if within a configurable window) or mark as missed and log. For periodic triggers, compute next occurrences and continue.

NOTIFICATIONS TO USER

Informational email on agent activation, first successful run, and if an agent auto-pauses due to repeated failures.

Security email if suspicious activity detected (e.g., many agents created in short time, or unusual login).

Email templates must be concise and clear.

SAMPLE API-ENDPOINTS (semantic spec; implementers map to Python routes)

POST /api/agents — create new agent (payload = config JSON)

GET /api/agents?user_id=... — list user agents with statuses

GET /api/agents/{agent_id} — fetch agent config + metrics

PATCH /api/agents/{agent_id} — edit agent config

POST /api/agents/{agent_id}/activate — activate agent