import requests
import os
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

class SocialAgent:
    def __init__(self, config):
        self.config = config
        self.bearer_token = os.getenv('TWITTER_BEARER_TOKEN')

    def execute(self):
        keywords = self.config['parameters']['keywords']
        trends = []
        for kw in keywords:
            # Using Twitter API v2 for trends
            url = f"https://api.twitter.com/2/tweets/search/recent?query={kw}&max_results=10&tweet.fields=public_metrics,created_at"
            headers = {"Authorization": f"Bearer {self.bearer_token}"}
            response = requests.get(url, headers=headers)
            if response.status_code != 200:
                raise Exception(f"Twitter API error for {kw}: {response.status_code}")
            data = response.json()
            tweets = data.get('data', [])
            volume = sum(t['public_metrics']['retweet_count'] + t['public_metrics']['like_count'] for t in tweets)
            sentiment = self.analyze_sentiment(tweets)  # Placeholder for sentiment analysis
            trends.append({
                'keyword': kw,
                'volume': volume,
                'sentiment': sentiment,
                'top_tweets': [{'text': t['text'][:100] + '...', 'created_at': t['created_at']} for t in tweets[:3]]
            })
        return {
            'trends': trends,
            'timestamp': datetime.now().isoformat()
        }

    def analyze_sentiment(self, tweets):
        # Simple sentiment analysis; for ultra high accuracy, integrate NLP model
        positive_words = ['good', 'great', 'awesome', 'love']
        negative_words = ['bad', 'terrible', 'hate', 'worst']
        pos_count = sum(1 for t in tweets for w in positive_words if w in t['text'].lower())
        neg_count = sum(1 for t in tweets for w in negative_words if w in t['text'].lower())
        if pos_count > neg_count:
            return 'positive'
        elif neg_count > pos_count:
            return 'negative'
        else:
            return 'neutral'
