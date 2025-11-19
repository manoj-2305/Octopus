import schedule
import time
import threading
from datetime import datetime
import pytz
import os
from dotenv import load_dotenv
from backend.agents import get_agent_class
from backend.services.email_sender import send_email
from backend.services.email_templates import EmailTemplate
from backend.database.models import AgentModel, InboxModel

load_dotenv()

SCHEDULER_INTERVAL = int(os.getenv('SCHEDULER_INTERVAL', 60))

class AgentScheduler:
    def __init__(self):
        self.active_agents = []  # List of active agent configs
        self.agent_jobs = {}  # Map agent_id to list of job objects for cancellation

    def add_agent(self, agent_config):
        agent_id = agent_config['agent_id']
        # Remove existing agent if present
        self.remove_agent(agent_id)
        # Add agent to active list
        self.active_agents.append(agent_config)
        # Parse schedules and add to schedule library
        jobs = []
        for sched in agent_config.get('schedules', []):
            timezone_str = sched.get('timezone', 'UTC')
            tz = pytz.timezone(timezone_str)
            
            if sched['type'] == 'cron':
                # Parse cron expression
                cron_parts = sched['value'].split()
                if len(cron_parts) == 5:
                    minute, hour, day, month, day_of_week = cron_parts
                    # Convert scheduled time to UTC for server scheduling
                    scheduled_time = datetime.strptime(f"{hour}:{minute}", "%H:%M").time()
                    # Create datetime in agent's timezone
                    agent_tz_dt = datetime.combine(datetime.now().date(), scheduled_time)
                    agent_tz_dt = tz.localize(agent_tz_dt)
                    # Convert to UTC
                    utc_dt = agent_tz_dt.astimezone(pytz.UTC)
                    utc_hour = utc_dt.hour
                    utc_minute = utc_dt.minute
                    
                    job = schedule.every().day.at(f"{utc_hour:02d}:{utc_minute:02d}").do(self.run_agent, agent_config['agent_id'])
                    jobs.append(job)
                # Add more cron parsing as needed
            elif sched['type'] == 'interval':
                interval_seconds = int(sched['value'])
                job = schedule.every(interval_seconds).seconds.do(self.run_agent, agent_config['agent_id'])
                jobs.append(job)
        self.agent_jobs[agent_id] = jobs

    def run_agent(self, agent_id):
        # Find agent config
        agent_config = next((a for a in self.active_agents if a['agent_id'] == agent_id), None)
        if not agent_config:
            return

        # Execute agent logic
        agent_class = get_agent_class(agent_config['type'])
        if not agent_class:
            return

        agent = agent_class(agent_config)
        result = agent.execute()

        # Generate email based on type
        subject = f"Octopus: {agent_config['display_name']} — {result['timestamp']}"
        if agent_config['type'] == 'news':
            html_body = EmailTemplate.render_news_email(agent_config['display_name'], result, agent_config)
        elif agent_config['type'] == 'job':
            html_body = EmailTemplate.render_job_email(agent_config['display_name'], result, agent_config)
        elif agent_config['type'] == 'weather':
            html_body = EmailTemplate.render_weather_email(agent_config['display_name'], result, agent_config)
        elif agent_config['type'] == 'finance':
            html_body = EmailTemplate.render_finance_email(agent_config['display_name'], result, agent_config)
        elif agent_config['type'] == 'social':
            html_body = EmailTemplate.render_social_email(agent_config['display_name'], result, agent_config)
        elif agent_config['type'] == 'health':
            html_body = EmailTemplate.render_health_email(agent_config['display_name'], result, agent_config)
        elif agent_config['type'] == 'digest':
            html_body = EmailTemplate.render_digest_email(agent_config['display_name'], result, agent_config)
        elif agent_config['type'] == 'reminder':
            html_body = EmailTemplate.render_reminder_email(agent_config['display_name'], result, agent_config)
        else:
            html_body = f"<p>Generated content for {agent_config['display_name']}</p>"
        plaintext_body = f"Generated content for {agent_config['display_name']}"

        send_email(agent_config['email'], subject, html_body, plaintext_body)

        # Save to inbox
        inbox_model = InboxModel()
        email_data = {
            'subject': subject,
            'html_body': html_body,
            'plaintext_body': plaintext_body,
            'agent_id': agent_id,
            'user_id': agent_config['user_id'],
            'sent_at': result['timestamp']
        }
        inbox_model.save_email(email_data)

    def start(self):
        # Start scheduler loop
        def scheduler_loop():
            while True:
                schedule.run_pending()
                time.sleep(SCHEDULER_INTERVAL)

        thread = threading.Thread(target=scheduler_loop)
        thread.daemon = True
        thread.start()

    def load_agents_from_db(self):
        agent_model = AgentModel()
        # Get all agents from all users (since scheduler is global)
        docs = agent_model.db.collection('agents').where('enabled', '==', True).stream()
        for doc in docs:
            agent_config = doc.to_dict()
            self.add_agent(agent_config)

    def remove_agent(self, agent_id):
        # Remove from active agents
        self.active_agents = [a for a in self.active_agents if a['agent_id'] != agent_id]
        # Cancel and remove jobs
        if agent_id in self.agent_jobs:
            for job in self.agent_jobs[agent_id]:
                schedule.cancel_job(job)
            del self.agent_jobs[agent_id]

scheduler = AgentScheduler()
