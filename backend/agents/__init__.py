from .news_agent import NewsAgent
from .job_agent import JobAgent
from .weather_agent import WeatherAgent
from .finance_agent import FinanceAgent
from .social_agent import SocialAgent
from .health_agent import HealthAgent
from .digest_agent import DigestAgent
from .reminder_agent import ReminderAgent

__all__ = [
    'NewsAgent',
    'JobAgent',
    'WeatherAgent',
    'FinanceAgent',
    'SocialAgent',
    'HealthAgent',
    'DigestAgent',
    'ReminderAgent'
]

def get_agent_class(agent_type):
    mapping = {
        'news': NewsAgent,
        'job': JobAgent,
        'weather': WeatherAgent,
        'finance': FinanceAgent,
        'social': SocialAgent,
        'health': HealthAgent,
        'digest': DigestAgent,
        'reminder': ReminderAgent
    }
    return mapping.get(agent_type)
