// Agent Configuration JavaScript
window.initializeAgentConfig = function() {
    // Only run if we're on the agent-config section
    if (document.getElementById('agent-config-form')) {
        setupAgentConfig();
    }
};

function setupAgentConfig() {
    const urlParams = new URLSearchParams(window.location.search);
    const agentType = urlParams.get('type') || localStorage.getItem('selectedAgent');
    const editAgentData = localStorage.getItem('editAgent');

    if (editAgentData) {
        const agent = JSON.parse(editAgentData);
        document.getElementById('agent-title').textContent = `Edit ${agent.type.charAt(0).toUpperCase() + agent.type.slice(1)} Agent`;
        loadAgentParams(agent.type);
        populateFormForEdit(agent);
        localStorage.removeItem('editAgent'); // Clear after use
    } else if (agentType) {
        document.getElementById('agent-title').textContent = `${agentType.charAt(0).toUpperCase() + agentType.slice(1)} Agent Configuration`;
        loadAgentParams(agentType);
    }

    function loadAgentParams(type) {
        const paramsDiv = document.getElementById('agent-specific-params');
        let paramsHtml = '';

        switch(type) {
            case 'news':
                paramsHtml = `
                    <div class="form-group">
                        <label for="topics">Topics (comma-separated)</label>
                        <input type="text" id="topics" placeholder="technology or ai - one title at a Time" required>
                    </div>
                    <div class="form-group">
                        <label for="num-items">Number of Items</label>
                        <input type="number" id="num-items" value="5" min="1" max="10" required>
                    </div>
                `;
                break;
            case 'job':
                paramsHtml = `
                    <div class="form-group">
                        <label for="keywords">Keywords</label>
                        <input type="text" id="keywords" placeholder="python developer" required>
                    </div>
                    <div class="form-group">
                        <label for="locations">Locations</label>
                        <input type="text" id="locations" placeholder="New York" required>
                    </div>
                `;
                break;
            case 'weather':
                paramsHtml = `
                    <div class="form-group">
                        <label for="locations">Locations (comma-separated)</label>
                        <input type="text" id="locations" placeholder="New York" required>
                    </div>
                `;
                break;
            case 'finance':
                paramsHtml = `
                    <div class="form-group">
                        <label for="assets">Assets (JSON array of objects with 'symbol')</label>
                        <textarea id="assets" placeholder='[{"symbol": "AAPL"}, {"symbol": "GOOGL"}]' required></textarea>
                    </div>
                `;
                break;
            case 'social':
                paramsHtml = `
                    <div class="form-group">
                        <label for="keywords">Keywords (comma-separated)</label>
                        <input type="text" id="keywords" placeholder="AI, machine learning, tech" required>
                    </div>
                `;
                break;
            case 'health':
                paramsHtml = `
                    <div class="form-group">
                        <label for="categories">Categories (comma-separated)</label>
                        <input type="text" id="categories" placeholder="sleep, exercise, nutrition" required>
                    </div>
                `;
                break;
            case 'digest':
                paramsHtml = `
                    <div class="form-group">
                        <label for="sections">Sections (comma-separated)</label>
                        <input type="text" id="sections" placeholder="news, finance, weather" required>
                    </div>
                `;
                break;
            case 'reminder':
                paramsHtml = `
                    <div class="form-group">
                        <label for="reminders">Reminders (JSON array of objects with 'title', 'message', 'due_datetime')</label>
                        <textarea id="reminders" placeholder='[{"title": "Meeting", "message": "Team standup", "due_datetime": "2023-12-01T09:00:00"}]' required></textarea>
                    </div>
                `;
                break;
        }
        paramsDiv.innerHTML = paramsHtml;
    }

    document.getElementById('add-schedule').addEventListener('click', function() {
        const schedulesDiv = document.getElementById('schedules');
        const newSchedule = document.createElement('div');
        newSchedule.className = 'schedule-item';
        newSchedule.innerHTML = `
            <select class="schedule-type">
                <option value="cron">Cron</option>
                <option value="interval">Interval</option>
            </select>
            <input type="text" class="schedule-value" placeholder="0 6 * * * or seconds">
            <select class="timezone">
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
                <option value="America/Los_Angeles">America/Los_Angeles</option>
                <option value="Europe/London">Europe/London</option>
                <option value="Europe/Paris">Europe/Paris</option>
                <option value="Asia/Tokyo">Asia/Tokyo</option>
                <option value="Asia/Kolkata">Asia/Kolkata</option>
                <option value="Australia/Sydney">Australia/Sydney</option>
            </select>
            <button type="button" class="remove-schedule">Remove</button>
        `;
        schedulesDiv.appendChild(newSchedule);
        attachRemoveListeners();
    });

    function attachRemoveListeners() {
        document.querySelectorAll('.remove-schedule').forEach(btn => {
            btn.addEventListener('click', function() {
                this.parentElement.remove();
            });
        });
    }

    function populateFormForEdit(agent) {
        // Populate general fields
        document.getElementById('email').value = agent.email || '';
        document.getElementById('display-name').value = agent.display_name || '';

        // Populate agent-specific parameters
        switch(agent.type) {
            case 'news':
                if (agent.parameters.topics) {
                    document.getElementById('topics').value = agent.parameters.topics.join(', ');
                }
                if (agent.parameters.num_items) {
                    document.getElementById('num-items').value = agent.parameters.num_items;
                }
                break;
            case 'job':
                if (agent.parameters.keywords) {
                    document.getElementById('keywords').value = agent.parameters.keywords;
                }
                if (agent.parameters.locations) {
                    document.getElementById('locations').value = agent.parameters.locations;
                }
                break;
            case 'weather':
                if (agent.parameters.locations) {
                    document.getElementById('locations').value = agent.parameters.locations.join(', ');
                }
                break;
            case 'finance':
                if (agent.parameters.assets) {
                    document.getElementById('assets').value = JSON.stringify(agent.parameters.assets, null, 2);
                }
                break;
            case 'social':
                if (agent.parameters.keywords) {
                    document.getElementById('keywords').value = agent.parameters.keywords.join(', ');
                }
                break;
            case 'health':
                if (agent.parameters.categories) {
                    document.getElementById('categories').value = agent.parameters.categories.join(', ');
                }
                break;
            case 'digest':
                if (agent.parameters.sections) {
                    document.getElementById('sections').value = agent.parameters.sections.join(', ');
                }
                break;
            case 'reminder':
                if (agent.parameters.reminders) {
                    document.getElementById('reminders').value = JSON.stringify(agent.parameters.reminders, null, 2);
                }
                break;
        }

        // Populate schedules
        const schedulesDiv = document.getElementById('schedules');
        schedulesDiv.innerHTML = ''; // Clear existing
        if (agent.schedules && agent.schedules.length > 0) {
            agent.schedules.forEach(schedule => {
                const scheduleItem = document.createElement('div');
                scheduleItem.className = 'schedule-item';
                scheduleItem.innerHTML = `
                    <select class="schedule-type">
                        <option value="cron" ${schedule.type === 'cron' ? 'selected' : ''}>Cron</option>
                        <option value="interval" ${schedule.type === 'interval' ? 'selected' : ''}>Interval</option>
                    </select>
                    <input type="text" class="schedule-value" value="${schedule.value || ''}" placeholder="0 6 * * * or seconds">
                    <select class="timezone">
                        <option value="UTC" ${schedule.timezone === 'UTC' ? 'selected' : ''}>UTC</option>
                        <option value="America/New_York" ${schedule.timezone === 'America/New_York' ? 'selected' : ''}>America/New_York</option>
                        <option value="America/Los_Angeles" ${schedule.timezone === 'America/Los_Angeles' ? 'selected' : ''}>America/Los_Angeles</option>
                        <option value="Europe/London" ${schedule.timezone === 'Europe/London' ? 'selected' : ''}>Europe/London</option>
                        <option value="Europe/Paris" ${schedule.timezone === 'Europe/Paris' ? 'selected' : ''}>Europe/Paris</option>
                        <option value="Asia/Tokyo" ${schedule.timezone === 'Asia/Tokyo' ? 'selected' : ''}>Asia/Tokyo</option>
                        <option value="Asia/Kolkata" ${schedule.timezone === 'Asia/Kolkata' ? 'selected' : ''}>Asia/Kolkata</option>
                        <option value="Australia/Sydney" ${schedule.timezone === 'Australia/Sydney' ? 'selected' : ''}>Australia/Sydney</option>
                    </select>
                    <button type="button" class="remove-schedule">Remove</button>
                `;
                schedulesDiv.appendChild(scheduleItem);
            });
        }
        attachRemoveListeners();
    }

    document.getElementById('agent-config-form').addEventListener('submit', async function(e) {
        e.preventDefault();

        const editAgentData = localStorage.getItem('editAgent');
        const isEdit = !!editAgentData;
        const agent = isEdit ? JSON.parse(editAgentData) : null;
        const currentAgentType = agent ? agent.type : agentType;

        const config = {
            type: currentAgentType,
            email: document.getElementById('email').value,
            display_name: document.getElementById('display-name').value,
            enabled: true,
            parameters: {},
            schedules: [],
            advanced: {
                retry_on_failure: 3,
                store_output: true,
                email_subject_template: "Octopus: {{agent.display_name}} — {{date}}",
                email_from_name: "Octopus"
            }
        };

        // Collect agent-specific parameters
        switch(currentAgentType) {
            case 'news':
                config.parameters.topics = document.getElementById('topics').value.split(',').map(t => t.trim());
                config.parameters.num_items = parseInt(document.getElementById('num-items').value);
                break;
            case 'job':
                config.parameters.keywords = document.getElementById('keywords').value;
                config.parameters.locations = document.getElementById('locations').value;
                break;
            case 'weather':
                config.parameters.locations = document.getElementById('locations').value.split(',').map(l => l.trim());
                break;
            case 'finance':
                config.parameters.assets = JSON.parse(document.getElementById('assets').value);
                break;
            case 'social':
                config.parameters.keywords = document.getElementById('keywords').value.split(',').map(k => k.trim());
                break;
            case 'health':
                config.parameters.categories = document.getElementById('categories').value.split(',').map(c => c.trim());
                break;
            case 'digest':
                config.parameters.sections = document.getElementById('sections').value.split(',').map(s => s.trim());
                break;
            case 'reminder':
                config.parameters.reminders = JSON.parse(document.getElementById('reminders').value);
                break;
        }

        // Collect schedules
        const scheduleItems = document.querySelectorAll('.schedule-item');
        scheduleItems.forEach(item => {
            const type = item.querySelector('.schedule-type').value;
            const value = item.querySelector('.schedule-value').value;
            const timezone = item.querySelector('.timezone').value;
            if (value) {
                config.schedules.push({ type, value, timezone });
            }
        });

        try {
            const method = isEdit ? 'PATCH' : 'POST';
            const url = isEdit ? `/api/agents/${agent.agent_id}` : '/api/agents';
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${idToken}`
                },
                body: JSON.stringify(config)
            });

            if (response.ok) {
                alert(`Agent ${isEdit ? 'updated' : 'activated'} successfully!`);
                loadSection('active-agents');
            } else {
                const errorData = await response.json();
                alert(`Failed to ${isEdit ? 'update' : 'activate'} agent: ` + (errorData.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error:', error);
            alert(`Error ${isEdit ? 'updating' : 'activating'} agent: ` + error.message);
        }
    });
}
