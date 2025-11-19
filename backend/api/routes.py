from flask import Blueprint, request, jsonify
from backend.auth.auth import verify_token
from backend.database.models import AgentModel, InboxModel
from backend.services.scheduler import scheduler
from backend.agents import *
import uuid

api_bp = Blueprint('api', __name__)

@api_bp.before_request
def authenticate():
    token = request.headers.get('Authorization')
    if not token:
        return jsonify({'error': 'No token provided'}), 401
    decoded = verify_token(token.replace('Bearer ', ''))
    if not decoded:
        return jsonify({'error': 'Invalid token'}), 401
    request.user_id = decoded['uid']

@api_bp.route('/agents', methods=['POST'])
def create_agent():
    data = request.json
    data['user_id'] = request.user_id
    agent_model = AgentModel()
    agent_id = agent_model.create_agent(data)
    # Add to scheduler if enabled
    if data.get('enabled', True):
        scheduler.add_agent(data)
    return jsonify({'agent_id': agent_id}), 201

@api_bp.route('/agents', methods=['GET'])
def list_agents():
    agent_model = AgentModel()
    agents = agent_model.get_agents_by_user(request.user_id)
    return jsonify(agents)

@api_bp.route('/agents/<agent_id>', methods=['GET'])
def get_agent(agent_id):
    agent_model = AgentModel()
    agents = agent_model.get_agents_by_user(request.user_id)
    agent = next((a for a in agents if a['agent_id'] == agent_id), None)
    if not agent:
        return jsonify({'error': 'Agent not found'}), 404
    return jsonify(agent)

@api_bp.route('/agents/<agent_id>', methods=['PATCH'])
def update_agent(agent_id):
    updates = request.json
    agent_model = AgentModel()
    # Get current agent state before update
    agents = agent_model.get_agents_by_user(request.user_id)
    current_agent = next((a for a in agents if a['agent_id'] == agent_id), None)
    if not current_agent:
        return jsonify({'error': 'Agent not found'}), 404

    agent_model.update_agent(agent_id, updates)

    # Update scheduler based on enabled status change
    new_enabled = updates.get('enabled', current_agent.get('enabled', True))
    if 'enabled' in updates:
        if new_enabled:
            # Get updated agent data
            agents = agent_model.get_agents_by_user(request.user_id)
            updated_agent = next((a for a in agents if a['agent_id'] == agent_id), None)
            if updated_agent:
                scheduler.add_agent(updated_agent)
        else:
            scheduler.remove_agent(agent_id)

    return jsonify({'message': 'Agent updated'})

@api_bp.route('/agents/<agent_id>', methods=['DELETE'])
def delete_agent(agent_id):
    agent_model = AgentModel()
    agent_model.delete_agent(agent_id)
    # Remove from scheduler
    scheduler.remove_agent(agent_id)
    return jsonify({'message': 'Agent deleted'})

@api_bp.route('/agents/<agent_id>/activate', methods=['POST'])
def activate_agent(agent_id):
    agent_model = AgentModel()
    agent_model.update_agent(agent_id, {'enabled': True})
    # Get updated agent data and add to scheduler
    agents = agent_model.get_agents_by_user(request.user_id)
    agent = next((a for a in agents if a['agent_id'] == agent_id), None)
    if agent:
        scheduler.add_agent(agent)
    return jsonify({'message': 'Agent activated'})

@api_bp.route('/inbox', methods=['GET'])
def get_inbox():
    inbox_model = InboxModel()
    emails = inbox_model.get_emails_by_user(request.user_id)
    # Sort emails by sent_at descending
    emails.sort(key=lambda x: x.get('sent_at'), reverse=True)
    return jsonify(emails)
