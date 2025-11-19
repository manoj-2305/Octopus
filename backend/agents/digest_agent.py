from .news_agent import NewsAgent
from .finance_agent import FinanceAgent
from .weather_agent import WeatherAgent
from datetime import datetime

class DigestAgent:
    def __init__(self, config):
        self.config = config

    def execute(self):
        sections = self.config['parameters']['sections']
        digest = {}
        for section in sections:
            if section == 'news':
                agent = NewsAgent(self.config)
            elif section == 'finance':
                agent = FinanceAgent(self.config)
            elif section == 'weather':
                agent = WeatherAgent(self.config)
            else:
                continue
            digest[section] = agent.execute()
        return {
            'digest': digest,
            'timestamp': datetime.now().isoformat()
        }
