const API_URL = 'http://localhost:5000/api';
let token = localStorage.getItem('token');
let currentUser = null;

// Check authentication on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadJobs();
    setupEventListeners();
});

function checkAuth() {
    if (token) {
        fetchUserProfile();
        document.getElementById('loginBtn').style.display = 'none';
        document.getElementById('registerBtn').style.display = 'none';
        document.getElementById('dashboardLink').style.display = 'inline';
        document.getElementById('logoutBtn').style.display = 'inline';
    } else {
        document.getElementById('loginBtn').style.display = 'inline';
        document.getElementById('registerBtn').style.display = 'inline';
        document.getElementById('dashboardLink').style.display = 'none';
        document.getElementById('logoutBtn').style.display = 'none';
    }
}

async function fetchUserProfile() {
    try {
        const response = await fetch(`${API_URL}/auth/profile`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
            currentUser = await response.json();
        } else {
            localStorage.removeItem('token');
            token = null;
            checkAuth();
        }
    } catch (error) {
        console.error('Error fetching profile:', error);
    }
}

function setupEventListeners() {
    document.getElementById('loginBtn')?.addEventListener('click', () => openModal('loginModal'));
    document.getElementById('registerBtn')?.addEventListener('click', () => openModal('registerModal'));
    document.getElementById('logoutBtn')?.addEventListener('click', logout);
    document.getElementById('loginForm')?.addEventListener('submit', handleLogin);
    document.getElementById('registerForm')?.addEventListener('submit', handleRegister);
    document.getElementById('applyForm')?.addEventListener('submit', handleApply);
    document.getElementById('searchBtn')?.addEventListener('click', searchJobs);
    document.getElementById('typeFilter')?.addEventListener('change', filterJobs);
    document.getElementById('locationFilter')?.addEventListener('change', filterJobs);
    
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.onclick = () => closeModal(closeBtn.closest('.modal').id);
    });
    
    window.onclick = (event) => {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    };
}

function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

async function loadJobs() {
    try {
        const response = await fetch(`${API_URL}/jobs`);
        const jobs = await response.json();
        displayJobs(jobs);
    } catch (error) {
        console.error('Error loading jobs:', error);
        document.getElementById('jobsList').innerHTML = '<div class="loading">Failed to load jobs. Please refresh the page.</div>';
    }
}

function displayJobs(jobs) {
    const jobsList = document.getElementById('jobsList');
    if (!jobsList) return;
    
    if (jobs.length === 0) {
        jobsList.innerHTML = '<div class="loading">No jobs found</div>';
        return;
    }
    
    jobsList.innerHTML = jobs.map(job => `
        <div class="job-card">
            <h3>${escapeHtml(job.title)}</h3>
            <div class="company">${escapeHtml(job.company)}</div>
            <div class="details">
                <span><i class="fas fa-map-marker-alt"></i> ${escapeHtml(job.location)}</span>
                <span><i class="fas fa-clock"></i> ${escapeHtml(job.type)}</span>
                <span><i class="fas fa-dollar-sign"></i> ${escapeHtml(job.salary)}</span>
            </div>
            <div class="description">${escapeHtml(job.description.substring(0, 150))}...</div>
            <button onclick="openApplyModal('${job._id}')" class="apply-btn">Apply Now</button>
        </div>
    `).join('');
}

async function searchJobs() {
    const searchTerm = document.getElementById('searchInput')?.value;
    if (!searchTerm) {
        loadJobs();
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/jobs?search=${encodeURIComponent(searchTerm)}`);
        const jobs = await response.json();
        displayJobs(jobs);
    } catch (error) {
        console.error('Error searching jobs:', error);
    }
}

async function filterJobs() {
    const type = document.getElementById('typeFilter')?.value;
    const location = document.getElementById('locationFilter')?.value;
    
    let url = `${API_URL}/jobs?`;
    if (type) url += `type=${type}&`;
    if (location) url += `location=${location}&`;
    
    try {
        const response = await fetch(url);
        const jobs = await response.json();
        displayJobs(jobs);
    } catch (error) {
        console.error('Error filtering jobs:', error);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', data.token);
            token = data.token;
            currentUser = data;
            alert('Login successful!');
            closeModal('loginModal');
            if (data.role === 'admin') {
                window.location.href = '/admin';
            } else {
                window.location.href = '/dashboard';
            }
        } else {
            alert(data.message || 'Login failed');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, role })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Registration successful! Please login.');
            closeModal('registerModal');
            document.getElementById('registerForm').reset();
        } else {
            alert(data.message || 'Registration failed');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

function openApplyModal(jobId) {
    if (!token) {
        alert('Please login to apply for jobs');
        openModal('loginModal');
        return;
    }
    
    document.getElementById('jobId').value = jobId;
    openModal('applyModal');
}

async function handleApply(e) {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('jobId', document.getElementById('jobId').value);
    formData.append('name', document.getElementById('applicantName').value);
    formData.append('email', document.getElementById('applicantEmail').value);
    formData.append('phone', document.getElementById('applicantPhone').value);
    formData.append('experience', document.getElementById('applicantExperience').value);
    formData.append('coverLetter', document.getElementById('coverLetter').value);
    formData.append('resume', document.getElementById('resume').files[0]);
    
    try {
        const response = await fetch(`${API_URL}/applications/submit`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });
        
        if (response.ok) {
            alert('Application submitted successfully!');
            closeModal('applyModal');
            document.getElementById('applyForm').reset();
        } else {
            const data = await response.json();
            alert(data.message || 'Application failed');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

// OPEN MODAL
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'block';
    document.body.classList.add('modal-open'); // lock background
}

// CLOSE MODAL
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'none';
    document.body.classList.remove('modal-open'); // unlock background
}
document.querySelectorAll('.close').forEach(closeBtn => {
    closeBtn.onclick = () => closeModal(closeBtn.closest('.modal').id);
});

window.onclick = (event) => {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
        document.body.classList.remove('modal-open'); // important
    }
};

function logout() {
    localStorage.removeItem('token');
    token = null;
    currentUser = null;
    alert('Logged out successfully');
    window.location.href = '/';
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}