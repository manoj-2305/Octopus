# 🐙 Octopus - Multi-Agent AI Automation System

Octopus is an AI-powered automation system providing 8 independent and customizable AI agents (“tools”), each capable of executing scheduled tasks, generating content, and delivering information to users through email and an internal inbox system.

Users can activate multiple agents simultaneously, configure unique triggers, and receive information automatically without manual interaction.

The system is designed for productivity, daily assistance, professional workflow automation, and personalized information delivery.

## Features

### Core Functionality
- **User Authentication**: Secure login and registration using Firebase Authentication. Passwords are never stored in plain text.
- **Dashboard**: Overview of active agents, total emails sent, recent triggers, recent email logs, and quick-launch cards for each of the 8 tools. Clean, professional UI with dark + blue theme.
- **Agent Management**: Create, configure, activate, deactivate, edit, and delete agents. Support for multiple instances of the same agent type.
- **Agent Configuration Interface**: Auto-filled user email (editable), custom inputs per agent, multiple schedules (daily, weekly, intervals), status controls (activate/deactivate/edit/delete), and save configuration stored securely in database.
- **Scheduling System**: Backend Python scheduler evaluates active agents, detects due triggers, runs agent logic, generates content, delivers via email and inbox. Supports IST and other timezones.
- **Email Delivery**: SMTP-based sending with support for Gmail, Outlook, custom SMTP. Internal copy stored in inbox. Emails include agent metadata and actionable links.
- **Internal Inbox System**: View emails from agents with subject, agent name, timestamp, full content. Searchable and updatable on agent triggers.
- **Active Agents Page**: List all active agents with type, configuration summary, all triggers, status, and edit/pause/delete options.
- **UI/UX**: Professional, responsive design with smooth transitions, mature fonts, minimalistic enterprise feel.
- **Logging & Error Handling**: Logs agent executions, email sends, user actions, failures. Accessible from backend. Includes retry on failures and auto-pause on persistent errors.
- **Security**: All sensitive data in environment variables. No hardcoded secrets. Access control via Firebase auth.

### AI Agents
Each agent allows multiple instances, multiple schedules, delivers to email + inbox, and logs operations.

1. **AI News Agent**: Fetches latest news for specified topics, summarizes using AI, emails concise summaries with links.
2. **AI Job Agent**: Monitors job sources for roles matching keywords/locations, emails new relevant opportunities with details.
3. **AI Weather Agent**: Provides localized weather updates & alerts for cities, with forecasts and thresholds.
4. **AI Finance Agent**: Tracks assets (stocks/crypto), sends price alerts and market digests based on movements.
5. **AI Social Trends Agent**: Monitors keywords/hashtags across platforms, summarizes trending signals and sentiment.
6. **AI Health Tips Agent**: Delivers curated, evidence-based health tips on chosen categories with disclaimers.
7. **AI Daily Digest Agent**: Aggregates multiple categories (news, finance, weather) into one structured daily email.
8. **AI Reminder Agent**: Sends custom reminders at scheduled times with snooze options and completion tracking.

## Workflow

1. **User Registration/Login**: Users register with email and password, authenticated via Firebase.
2. **Dashboard Access**: Post-login, users see an overview dashboard.
3. **Agent Selection**: Users choose from 8 agent types and configure them.
4. **Configuration**: Set custom inputs (e.g., topics for news), email (auto-filled from login), and schedules (daily, weekly, intervals).
5. **Activation**: Agents are activated and added to the scheduler.
6. **Execution**: Scheduler runs agents at specified times, generates content, sends emails, and saves to inbox.
7. **Monitoring**: Users view agent status, edit configurations, and check inbox for delivered content.

## Folder Structure

```
c:/octopus/
├── backend/
│   ├── __init__.py
│   ├── app.py                 # Main Flask application
│   ├── agents/
│   │   ├── __init__.py
│   │   ├── news_agent.py      # News agent implementation
│   │   ├── job_agent.py       # Job agent implementation
│   │   ├── weather_agent.py   # Weather agent implementation
│   │   ├── finance_agent.py   # Finance agent implementation
│   │   ├── social_agent.py    # Social trends agent implementation
│   │   ├── health_agent.py    # Health tips agent implementation
│   │   ├── digest_agent.py    # Daily digest agent implementation
│   │   └── reminder_agent.py  # Reminder agent implementation
│   ├── api/
│   │   └── routes.py          # API endpoints for agents and inbox
│   ├── auth/
│   │   └── auth.py            # Firebase authentication
│   ├── database/
│   │   ├── __init__.py
│   │   ├── connection.py      # Firestore connection
│   │   └── models.py          # Agent and Inbox models
│   └── services/
│       ├── email_sender.py    # SMTP email sending
│       ├── email_templates.py # HTML email templates
│       └── scheduler.py       # Background scheduler
├── frontend/
│   ├── css/
│   │   ├── dashboard.css      # Dashboard styles
│   │   └── style.css          # General styles
│   ├── js/
│   │   ├── agent.js           # Agent configuration logic
│   │   └── app.js             # Main app logic
│   └── pages/
│       ├── index.html         # Login page
│       ├── dashboard.html     # Dashboard page
│       └── sections/
│           ├── active-agents.html  # Active agents page
│           ├── agent-config.html   # Agent configuration interface
│           ├── agents.html         # Agents list
│           └── inbox.html          # Inbox page
├── docs/
│   ├── agent.md               # Agent documentation
│   └── prompt.md              # Project prompt/specification
├── requirements.txt           # Python dependencies
└── TODO.md                    # Project TODO list
```

