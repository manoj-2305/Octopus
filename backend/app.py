import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import logging
from flask import Flask, request, jsonify, send_from_directory
from backend.auth.auth import verify_token
from backend.database.models import AgentModel, InboxModel
from backend.agents import get_agent_class
from backend.services.email_sender import send_email
from backend.services.email_templates import EmailTemplate
from backend.services.scheduler import scheduler
from backend.api.routes import api_bp
from dotenv import load_dotenv

load_dotenv()

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)

app.register_blueprint(api_bp, url_prefix='/api')

@app.route('/')
def home():
    return send_from_directory('../frontend/pages', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    if path.endswith('.html'):
        return send_from_directory('../frontend/pages', path)
    else:
        return send_from_directory('../frontend', path)

@app.route('/api/config/firebase')
def get_firebase_config():
    config = {
        "apiKey": os.getenv("FIREBASE_API_KEY"),
        "authDomain": os.getenv("FIREBASE_AUTH_DOMAIN"),
        "databaseURL": os.getenv("FIREBASE_DATABASE_URL"),
        "projectId": os.getenv("FIREBASE_PROJECT_ID"),
        "storageBucket": os.getenv("FIREBASE_STORAGE_BUCKET"),
        "messagingSenderId": os.getenv("FIREBASE_MESSAGING_SENDER_ID"),
        "appId": os.getenv("FIREBASE_APP_ID"),
        "measurementId": os.getenv("FIREBASE_MEASUREMENT_ID")
    }
    return jsonify(config)

@app.route('/api/auth/verify', methods=['POST'])
def verify_token_endpoint():
    token = request.json.get('token')
    decoded = verify_token(token)
    if not decoded:
        return jsonify({'error': 'Invalid token'}), 401
    return jsonify({'user_id': decoded['uid'], 'email': decoded['email']})

@app.route('/api/agents/<agent_id>/execute', methods=['POST'])
def execute_agent(agent_id):
    # Manual execution for testing
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        return jsonify({'error': 'No token'}), 401
    decoded = verify_token(auth_header.replace('Bearer ', ''))
    if not decoded:
        return jsonify({'error': 'Invalid token'}), 401
    user_id = decoded['uid']

    agent_model = AgentModel()
    agents_list = agent_model.get_agents_by_user(user_id)
    agent_config = next((a for a in agents_list if a['agent_id'] == agent_id), None)
    if not agent_config:
        return jsonify({'error': 'Agent not found'}), 404

    agent_class = get_agent_class(agent_config['type'])
    if not agent_class:
        return jsonify({'error': 'Invalid agent type'}), 400

    agent = agent_class(agent_config)
    result = agent.execute()

    # Log the request
    logger.info(f"Request received: {request.method} {request.path}")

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
        'user_id': user_id,
        'sent_at': result['timestamp']
    }
    inbox_model.save_email(email_data)

    return jsonify({'message': 'Executed', 'result': result})

@app.route('/api/inbox', methods=['GET'])
def get_inbox():
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        return jsonify({'error': 'No token'}), 401
    decoded = verify_token(auth_header.replace('Bearer ', ''))
    if not decoded:
        return jsonify({'error': 'Invalid token'}), 401
    user_id = decoded['uid']

    inbox_model = InboxModel()
    emails = inbox_model.get_emails_by_user(user_id)
    return jsonify(emails)

if __name__ == '__main__':
    scheduler.load_agents_from_db()
    scheduler.start()
    app.run(debug=True)
