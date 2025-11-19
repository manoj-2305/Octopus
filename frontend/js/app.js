// Octopus Frontend JavaScript

let currentUser = null;
let idToken = null;
let firebaseConfig = null;
let app = null;
let analytics = null;
let auth = null;
let signInWithEmailAndPassword = null;
let createUserWithEmailAndPassword = null;
let signOut = null;
let onAuthStateChanged = null;

async function initializeFirebase() {
  if (!firebaseConfig) {
    const response = await fetch('/api/config/firebase');
    firebaseConfig = await response.json();
  }

  if (!app) {
    // Initialize Firebase
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js");
    const { getAnalytics } = await import("https://www.gstatic.com/firebasejs/9.22.0/firebase-analytics.js");
    const { getAuth, signInWithEmailAndPassword: signIn, createUserWithEmailAndPassword: createUser, signOut: signOutFunc, onAuthStateChanged: onAuthChange } = await import("https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js");

    app = initializeApp(firebaseConfig);
    analytics = getAnalytics(app);
    auth = getAuth(app);
    signInWithEmailAndPassword = signIn;
    createUserWithEmailAndPassword = createUser;
    signOut = signOutFunc;
    onAuthStateChanged = onAuthChange;
  }
}

// Auth functions
async function loginUser(email, password) {
  await initializeFirebase();
  return signInWithEmailAndPassword(auth, email, password);
}

async function registerUser(email, password) {
  await initializeFirebase();
  return createUserWithEmailAndPassword(auth, email, password);
}

async function logoutUser() {
  await initializeFirebase();
  return signOut(auth);
}

async function onAuthStateChange(callback) {
  await initializeFirebase();
  onAuthStateChanged(auth, callback);
}

async function getCurrentUser() {
  await initializeFirebase();
  return auth.currentUser;
}