## Installation

### Prerequisites
- Python 3.8+
- Node.js (if needed for frontend development)
- Firebase project with Firestore and Authentication enabled
- SMTP server credentials (Gmail, Outlook, etc.)

### Backend Setup
1. Clone the repository:
   ```
   git clone <repository-url>
   cd octopus
   ```

2. Install Python dependencies:
   ```
   pip install -r requirements.txt
   ```

3. Set up environment variables:
   Create a `.env` file in the root directory with the following variables:
   ```
   # Firebase Configuration
   FIREBASE_API_KEY=your_api_key
   FIREBASE_AUTH_DOMAIN=your_auth_domain
   FIREBASE_DATABASE_URL=your_database_url
   FIREBASE_PROJECT_ID=your_project_id
   FIREBASE_STORAGE_BUCKET=your_storage_bucket
   FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   FIREBASE_APP_ID=your_app_id
   FIREBASE_MEASUREMENT_ID=your_measurement_id

   # Firebase Service Account (for backend)
   FIREBASE_TYPE=service_account
   FIREBASE_PROJECT_ID=your_project_id
   FIREBASE_PRIVATE_KEY_ID=your_private_key_id
   FIREBASE_PRIVATE_KEY=your_private_key
   FIREBASE_CLIENT_EMAIL=your_client_email
   FIREBASE_CLIENT_ID=your_client_id
   FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
   FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
   FIREBASE_AUTH_PROVIDER_X509_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
   FIREBASE_CLIENT_X509_CERT_URL=your_client_x509_cert_url

   # SMTP Configuration
   SMTP_EMAIL=your_email@example.com
   SMTP_APP_PASSWORD=your_app_password
   SMTP_SERVER=smtp.gmail.com
   SMTP_PORT=587

   # API Keys
   NEWS_API_KEY=your_news_api_key
   OPENAI_API_KEY=your_openai_api_key  # For AI summarization

   # Other
   SCHEDULER_TIMEZONE=5.5  # IST offset
   ```

4. Run the application:
   ```
   python backend/app.py
   ```

The application will start on `http://localhost:5000`.

## Configuration

### Environment Variables
All sensitive data is stored in environment variables to ensure security. Never hardcode credentials in the code.

### Firebase Setup
1. Create a Firebase project.
2. Enable Authentication and Firestore.
3. Generate a service account key for backend access.
4. Configure the frontend Firebase config in `backend/app.py`.

### SMTP Setup
- For Gmail: Use app passwords.
- For Outlook: Use SMTP credentials.
- Ensure SMTP server allows less secure apps or use OAuth if supported.

## Usage

### User Flow
1. **Register/Login**: Access the web app at `http://localhost:5000`.
2. **Dashboard**: View agent statistics and recent activity.
3. **Create Agent**: Select an agent type, configure inputs and schedules.
4. **Activate**: Enable the agent to start automated execution.
5. **Monitor**: Check inbox for delivered content and agent status.

### Agent Configuration
Each agent requires:
- **Email**: Auto-filled from user login.
- **Custom Inputs**: Specific to agent type (e.g., topics for news).
- **Schedules**: Multiple triggers (daily at 6 AM, every 2 hours, etc.).

### Manual Execution
For testing, use the API endpoint `/api/agents/<agent_id>/execute` with a POST request.

## API Documentation

### Authentication
All API endpoints require a Bearer token in the Authorization header.

### Endpoints

#### Agents
- `POST /api/agents` - Create a new agent
- `GET /api/agents` - List all agents for the user
- `GET /api/agents/<agent_id>` - Get agent details
- `PATCH /api/agents/<agent_id>` - Update agent
- `DELETE /api/agents/<agent_id>` - Delete agent
- `POST /api/agents/<agent_id>/activate` - Activate agent
- `POST /api/agents/<agent_id>/execute` - Manual execution (for testing)

#### Inbox
- `GET /api/inbox` - Get user's inbox emails

#### Authentication
- `POST /api/auth/verify` - Verify token
- `GET /api/config/firebase` - Get Firebase config for frontend

## Agent Configuration Schema

All agents follow a uniform JSON-based config:

