import requests
import os
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

class NewsAgent:
    def __init__(self, config):
        self.config = config
        self.api_key = os.getenv('NEWS_API_KEY')

    def execute(self):
        topics = ','.join(self.config['parameters']['topics'])
        num_items = self.config['parameters']['num_items']
        url = f'https://newsapi.org/v2/everything?q={topics}&apiKey={self.api_key}&pageSize={num_items}&sortBy=relevancy'
        response = requests.get(url)
        if response.status_code != 200:
            raise Exception(f"NewsAPI error: {response.status_code}")
        data = response.json()
        articles = data.get('articles', [])
        # Filter out articles without descriptions
        filtered_articles = [a for a in articles if a.get('description')]
        summary = [{
            'title': a['title'],
            'description': a['description'],
            'url': a['url'],
            'source': a['source']['name'],
            'image': a.get('urlToImage', ''),
            'publishedAt': a['publishedAt']
        } for a in filtered_articles[:num_items]]
        return {
            'summary': summary,
            'timestamp': datetime.now().isoformat(),
            'total_articles': len(summary)
        }