document.addEventListener('DOMContentLoaded', function() {
    // Auth state listener
    onAuthStateChange((user) => {
        if (user) {
            currentUser = user;
            user.getIdToken().then(token => {
                idToken = token;
                if (window.location.pathname.includes('index.html')) {
                    window.location.href = 'dashboard.html';
                }
            });
        } else {
            currentUser = null;
            idToken = null;
            if (!window.location.pathname.includes('index.html')) {
                window.location.href = 'index.html';
            }
        }
    });

    // Modal elements
    const loginModal = document.getElementById('login-modal');
    const registerModal = document.getElementById('register-modal');
    const loginLink = document.getElementById('login-link');
    const registerLink = document.getElementById('register-link');
    const switchToRegister = document.getElementById('switch-to-register');
    const switchToLogin = document.getElementById('switch-to-login');
    const closeButtons = document.querySelectorAll('.close');

    // Open login modal
    if (loginLink) {
        loginLink.addEventListener('click', function(e) {
            e.preventDefault();
            loginModal.style.display = 'block';
            setTimeout(() => {
                loginModal.classList.add('show');
            }, 10);
        });
    }

    // Open register modal
    if (registerLink) {
        registerLink.addEventListener('click', function(e) {
            e.preventDefault();
            registerModal.style.display = 'block';
            setTimeout(() => {
                registerModal.classList.add('show');
            }, 10);
        });
    }

    // Switch to register from login modal
    if (switchToRegister) {
        switchToRegister.addEventListener('click', function(e) {
            e.preventDefault();
            loginModal.classList.remove('show');
            setTimeout(() => {
                loginModal.style.display = 'none';
                registerModal.style.display = 'block';
                setTimeout(() => {
                    registerModal.classList.add('show');
                }, 10);
            }, 300);
        });
    }

    // Switch to login from register modal
    if (switchToLogin) {
        switchToLogin.addEventListener('click', function(e) {
            e.preventDefault();
            registerModal.classList.remove('show');
            setTimeout(() => {
                registerModal.style.display = 'none';
                loginModal.style.display = 'block';
                setTimeout(() => {
                    loginModal.classList.add('show');
                }, 10);
            }, 300);
        });
    }

    // Close modals
    closeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            modal.classList.remove('show');
            setTimeout(() => {
                modal.style.display = 'none';
            }, 300);
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === loginModal) {
            loginModal.classList.remove('show');
            setTimeout(() => {
                loginModal.style.display = 'none';
            }, 300);
        }
        if (e.target === registerModal) {
            registerModal.classList.remove('show');
            setTimeout(() => {
                registerModal.style.display = 'none';
            }, 300);
        }
    });

    // Login Form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            try {
                await loginUser(email, password);
                window.location.href = 'dashboard.html';
            } catch (error) {
                alert('Login failed: ' + error.message);
            }
        });
    }

    // Register Form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const password = document.getElementById('reg-password').value;
            try {
                await registerUser(email, password);
                window.location.href = 'dashboard.html';
            } catch (error) {
                alert('Registration failed: ' + error.message);
            }
        });
    }



    // Agent Cards Click
    document.querySelectorAll('.agents-card button').forEach(btn => {
        btn.addEventListener('click', function() {
            const agentType = this.dataset.agent;
            localStorage.setItem('selectedAgent', agentType);
            loadSection('agent-config');
        });
    });

    // Logout
    const logoutBtn = document.getElementById('logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async function() {
            await logoutUser();
            window.location.href = 'index.html';
        });
    }

    // Inbox Back Button
    const backBtn = document.getElementById('back-to-inbox');
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            document.getElementById('email-view').style.display = 'none';
            document.querySelector('.inbox-list').style.display = 'block';
        });
    }

    // Load dashboard data
    if (window.location.pathname.includes('dashboard.html')) {
        loadDashboard();
    }

    // Sidebar navigation for dashboard
    if (window.location.pathname.includes('dashboard.html')) {
        document.querySelectorAll('.sidebar .nav-links a[data-section]').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const section = this.getAttribute('data-section');
                // Remove active class from all links
                document.querySelectorAll('.sidebar .nav-links a').forEach(l => l.classList.remove('active'));
                // Add active class to clicked link
                this.classList.add('active');
                loadSection(section);
            });
        });

        // Handle hero button click
        const heroBtn = document.querySelector('.hero .btn-primary[data-section]');
        if (heroBtn) {
            heroBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const section = this.getAttribute('data-section');
                // Remove active class from all links
                document.querySelectorAll('.sidebar .nav-links a').forEach(l => l.classList.remove('active'));
                // Add active class to agents link
                const agentsLink = document.querySelector('.sidebar .nav-links a[data-section="agents"]');
                if (agentsLink) agentsLink.classList.add('active');
                loadSection(section);
            });
        }

        // Load default section (dashboard) on page load
        loadSection('dashboard');

        // Also handle logout button in logout-section
        const logoutBtn = document.querySelector('.sidebar .logout-section #logout');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async function(e) {
                e.preventDefault();
                await logoutUser();
                window.location.href = 'index.html';
            });
        }
    }
});

async function loadSection(section) {
    const mainContent = document.getElementById('main-content');
    try {
        const response = await fetch(`sections/${section}.html`);
        if (response.ok) {
            const html = await response.text();
            mainContent.innerHTML = html;
            // Load section-specific data
            if (section === 'dashboard') {
                loadDashboard();
            } else if (section === 'agents') {
                loadAgents();
            } else if (section === 'active-agents') {
                loadActiveAgents();
            } else if (section === 'inbox') {
                loadInbox();
            } else if (section === 'agent-config') {
                initializeAgentConfig();
            }
        } else {
            console.error('Failed to load section:', section);
        }
    } catch (error) {
        console.error('Error loading section:', error);
    }
}

async function loadAgents() {
    // Load agents list
    document.querySelectorAll('.agents-card button').forEach(btn => {
        btn.addEventListener('click', function() {
            const agentType = this.dataset.agent;
            localStorage.setItem('selectedAgent', agentType);
            loadSection('agent-config');
        });
    });
}

