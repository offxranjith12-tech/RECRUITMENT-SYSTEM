const API_URL = 'http://localhost:5000/api';
let token = localStorage.getItem('token');

if (!token) {
    window.location.href = '/';
}

document.addEventListener('DOMContentLoaded', () => {
    loadUserProfile();
    loadMyApplications();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('logoutBtn')?.addEventListener('click', logout);
}

async function loadUserProfile() {
    try {
        const response = await fetch(`${API_URL}/auth/profile`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const user = await response.json();
            document.getElementById('userName').textContent = user.name;
        } else {
            localStorage.removeItem('token');
            window.location.href = '/';
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

async function loadMyApplications() {
    try {
        const response = await fetch(`${API_URL}/applications/my-applications`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const applications = await response.json();
            displayApplications(applications);
            updateStats(applications);
        }
    } catch (error) {
        console.error('Error loading applications:', error);
    }
}

function displayApplications(applications) {
    const tbody = document.getElementById('applicationsTableBody');
    
    if (applications.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No applications found</td></tr>';
        return;
    }
    
    tbody.innerHTML = applications.map(app => `
        <tr>
            <td>${escapeHtml(app.job?.title || 'N/A')}</td>
            <td>${escapeHtml(app.job?.company || 'N/A')}</td>
            <td>${new Date(app.appliedAt).toLocaleDateString()}</td>
            <td><span class="status-${app.status}">${app.status.toUpperCase()}</span></td>
            <td>
                <a href="/uploads/resumes/${app.resume}" target="_blank" class="action-btn view-btn">View Resume</a>
            </td>
        </tr>
    `).join('');
}

function updateStats(applications) {
    const total = applications.length;
    const pending = applications.filter(app => app.status === 'pending').length;
    const shortlisted = applications.filter(app => app.status === 'shortlisted' || app.status === 'hired').length;
    
    document.getElementById('totalApplications').textContent = total;
    document.getElementById('pendingApplications').textContent = pending;
    document.getElementById('shortlistedApplications').textContent = shortlisted;
}

function logout() {
    localStorage.removeItem('token');
    window.location.href = '/';
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}