const API_URL = 'http://localhost:5000/api';
let token = localStorage.getItem('token');

if (!token) {
    window.location.href = '/';
}

document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    loadJobs();
    loadApplications();
    setupEventListeners();
});

async function checkAdminAuth() {
    try {
        const response = await fetch(`${API_URL}/auth/profile`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const user = await response.json();
            if (user.role !== 'admin') {
                window.location.href = '/dashboard';
            }
        } else {
            localStorage.removeItem('token');
            window.location.href = '/';
        }
    } catch (error) {
        console.error('Error checking auth:', error);
    }
}

function setupEventListeners() {
    document.getElementById('logoutBtn')?.addEventListener('click', logout);
    document.getElementById('postJobForm')?.addEventListener('submit', postJob);
    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            document.getElementById(tabId).classList.add('active');
            
            if (tabId === 'jobs') loadJobs();
            if (tabId === 'applications') loadApplications();
        });
    });
}

async function loadJobs() {
    try {
        const response = await fetch(`${API_URL}/jobs`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const jobs = await response.json();
        displayJobs(jobs);
    } catch (error) {
        console.error('Error loading jobs:', error);
    }
}

function displayJobs(jobs) {
    const tbody = document.getElementById('jobsTableBody');
    tbody.innerHTML = jobs.map(job => `
        <tr>
            <td>${escapeHtml(job.title)}</td>
            <td>${escapeHtml(job.company)}</td>
            <td>${escapeHtml(job.location)}</td>
            <td>${escapeHtml(job.type)}</td>
            <td>0</td>
            <td><span class="status-badge status-${job.status}">${job.status}</span></td>
            <td>
                <button onclick="editJob('${job._id}')" class="action-btn edit-btn">Edit</button>
                <button onclick="deleteJob('${job._id}')" class="action-btn delete-btn">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function loadApplications() {
    try {
        const response = await fetch(`${API_URL}/applications/all`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const applications = await response.json();
        displayApplications(applications);
    } catch (error) {
        console.error('Error loading applications:', error);
    }
}

function displayApplications(applications) {
    const tbody = document.getElementById('applicationsTableBody');
    tbody.innerHTML = applications.map(app => `
        <tr>
            <td>${escapeHtml(app.job?.title || 'N/A')}</td>
            <td>${escapeHtml(app.name)}</td>
            <td>${escapeHtml(app.email)}</td>
            <td>${escapeHtml(app.experience)} years</td>
            <td>
                <select onchange="updateStatus('${app._id}', this.value)" class="status-select">
                    <option value="pending" ${app.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="reviewed" ${app.status === 'reviewed' ? 'selected' : ''}>Reviewed</option>
                    <option value="shortlisted" ${app.status === 'shortlisted' ? 'selected' : ''}>Shortlisted</option>
                    <option value="rejected" ${app.status === 'rejected' ? 'selected' : ''}>Rejected</option>
                    <option value="hired" ${app.status === 'hired' ? 'selected' : ''}>Hired</option>
                </select>
            </td>
            <td>
                <a href="/uploads/resumes/${app.resume}" target="_blank" class="action-btn view-btn">View</a>
            </td>
            <td>
                <button onclick="updateStatus('${app._id}', document.getElementById('status-${app._id}').value)" class="action-btn edit-btn">Update</button>
            </td>
        </tr>
    `).join('');
}

async function postJob(e) {
    e.preventDefault();
    
    const jobData = {
        title: document.getElementById('jobTitle').value,
        company: document.getElementById('company').value,
        location: document.getElementById('location').value,
        type: document.getElementById('jobType').value,
        experience: document.getElementById('experience').value,
        salary: document.getElementById('salary').value,
        description: document.getElementById('description').value,
        requirements: document.getElementById('requirements').value
    };
    
    try {
        const response = await fetch(`${API_URL}/jobs`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(jobData)
        });
        
        if (response.ok) {
            alert('Job posted successfully!');
            document.getElementById('postJobForm').reset();
            loadJobs();
            document.querySelector('[data-tab="jobs"]').click();
        } else {
            const data = await response.json();
            alert(data.message || 'Error posting job');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

async function deleteJob(jobId) {
    if (confirm('Are you sure you want to delete this job?')) {
        try {
            const response = await fetch(`${API_URL}/jobs/${jobId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                alert('Job deleted successfully');
                loadJobs();
            } else {
                alert('Error deleting job');
            }
        } catch (error) {
            alert('Network error');
        }
    }
}

async function updateStatus(applicationId, status) {
    try {
        const response = await fetch(`${API_URL}/applications/${applicationId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });
        
        if (response.ok) {
            alert('Status updated successfully');
            loadApplications();
        } else {
            alert('Error updating status');
        }
    } catch (error) {
        alert('Network error');
    }
}

function editJob(jobId) {
    alert('Edit functionality coming soon');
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