async function loadActiveAgents() {
    if (!idToken) return;
    try {
        const response = await fetch('/api/agents', {
            headers: { 'Authorization': `Bearer ${idToken}` }
        });
        const agents = await response.json();
        const container = document.getElementById('active-agents');
        container.innerHTML = '';
        agents.forEach(agent => {
            const item = document.createElement('div');
            item.className = 'active-agent-item';
            item.innerHTML = `
                <div class="agent-info">
                    <h3>${agent.display_name}</h3>
                    <p>Type: ${agent.type}</p>
                    <p>Status: <span class="status ${agent.enabled ? 'enabled' : 'disabled'}">${agent.enabled ? 'Enabled' : 'Disabled'}</span></p>
                </div>
                <div class="agent-actions">
                    <button class="btn-secondary" onclick="toggleAgent('${agent.agent_id}', ${!agent.enabled})">${agent.enabled ? 'Disable' : 'Enable'}</button>
                    <button class="btn-edit" onclick="editAgent('${agent.agent_id}')">Edit</button>
                    <button class="btn-delete" onclick="deleteAgent('${agent.agent_id}')">Delete</button>
                </div>
            `;
            container.appendChild(item);
        });
    } catch (error) {
        console.error('Failed to load active agents:', error);
    }
}

async function loadInbox() {
    if (!idToken) return;
    try {
        const response = await fetch('/api/inbox', {
            headers: { 'Authorization': `Bearer ${idToken}` }
        });
        const emails = await response.json();
        const container = document.getElementById('emails');
        container.innerHTML = '';
        emails.forEach(email => {
            const item = document.createElement('div');
            item.className = 'email-item';
            item.innerHTML = `
                <h3>${email.subject}</h3>
                <p>${new Date(email.sent_at).toLocaleString()}</p>
            `;
            item.addEventListener('click', () => viewEmail(email));
            container.appendChild(item);
        });
    } catch (error) {
        console.error('Failed to load inbox:', error);
    }
}

function viewEmail(email) {
    document.querySelector('.inbox-list').style.display = 'none';
    const view = document.getElementById('email-view');
    view.style.display = 'block';
    document.getElementById('email-subject').textContent = email.subject;
    document.getElementById('email-content').innerHTML = email.html_body;
}

