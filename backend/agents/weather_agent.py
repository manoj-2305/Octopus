import requests
import os
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

class WeatherAgent:
    def __init__(self, config):
        self.config = config
        self.api_key = os.getenv('OPENWEATHER_API_KEY')

    def execute(self):
        locations = self.config['parameters']['locations']
        weather_data = []
        for loc in locations:
            url = f'http://api.openweathermap.org/data/2.5/weather?q={loc}&appid={self.api_key}&units=metric'
            response = requests.get(url)
            if response.status_code != 200:
                raise Exception(f"OpenWeather API error for {loc}: {response.status_code}")
            data = response.json()
            weather = {
                'location': loc,
                'temp': round(data['main']['temp'], 1),
                'feels_like': round(data['main']['feels_like'], 1),
                'description': data['weather'][0]['description'].capitalize(),
                'humidity': data['main']['humidity'],
                'wind_speed': data['wind']['speed'],
                'icon': f"http://openweathermap.org/img/wn/{data['weather'][0]['icon']}@2x.png"
            }
            weather_data.append(weather)
        return {
            'weather': weather_data,
            'timestamp': datetime.now().isoformat()
        }
