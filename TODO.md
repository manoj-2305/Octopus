# TODO: Fix Scheduler to Load and Manage Agents Dynamically

## Current Issue
Agents stored in the database are not running at scheduled times because the scheduler doesn't load existing enabled agents on startup and doesn't dynamically manage agents on CRUD operations.

## Steps to Implement

### 1. Update AgentScheduler Class in scheduler.py
- [ ] Add `load_agents_from_db()` method to load all enabled agents from the database and add them to the scheduler.
- [ ] Add `remove_agent(agent_id)` method to remove an agent from the active list and cancel its schedules.

### 2. Update app.py
- [ ] Import AgentModel in app.py.
- [ ] Call `scheduler.load_agents_from_db()` before `scheduler.start()` in the `if __name__ == '__main__':` block.

### 3. Update routes.py
- [ ] Import scheduler in routes.py.
- [ ] In `create_agent()`, after creating the agent, if `data.get('enabled', True)`, call `scheduler.add_agent(data)`.
- [ ] In `update_agent()`, after updating, check if 'enabled' in updates:
  - If enabled and agent was disabled, add to scheduler.
  - If disabled and agent was enabled, remove from scheduler.
- [ ] In `delete_agent()`, call `scheduler.remove_agent(agent_id)` before deleting.
- [ ] In `activate_agent()`, call `scheduler.add_agent(agent_data)` after updating to enabled.

### 4. Testing
- [ ] Run the Flask app and verify that existing enabled agents are loaded into the scheduler on startup.
- [ ] Create a new agent and check if it's added to the scheduler.
- [ ] Update an agent's enabled status and verify scheduler updates.
- [ ] Delete an agent and check if it's removed from the scheduler.
- [ ] Test that agents execute at their scheduled times (may require waiting or manual trigger).

## Dependencies
- Firestore client for loading agents.
- Threading for scheduler (already in place).

## Notes
- Ensure timezone handling in schedules is correct.
- Handle cases where agent data might be incomplete.
