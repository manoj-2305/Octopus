import requests
import os
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

class FinanceAgent:
    def __init__(self, config):
        self.config = config
        self.api_key = os.getenv('ALPHA_VANTAGE_API_KEY')

    def execute(self):
        assets = self.config['parameters']['assets']
        stock_data = []
        for asset in assets:
            symbol = asset['symbol']
            url = f'https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol={symbol}&apikey={self.api_key}'
            response = requests.get(url)
            if response.status_code != 200:
                raise Exception(f"Alpha Vantage API error for {symbol}: {response.status_code}")
            data = response.json()
            quote = data.get('Global Quote', {})
            if not quote:
                continue  # Skip invalid symbols
            stock = {
                'symbol': symbol,
                'price': float(quote.get('05. price', 0)),
                'change': float(quote.get('09. change', 0)),
                'change_percent': quote.get('10. change percent', '0%'),
                'volume': int(quote.get('06. volume', 0)),
                'latest_trading_day': quote.get('07. latest trading day', '')
            }
            stock_data.append(stock)
        return {
            'stocks': stock_data,
            'timestamp': datetime.now().isoformat()
        }
