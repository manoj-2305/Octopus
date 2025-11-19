from datetime import datetime

class ReminderAgent:
    def __init__(self, config):
        self.config = config

    def execute(self):
        reminders = self.config['parameters']['reminders']
        current_time = datetime.now()
        due_reminders = [r for r in reminders if datetime.fromisoformat(r['due_datetime']) <= current_time]
        sent = []
        for r in due_reminders:
            sent.append({
                'title': r['title'],
                'message': r['message'],
                'due_datetime': r['due_datetime']
            })
        return {
            'reminders': sent,
            'timestamp': datetime.now().isoformat()
        }
