from .connection import get_firestore_client
from datetime import datetime

class AgentModel:
    def __init__(self):
        self.db = get_firestore_client()

    def create_agent(self, agent_data):
        doc_ref = self.db.collection('agents').document()
        agent_data['agent_id'] = doc_ref.id
        agent_data['created_at'] = datetime.now()
        agent_data['updated_at'] = datetime.now()
        doc_ref.set(agent_data)
        return doc_ref.id

    def get_agents_by_user(self, user_id):
        docs = self.db.collection('agents').where('user_id', '==', user_id).stream()
        return [doc.to_dict() for doc in docs]

    def update_agent(self, agent_id, updates):
        updates['updated_at'] = datetime.now()
        self.db.collection('agents').document(agent_id).update(updates)

    def delete_agent(self, agent_id):
        self.db.collection('agents').document(agent_id).delete()

class InboxModel:
    def __init__(self):
        self.db = get_firestore_client()

    def save_email(self, email_data):
        doc_ref = self.db.collection('inbox').document()
        email_data['email_id'] = doc_ref.id
        email_data['saved_at'] = datetime.now()
        doc_ref.set(email_data)
        return doc_ref.id

    def get_emails_by_user(self, user_id):
        docs = self.db.collection('inbox').where('user_id', '==', user_id).stream()
        return [doc.to_dict() for doc in docs]
