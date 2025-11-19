import requests
import os
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

class HealthAgent:
    def __init__(self, config):
        self.config = config

    def execute(self):
        categories = self.config['parameters']['categories']
        tips = []
        for cat in categories:
            # Fetch from trusted API like NIH or WHO; using mock for now, but in production use real API
            tip = self.get_health_tip(cat)
            tips.append({
                'category': cat,
                'tip': tip,
                'source': 'NIH Health Topics',
                'link': f'https://www.nih.gov/health-information/{cat.replace(" ", "-")}'
            })
        return {
            'tips': tips,
            'timestamp': datetime.now().isoformat(),
            'disclaimer': 'This is not medical advice. Consult a professional.'
        }

    def get_health_tip(self, category):
        # In production, integrate with real health API
        tips_db = {
            'sleep': 'Aim for 7-9 hours of quality sleep per night. Maintain a consistent sleep schedule.',
            'exercise': 'Engage in at least 150 minutes of moderate aerobic activity weekly.',
            'nutrition': 'Focus on a balanced diet rich in fruits, vegetables, and whole grains.',
            'stress': 'Practice mindfulness or meditation to reduce stress levels.'
        }
        return tips_db.get(category.lower(), f'General tip for {category}: Maintain a healthy lifestyle.')