async function toggleAgent(agentId, enable) {
    try {
        const response = await fetch(`/api/agents/${agentId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${idToken}`
            },
            body: JSON.stringify({ enabled: enable })
        });
        if (response.ok) {
            loadActiveAgents(); // Reload the list
        } else {
            alert('Failed to update agent');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function editAgent(agentId) {
    // Fetch agent details
    try {
        const response = await fetch(`/api/agents/${agentId}`, {
            headers: { 'Authorization': `Bearer ${idToken}` }
        });
        if (response.ok) {
            const agent = await response.json();
            // Store agent data for editing
            localStorage.setItem('editAgent', JSON.stringify(agent));
            // Load agent config section with edit mode
            loadSection('agent-config');
        } else {
            alert('Failed to fetch agent details');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function deleteAgent(agentId) {
    if (confirm('Are you sure you want to delete this agent?')) {
        try {
            const response = await fetch(`/api/agents/${agentId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${idToken}` }
            });
            if (response.ok) {
                loadActiveAgents(); // Reload the list
            } else {
                alert('Failed to delete agent');
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
    }
}

function loadAgentParams(agentType) {
    const paramsDiv = document.getElementById('agent-specific-params');
    let paramsHTML = '';

    switch (agentType) {
        case 'news':
            paramsHTML = `
                <div class="form-group">
                    <label for="topics">Topics (comma-separated)</label>
                    <input type="text" id="topics" placeholder="AI, Tech, Science" required>
                </div>
                <div class="form-group">
                    <label for="num-items">Number of Items</label>
                    <input type="number" id="num-items" min="5" max="50" value="10" required>
                </div>
            `;
            break;
        case 'job':
            paramsHTML = `
                <div class="form-group">
                    <label for="keywords">Keywords</label>
                    <input type="text" id="keywords" placeholder="Python, Backend" required>
                </div>
                <div class="form-group">
                    <label for="locations">Locations</label>
                    <input type="text" id="locations" placeholder="New York, Remote">
                </div>
            `;
            break;
        case 'weather':
            paramsHTML = `
                <div class="form-group">
                    <label for="locations">Locations (comma-separated)</label>
                    <input type="text" id="locations" placeholder="New York, London" required>
                </div>
            `;
            break;
        case 'finance':
            paramsHTML = `
                <div class="form-group">
                    <label for="assets">Assets (JSON format)</label>
                    <textarea id="assets" placeholder='[{"symbol":"AAPL","alert_up":5,"alert_down":-3}]' rows="4" required></textarea>
                </div>
            `;
            break;
        case 'social':
            paramsHTML = `
                <div class="form-group">
                    <label for="keywords">Keywords/Hashtags</label>
                    <input type="text" id="keywords" placeholder="#AI, #Tech" required>
                </div>
            `;
            break;
        case 'health':
            paramsHTML = `
                <div class="form-group">
                    <label for="categories">Categories</label>
                    <input type="text" id="categories" placeholder="sleep, exercise" required>
                </div>
            `;
            break;
        case 'digest':
            paramsHTML = `
                <div class="form-group">
                    <label for="sections">Sections</label>
                    <input type="text" id="sections" placeholder="news, finance" required>
                </div>
            `;
            break;
        case 'reminder':
            paramsHTML = `
                <div class="form-group">
                    <label for="reminders">Reminders (JSON format)</label>
                    <textarea id="reminders" placeholder='[{"title":"Meeting","message":"Team meeting","due_datetime":"2023-10-01T10:00:00"}]' rows="4" required></textarea>
                </div>
            `;
            break;
    }

    paramsDiv.innerHTML = paramsHTML;
}

function collectFormData(agentType) {
    const email = document.getElementById('email').value;
    const displayName = document.getElementById('display-name').value;
    const schedules = [];
    document.querySelectorAll('.schedule-item').forEach(item => {
        schedules.push({
            type: item.querySelector('.schedule-type').value,
            value: item.querySelector('.schedule-value').value,
            timezone: item.querySelector('.timezone').value
        });
    });

    let parameters = {};
    switch (agentType) {
        case 'news':
            parameters = {
                topics: document.getElementById('topics').value.split(','),
                num_items: parseInt(document.getElementById('num-items').value)
            };
            break;
        case 'job':
            parameters = {
                keywords: document.getElementById('keywords').value,
                locations: document.getElementById('locations').value
            };
            break;
        case 'weather':
            parameters = {
                locations: document.getElementById('locations').value.split(',')
            };
            break;
        case 'finance':
            parameters = {
                assets: JSON.parse(document.getElementById('assets').value)
            };
            break;
        case 'social':
            parameters = {
                keywords: document.getElementById('keywords').value.split(',')
            };
            break;
        case 'health':
            parameters = {
                categories: document.getElementById('categories').value.split(',')
            };
            break;
        case 'digest':
            parameters = {
                sections: document.getElementById('sections').value.split(',')
            };
            break;
        case 'reminder':
            parameters = {
                reminders: JSON.parse(document.getElementById('reminders').value)
            };
            break;
    }

    return {
        agent_id: Date.now().toString(),
        type: agentType,
        email: email,
        display_name: displayName,
        enabled: true,
        parameters: parameters,
        schedules: schedules,
        advanced: {
            retry_on_failure: 3,
            store_output: true,
            email_subject_template: "Octopus: {{agent.display_name}} — {{date}}",
            email_from_name: "Octopus"
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
}

async function loadDashboard() {
    if (!idToken) return;

    try {
        const response = await fetch('/api/agents', {
            headers: { 'Authorization': `Bearer ${idToken}` }
        });
        const agents = await response.json();
        document.getElementById('active-agents-count').textContent = agents.filter(a => a.enabled).length;
        // Update other stats...
    } catch (error) {
        console.error('Failed to load dashboard:', error);
    }
}