```json
{
  "agent_id": "uuid",
  "user_id": "user_uuid",
  "type": "news",
  "email": "user@example.com",
  "display_name": "Morning Tech News",
  "enabled": true,
  "parameters": {
    // Agent-specific
  },
  "schedules": [
    { "type": "cron", "value": "0 6 * * *", "timezone": "Asia/Kolkata" },
    { "type": "interval", "value": 10800 }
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
```

## Scheduler Rules

- Polls active agents at SCHEDULER_INTERVAL (60 seconds).
- Supports cron-style and interval schedules.
- Timezone-aware with default IST.
- Concurrency via worker pool.
- Rate-limiting per-agent and per-user.
- Retry on transient failures with backoff; auto-pause on persistent errors.

## Agents Details

### 1. AI News Agent
- **Purpose**: Fetch latest news for topics, summarize using AI, email concise summaries.
- **Inputs**: Topics (keywords/tags), num_items (5-50), sources (newsapi, rss), language, include_links.
- **Processing**: Query APIs/RSS, dedupe, trim, AI summarize (headline list + per-article summary or consolidated).
- **Output**: HTML email with summaries, links, source labels.
- **Edge Cases**: No items → “No new results”; API limit → partial results.

### 2. AI Job Agent
- **Purpose**: Monitor job sources for matching roles, email new opportunities.
- **Inputs**: Keywords, locations, experience_range, salary_min, sources, dedupe_window_days.
- **Processing**: Query sources, filter, rank by recency/relevancy, optional AI format descriptions.
- **Output**: Email with job list (title, company, location, salary, summary, link).
- **Edge Cases**: Duplicate postings → dedupe; broken links → flag.

### 3. AI Weather Agent
- **Purpose**: Provide localized weather updates & alerts.
- **Inputs**: Locations (cities/coords), forecast_type (daily/hourly/alerts), threshold_alerts (temp/rain).
- **Processing**: Fetch from API, compute alerts, optional AI summarize.
- **Output**: Email with alerts, forecasts, advice, links.
- **Edge Cases**: API errors → cached data; multiple locations → sections.

### 4. AI Finance Agent
- **Purpose**: Track assets, send price alerts & digests.
- **Inputs**: Assets (symbol, alert_up, alert_down), frequency (intraday/daily), history_range.
- **Processing**: Query prices, compute changes, alerts if thresholds crossed, optional AI summarize events.
- **Output**: Email with per-asset status, changes, drivers, suggestions.
- **Edge Cases**: Market closed → mark; symbols invalid → flag.

### 5. AI Social Trends Agent
- **Purpose**: Track keywords/hashtags, summarize trending signals.
- **Inputs**: Keywords/hashtags, platforms (Twitter/Reddit/YouTube), sentiment_threshold.
- **Processing**: Pull posts, compute volume/sentiment, detect spikes, summarize.
- **Output**: Email with highlights, top posts (excerpt+link), sentiment trend.
- **Edge Cases**: API restrictions → sample smaller; NSFW → filter/redact.

### 6. AI Health Tips Agent
- **Purpose**: Deliver curated health tips on categories.
- **Inputs**: Categories (sleep/exercise/nutrition), daily_focus, audience (general/elderly/athlete).
- **Processing**: Fetch trusted sources, AI synthesize tips, include disclaimers.
- **Output**: Email with 3-5 tips, explanations, links, disclaimer.
- **Edge Cases**: Medical queries → refer to professional.

### 7. AI Daily Digest Agent
- **Purpose**: Aggregate categories into daily digest.
- **Inputs**: Sections (news/finance/weather), section_configs, layout_preference (short/medium/long).
- **Processing**: Run each section pipeline, compose structured email.
- **Output**: Email with TOC, per-section summaries, timestamps.
- **Edge Cases**: Section fails → partial digest + error summary.

### 8. AI Reminder Agent
- **Purpose**: Send custom reminders at times.
- **Inputs**: Reminders (title, message, due_datetime, repeat), snooze_options.
- **Processing**: On due, send reminder with CTA links, track completion.
- **Output**: Reminder email with links to mark done/snooze.
- **Edge Cases**: Missed reminders → send late notice.

## Scheduler

The scheduler runs in a background thread, checking for due agents every 60 seconds. It supports:
- Daily schedules (e.g., 6:00 AM)
- Weekly schedules (e.g., Monday 8:30 PM)
- Interval schedules (e.g., every 3 hours, every 15 minutes)

Timezone support with default IST (UTC+5.5).

## Logging

Logs are output to console and include:
- Agent execution events
- Email sending confirmations
- Errors and failures

For production, configure file logging in `backend/app.py`.

## Security

- Passwords are not stored; Firebase handles authentication.
- All sensitive data via environment variables.
- API endpoints require valid JWT tokens.
- Input validation on agent configurations.

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Make changes and test.
4. Submit a pull request.

## License

This project is licensed under the MIT License.

## TODO

See `TODO.md` for planned features and improvements, including AI integration, advanced scheduling, and mobile support.
