import requests
import os
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

class JobAgent:
    def __init__(self, config):
        self.config = config
        self.api_key = os.getenv('ADZUNA_API_KEY')
        self.app_id = os.getenv('ADZUNA_APP_ID')

    def execute(self):
        keywords = self.config['parameters']['keywords']
        locations = self.config['parameters']['locations']
        # Using Adzuna API for high accuracy
        url = f'https://api.adzuna.com/v1/api/jobs/us/search/1?app_id={self.app_id}&app_key={self.api_key}&what={keywords}&where={locations}&results_per_page=10'
        response = requests.get(url)
        if response.status_code != 200:
            raise Exception(f"Adzuna API error: {response.status_code}")
        data = response.json()
        jobs = data.get('results', [])
        # Ultra high accuracy: filter jobs with salary and company info
        filtered_jobs = [j for j in jobs if j.get('salary_min') and j.get('company')]
        job_list = [{
            'title': j['title'],
            'company': j['company']['display_name'],
            'location': j['location']['display_name'],
            'salary_min': j['salary_min'],
            'salary_max': j['salary_max'],
            'url': j['redirect_url'],
            'description': j['description'][:200] + '...' if len(j['description']) > 200 else j['description']
        } for j in filtered_jobs]
        return {
            'jobs': job_list,
            'timestamp': datetime.now().isoformat(),
            'total_jobs': len(job_list)
        }
