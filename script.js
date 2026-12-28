// ================= DATABASE =================
const DB = {
    getUsers: () => JSON.parse(localStorage.getItem('iaa_users') || '{}'),
    saveUsers: (users) => localStorage.setItem('iaa_users', JSON.stringify(users)),
    getCurrentUser: () => localStorage.getItem('iaa_current_user'),
    setCurrentUser: (reg) => localStorage.setItem('iaa_current_user', reg),
    clearCurrentUser: () => localStorage.removeItem('iaa_current_user'),
    getCollegeStatus: () => JSON.parse(localStorage.getItem('iaa_college_status') || 'null'),
    setCollegeStatus: (s) => localStorage.setItem('iaa_college_status', JSON.stringify(s)),
    clearCollegeStatus: () => localStorage.removeItem('iaa_college_status')
};

// ⚠️ SIRI YAKO - Hakuna mtu anayeona hizi kwenye UI. Wewe tu unazijua!
const DEFAULT_PASS = 'sungura@001';
const ADMIN_PASS = 'admin@iaa2027';

// ================= TOAST =================
function showToast(msg, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.style.background = type === 'error'
        ? 'linear-gradient(135deg, rgb(239,68,68), rgb(185,28,28))'
        : type === 'info'
        ? 'linear-gradient(135deg, rgb(245,158,11), rgb(180,83,9))'
        : 'linear-gradient(135deg, var(--primary), var(--primary-dark))';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ================= LIVE CLOCK & GREETING =================
function updateClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const clockEl = document.getElementById('live-clock');
    if (clockEl) clockEl.innerHTML = `<i class="fa-solid fa-clock"></i> ${timeStr}`;
    const hour = now.getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const g1 = document.getElementById('greeting-mobile');
    if (g1) g1.textContent = greeting;
}
setInterval(updateClock, 1000);
updateClock();

// ================= ANIMATED COUNTER (Namba zinajiandika!) =================
function animateValue(element, endValue, duration = 1200, prefix = 'TSh ') {
    if (!element) return;
    const startValue = 0;
    const startTime = performance.now();
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        const current = Math.floor(startValue + (endValue - startValue) * eased);
        element.textContent = prefix + current.toLocaleString();
        if (progress < 1) requestAnimationFrame(update);
        else element.textContent = prefix + endValue.toLocaleString();
    }
    requestAnimationFrame(update);
}
function animatePlainNumber(element, endValue, decimals = 2) {
    if (!element) return;
    const startTime = performance.now();
    const duration = 1000;
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = (endValue * eased).toFixed(decimals);
        if (progress < 1) requestAnimationFrame(update);
        else element.textContent = endValue.toFixed(decimals);
    }
    requestAnimationFrame(update);
}

// ================= AUTH =================
const authScreen = document.getElementById('auth-screen');
const studentApp = document.getElementById('student-app');
const loginSection = document.getElementById('login-section');
const registerSection = document.getElementById('register-section');

document.getElementById('go-register').addEventListener('click', (e) => {
    e.preventDefault();
    loginSection.classList.add('hidden');
    registerSection.classList.remove('hidden');
});
document.getElementById('go-login').addEventListener('click', () => {
    registerSection.classList.add('hidden');
    loginSection.classList.remove('hidden');
});

document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const reg = document.getElementById('reg-username').value.trim();
    const pwd = document.getElementById('reg-password').value;
    if (!reg || !pwd) return showToast('Fill all fields!', 'error');
    if (pwd.length < 6) return showToast('Password must be at least 6 characters!', 'error');
    const users = DB.getUsers();
    if (users[reg]) return showToast('Account already exists!', 'error');
    users[reg] = {
        password: pwd,
        profile: { name: '', email: '', programme: '', level: '', phone: '', sem: '', avatar: '' },
        results: [], fees: { total: 0, paid: 0 }, announcements: []
    };
    DB.saveUsers(users);
    showToast('Account created! Login now.');
    registerSection.classList.add('hidden');
    loginSection.classList.remove('hidden');
    document.getElementById('login-username').value = reg;
});

// Live user card update
document.getElementById('login-username').addEventListener('input', (e) => {
    const val = e.target.value.trim();
    const init = document.getElementById('user-avatar-init');
    const nameEl = document.getElementById('user-card-name');
    const subEl = document.getElementById('user-card-sub');
    if (val) {
        init.textContent = val.charAt(0).toUpperCase();
        nameEl.textContent = val;
        subEl.textContent = 'Registration Number entered';
    } else {
        init.textContent = '?';
        nameEl.textContent = 'Registration Number';
        subEl.textContent = 'Enter your Reg No. below';
    }
});

document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const reg = document.getElementById('login-username').value.trim();
    const pwd = document.getElementById('login-password').value;
    const users = DB.getUsers();
    if (!users[reg]) return showToast('Account not found! Register first.', 'error');
    if (users[reg].password !== pwd) return showToast('Incorrect password!', 'error');
    DB.setCurrentUser(reg);
    authScreen.classList.add('hidden');
    studentApp.classList.remove('hidden');
    loadStudentData(reg);
    showToast('Welcome back!');
});

document.getElementById('logout-btn').addEventListener('click', () => {
    DB.clearCurrentUser();
    studentApp.classList.add('hidden');
    authScreen.classList.remove('hidden');
    document.getElementById('login-password').value = '';
});

// ================= LOAD STUDENT DATA =================
function loadStudentData(reg) {
    const users = DB.getUsers();
    const user = users[reg];
    if (!user) return;
    const p = user.profile;

    // Mobile header
    document.getElementById('mobile-username').textContent = p.name ? p.name.split(' ')[0] : 'Student';

    // Home
    document.getElementById('student-fullname-home').textContent = p.name || 'Complete Your Profile';
    document.getElementById('student-programme-home').textContent = p.programme ? `${p.programme} • ${p.level || ''} • ${p.sem || ''}` : 'Please fill in your details in Profile.';
    if (p.avatar) {
        document.getElementById('home-avatar').src = p.avatar;
        document.getElementById('top-avatar').src = p.avatar;
        document.getElementById('profile-avatar-preview').src = p.avatar;
        document.getElementById('mobile-avatar-top').src = p.avatar;
    }
    document.getElementById('top-username').textContent = p.name ? p.name.split(' ')[0] : reg;

    // Profile progress
    const fields = ['name', 'email', 'programme', 'level', 'phone', 'sem', 'avatar'];
    const filled = fields.filter(f => p[f]).length;
    const percent = Math.round((filled / fields.length) * 100);
    document.getElementById('profile-progress').style.width = percent + '%';
    document.getElementById('profile-progress-text').textContent = percent + '%';

    // Caught-up card
    const caughtTitle = document.getElementById('profile-status-title');
    const caughtSub = document.getElementById('profile-status-sub');
    if (percent === 100) {
        caughtTitle.textContent = "You're all caught up!";
        caughtSub.textContent = 'Your profile is complete';
    } else {
        caughtTitle.textContent = 'Complete your profile';
        caughtSub.textContent = 'Add your details so admins can reach you';
    }

    // Fee hero card
    const total = user.fees.total || 0;
    const paid = user.fees.paid || 0;
    const balance = total - paid;
    const paidPercent = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;

    // ANIMATED COUNTERS!
    animateValue(document.getElementById('hero-total'), total);
    animateValue(document.getElementById('hero-paid'), paid);
    animateValue(document.getElementById('hero-remain'), balance);
    animateValue(document.getElementById('hero-balance'), paid);
    document.getElementById('hero-sub').textContent = total > 0 ? `${paidPercent}% of your TSh ${total.toLocaleString()}...` : 'Fee summary from administration';

    // Ring
    document.getElementById('ring-percent').textContent = paidPercent + '%';
    const ring = document.getElementById('ring-fill');
    const circumference = 264;
    setTimeout(() => {
        ring.style.strokeDashoffset = circumference - (circumference * paidPercent / 100);
    }, 300);

    // Fee mini bars
    const mealsTarget = total * 0.4;
    const tuitionTarget = total * 0.6;
    setTimeout(() => {
        document.getElementById('mini-bar-1').style.width = Math.min(100, (paid / mealsTarget) * 100) + '%';
        document.getElementById('mini-bar-2').style.width = Math.min(100, (paid / tuitionTarget) * 100) + '%';
    }, 500);
    document.getElementById('mini-text-1').textContent = 'TSh ' + Math.max(0, mealsTarget - paid).toLocaleString() + ' to come';
    document.getElementById('mini-text-2').textContent = 'TSh ' + Math.max(0, tuitionTarget - paid).toLocaleString() + ' to come';

    // College status banner
    const status = DB.getCollegeStatus();
    const statusBanner = document.getElementById('college-status-banner');
    if (status) {
        statusBanner.classList.remove('hidden');
        document.getElementById('college-status-title').textContent = status.title;
        document.getElementById('college-status-msg').textContent = status.msg;
    } else {
        statusBanner.classList.add('hidden');
    }

    // Profile page
    document.getElementById('profile-name-display').textContent = p.name || 'Your Name';
    document.getElementById('profile-reg-display').textContent = reg;
    document.getElementById('prof-name').value = p.name || '';
    document.getElementById('prof-email').value = p.email || '';
    document.getElementById('prof-programme').value = p.programme || '';
    document.getElementById('prof-level').value = p.level || '';
    document.getElementById('prof-phone').value = p.phone || '';
    document.getElementById('prof-sem').value = p.sem || '';

    // Announcements
    const annBox = document.getElementById('announcements-box');
    if (user.announcements && user.announcements.length) {
        annBox.innerHTML = user.announcements.map(a =>
            `<div class="gpa-row-item"><span><i class="fa-solid fa-bullhorn" style="color:var(--primary); margin-right:10px;"></i>${a}</span></div>`
        ).join('');
    } else {
        annBox.innerHTML = '<p class="empty-state">No announcements yet.</p>';
    }

    // Results
    const resBox = document.getElementById('results-container');
    if (user.results && user.results.length) {
        resBox.innerHTML = `
            <div class="table-responsive">
                <table class="custom-table">
                    <thead><tr><th>Module</th><th>Credits</th><th>Grade</th></tr></thead>
                    <tbody>
                        ${user.results.map(r => `<tr><td>${r.name}</td><td>${r.credits}</td><td><span class="grade-badge">${r.grade}</span></td></tr>`).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } else {
        resBox.innerHTML = '<p class="empty-state">No results uploaded yet by Admin.</p>';
    }

    // Payment
    const payBox = document.getElementById('payment-container');
    if (total > 0) {
        payBox.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card"><div class="stat-icon icon-1"><i class="fa-solid fa-money-bill-wave"></i></div><div><h3 id="pay-total">TZS 0</h3><p>Total Fee</p></div></div>
                <div class="stat-card"><div class="stat-icon icon-3"><i class="fa-solid fa-check-circle"></i></div><div><h3 id="pay-paid">TZS 0</h3><p>Paid</p></div></div>
                <div class="stat-card"><div class="stat-icon icon-2"><i class="fa-solid fa-exclamation-circle"></i></div><div><h3 id="pay-balance">TZS 0</h3><p>Balance</p></div></div>
            </div>
        `;
        // Animate payment counters when tab is opened
        setTimeout(() => {
            const a = document.getElementById('pay-total');
            const b = document.getElementById('pay-paid');
            const c = document.getElementById('pay-balance');
            if (a) { a.textContent = 'TZS ' + total.toLocaleString(); }
            if (b) { b.textContent = 'TZS ' + paid.toLocaleString(); }
            if (c) { c.textContent = 'TZS ' + balance.toLocaleString(); }
        }, 100);
    } else {
        payBox.innerHTML = '<p class="empty-state">No fee records uploaded yet by Admin.</p>';
    }
}

// ================= GPA CALCULATOR =================
const gradePoints = { 'A': 5, 'B+': 4, 'B': 3, 'C': 2, 'D': 1, 'F': 0 };
function calculateGPAFromResults(results) {
    if (!results || !results.length) return 0;
    let totalPoints = 0, totalCredits = 0;
    results.forEach(r => {
        const gp = gradePoints[r.grade] || 0;
        totalPoints += gp * r.credits;
        totalCredits += r.credits;
    });
    return totalCredits ? totalPoints / totalCredits : 0;
}

let gpaRows = [];
document.getElementById('add-gpa-row').addEventListener('click', () => {
    const name = document.getElementById('gpa-module').value.trim();
    const credits = parseFloat(document.getElementById('gpa-credits').value);
    const grade = document.getElementById('gpa-grade').value;
    if (!name || !credits) return showToast('Fill module name & credits!', 'error');
    gpaRows.push({ name, credits, grade });
    renderGpaRows();
    document.getElementById('gpa-module').value = '';
    document.getElementById('gpa-credits').value = '';
});

function renderGpaRows() {
    const list = document.getElementById('gpa-list');
    list.innerHTML = gpaRows.map((r, i) =>
        `<div class="gpa-row-item"><span>${r.name} (${r.credits} cr, ${r.grade})</span><button onclick="removeGpaRow(${i})" style="background:none;border:none;color:var(--danger);cursor:pointer;font-size:16px;"><i class="fa-solid fa-trash"></i></button></div>`
    ).join('');
}
window.removeGpaRow = function(i) { gpaRows.splice(i, 1); renderGpaRows(); };

document.getElementById('calc-gpa-btn').addEventListener('click', () => {
    if (!gpaRows.length) return showToast('Add at least one module first!', 'error');
    let totalPoints = 0, totalCredits = 0;
    gpaRows.forEach(r => {
        const gp = parseInt(r.grade);
        totalPoints += gp * r.credits;
        totalCredits += r.credits;
    });
    const gpa = totalCredits ? totalPoints / totalCredits : 0;
    animatePlainNumber(document.getElementById('gpa-value'), gpa, 2);
    showToast('GPA calculated!');
});

// ================= FEE CALCULATOR =================
document.getElementById('calc-fee-btn').addEventListener('click', () => {
    const reg = DB.getCurrentUser();
    const users = DB.getUsers();
    const user = users[reg];
    if (!user.fees || !user.fees.total) return showToast('No fee info yet!', 'error');
    const newPaid = parseFloat(document.getElementById('fee-paid-input').value) || 0;
    const newBalance = user.fees.total - (user.fees.paid + newPaid);
    animateValue(document.getElementById('fee-balance-value'), newBalance, 1000, 'TZS ');
    showToast('Balance calculated!');
});

// ================= PROFILE UPDATE =================
document.getElementById('profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const reg = DB.getCurrentUser();
    const users = DB.getUsers();
    users[reg].profile = {
        ...users[reg].profile,
        name: document.getElementById('prof-name').value,
        email: document.getElementById('prof-email').value,
        programme: document.getElementById('prof-programme').value,
        level: document.getElementById('prof-level').value,
        phone: document.getElementById('prof-phone').value,
        sem: document.getElementById('prof-sem').value
    };
    DB.saveUsers(users);
    loadStudentData(reg);
    showToast('Profile updated!');
});

document.getElementById('avatar-upload').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        const reg = DB.getCurrentUser();
        const users = DB.getUsers();
        users[reg].profile.avatar = reader.result;
        DB.saveUsers(users);
        loadStudentData(reg);
        showToast('Photo updated!');
    };
    reader.readAsDataURL(file);
});

document.getElementById('password-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const reg = DB.getCurrentUser();
    const users = DB.getUsers();
    const user = users[reg];
    const oldP = document.getElementById('old-pwd').value;
    const newP = document.getElementById('new-pwd').value;
    const retP = document.getElementById('retype-pwd').value;
    if (user.password !== oldP) return showToast('Old password is wrong!', 'error');
    if (newP !== retP) return showToast('Passwords do not match!', 'error');
    if (newP.length < 6) return showToast('Password must be at least 6 chars!', 'error');
    user.password = newP;
    DB.saveUsers(users);
    showToast('Password changed successfully!');
    document.getElementById('password-form').reset();
});

// ================= ADMIN =================
const adminModal = document.getElementById('admin-modal');
const adminTrigger = document.getElementById('admin-trigger');

// Trigger ya siri: bonyeza mara 5 kwenye logo au kona ya chini kulia
let clickCount = 0;
const logoTarget = document.getElementById('auth-logo');
if (logoTarget) {
    logoTarget.addEventListener('click', () => {
        clickCount++;
        if (clickCount === 5) {
            adminModal.classList.remove('hidden');
            clickCount = 0;
        }
        setTimeout(() => { clickCount = 0; }, 1500);
    });
}
if (adminTrigger) {
    adminTrigger.addEventListener('click', () => adminModal.classList.remove('hidden'));
    // Pia bonyeza 3 mara kwenye kona
    let cornerCount = 0;
    adminTrigger.addEventListener('click', () => {
        cornerCount++;
        if (cornerCount === 3) {
            adminModal.classList.remove('hidden');
            cornerCount = 0;
        }
        setTimeout(() => { cornerCount = 0; }, 1000);
    });
}

document.getElementById('close-admin-modal').addEventListener('click', () => adminModal.classList.add('hidden'));

document.getElementById('admin-login-btn').addEventListener('click', () => {
    const pass = document.getElementById('admin-pass-input').value;
    if (pass !== ADMIN_PASS) return showToast('Wrong Admin Password!', 'error');
    document.getElementById('admin-login-box').classList.add('hidden');
    document.getElementById('admin-workspace').classList.remove('hidden');
    populateAdminStudents();
});

function populateAdminStudents() {
    const users = DB.getUsers();
    const select = document.getElementById('admin-student-select');
    const keys = Object.keys(users);
    select.innerHTML = keys.length
        ? keys.map(r => `<option value="${r}">${r} ${users[r].profile.name ? '- ' + users[r].profile.name : ''}</option>`).join('')
        : '<option value="">No students registered yet</option>';
}

// College Status
document.getElementById('admin-set-status-btn').addEventListener('click', () => {
    const title = document.getElementById('admin-college-title').value.trim();
    const msg = document.getElementById('admin-college-msg').value.trim();
    if (!title || !msg) return showToast('Fill title & message!', 'error');
    DB.setCollegeStatus({ title, msg });
    showToast('College Status set for all students!');
});
document.getElementById('admin-clear-status-btn').addEventListener('click', () => {
    DB.clearCollegeStatus();
    document.getElementById('admin-college-title').value = '';
    document.getElementById('admin-college-msg').value = '';
    showToast('College Status cleared!', 'info');
});

// Admin Add Result
document.getElementById('admin-add-result-btn').addEventListener('click', () => {
    const reg = document.getElementById('admin-student-select').value;
    const name = document.getElementById('admin-module-name').value.trim();
    const grade = document.getElementById('admin-module-grade').value.trim().toUpperCase();
    const credits = parseFloat(document.getElementById('admin-module-credits').value);
    if (!reg || !name || !grade || !credits) return showToast('Fill all result fields!', 'error');
    const users = DB.getUsers();
    users[reg].results.push({ name, grade, credits });
    DB.saveUsers(users);
    showToast(`Result added for ${reg}`);
    renderAdminResultsList(reg);
});

document.getElementById('admin-delete-result-btn').addEventListener('click', () => {
    const reg = document.getElementById('admin-student-select').value;
    const users = DB.getUsers();
    if (!users[reg] || !users[reg].results.length) return showToast('No results to delete!', 'error');
    users[reg].results.pop();
    DB.saveUsers(users);
    showToast('Last result deleted!', 'error');
    renderAdminResultsList(reg);
});

function renderAdminResultsList(reg) {
    const users = DB.getUsers();
    const box = document.getElementById('admin-results-list');
    if (!users[reg] || !users[reg].results.length) { box.innerHTML = ''; return; }
    box.innerHTML = users[reg].results.map((r, i) =>
        `<div class="gpa-row-item"><span>${r.name} (${r.credits} cr) - ${r.grade}</span><button onclick="adminDelResult('${reg}',${i})" style="background:none;border:none;color:var(--danger);cursor:pointer;font-size:16px;"><i class="fa-solid fa-trash"></i></button></div>`
    ).join('');
}
window.adminDelResult = function(reg, i) {
    const users = DB.getUsers();
    users[reg].results.splice(i, 1);
    DB.saveUsers(users);
    renderAdminResultsList(reg);
    showToast('Result deleted!', 'error');
};

document.getElementById('admin-add-payment-btn').addEventListener('click', () => {
    const reg = document.getElementById('admin-student-select').value;
    const total = parseFloat(document.getElementById('admin-total-fee').value);
    const paid = parseFloat(document.getElementById('admin-paid-fee').value);
    if (!reg || isNaN(total) || isNaN(paid)) return showToast('Fill fee fields!', 'error');
    const users = DB.getUsers();
    users[reg].fees = { total, paid };
    DB.saveUsers(users);
    showToast(`Fee updated for ${reg}`);
});

document.getElementById('admin-add-announcement-btn').addEventListener('click', () => {
    const reg = document.getElementById('admin-student-select').value;
    const msg = document.getElementById('admin-announcement').value.trim();
    if (!reg || !msg) return showToast('Write announcement!', 'error');
    const users = DB.getUsers();
    users[reg].announcements.push(msg);
    DB.saveUsers(users);
    showToast(`Announcement sent to ${reg}`);
    document.getElementById('admin-announcement').value = '';
});

document.getElementById('admin-global-announcement-btn').addEventListener('click', () => {
    const msg = document.getElementById('admin-announcement').value.trim();
    if (!msg) return showToast('Write announcement!', 'error');
    const users = DB.getUsers();
    Object.keys(users).forEach(reg => users[reg].announcements.push(msg));
    DB.saveUsers(users);
    showToast('Announcement sent to ALL students!');
    document.getElementById('admin-announcement').value = '';
});

document.getElementById('admin-delete-announcement-btn').addEventListener('click', () => {
    const reg = document.getElementById('admin-student-select').value;
    const users = DB.getUsers();
    if (!users[reg]) return;
    users[reg].announcements = [];
    DB.saveUsers(users);
    showToast('Announcements cleared!', 'error');
});

document.getElementById('admin-delete-student-btn').addEventListener('click', () => {
    const reg = document.getElementById('admin-student-select').value;
    if (!reg) return showToast('Select a student!', 'error');
    if (!confirm(`Delete student ${reg}? This cannot be undone!`)) return;
    const users = DB.getUsers();
    delete users[reg];
    DB.saveUsers(users);
    populateAdminStudents();
    showToast(`Student ${reg} deleted!`, 'error');
});

// ================= NAVIGATION =================
document.querySelectorAll('.nav-item, .bottom-nav-item, .bottom-nav-fab, .chip, .caught-up-card').forEach(item => {
    item.addEventListener('click', (e) => {
        const target = item.getAttribute('data-target');
        if (!target) return;
        e.preventDefault();
        document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
        document.getElementById(target).classList.add('active');
        document.querySelectorAll('.nav-item, .bottom-nav-item, .bottom-nav-fab').forEach(n => n.classList.remove('active'));
        document.querySelectorAll(`[data-target="${target}"]`).forEach(n => n.classList.add('active'));
        document.getElementById('sidebar').classList.remove('open');
        document.getElementById('overlay').classList.remove('show');
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Re-trigger counter animations for payment tab
        const reg = DB.getCurrentUser();
        if (target === 'payment' && reg) {
            const users = DB.getUsers();
            const user = users[reg];
            if (user.fees && user.fees.total > 0) {
                setTimeout(() => {
                    const a = document.getElementById('pay-total');
                    const b = document.getElementById('pay-paid');
                    const c = document.getElementById('pay-balance');
                    if (a) animateValue(a, user.fees.total);
                    if (b) animateValue(b, user.fees.paid);
                    if (c) animateValue(c, user.fees.total - user.fees.paid);
                }, 100);
            }
        }
    });
});

document.getElementById('menu-trigger').addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('overlay').classList.add('show');
});
document.getElementById('close-menu').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('overlay').classList.remove('show');
});
document.getElementById('overlay').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('overlay').classList.remove('show');
});

document.getElementById('toggle-login-pwd').addEventListener('click', function() {
    const p = document.getElementById('login-password');
    if (p.type === 'password') { p.type = 'text'; this.classList.replace('fa-eye', 'fa-eye-slash'); }
    else { p.type = 'password'; this.classList.replace('fa-eye-slash', 'fa-eye'); }
});

// ================= THEME & DARK MODE =================
function applyTheme(theme) {
    document.body.className = theme;
    if (!document.getElementById('dark-mode-toggle').checked) document.body.classList.add('light-mode');
    localStorage.setItem('iaa_theme', theme);
    showToast('Theme changed!', 'info');
}
document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        applyTheme(btn.getAttribute('data-theme'));
        document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});
document.getElementById('dark-mode-toggle').addEventListener('change', (e) => {
    document.body.classList.toggle('light-mode', !e.target.checked);
    localStorage.setItem('iaa_dark', e.target.checked);
    showToast(e.target.checked ? 'Dark mode ON' : 'Light mode ON', 'info');
});

document.getElementById('mobile-theme-toggle').addEventListener('click', () => {
    const cb = document.getElementById('dark-mode-toggle');
    cb.checked = !cb.checked;
    document.body.classList.toggle('light-mode', !cb.checked);
    localStorage.setItem('iaa_dark', cb.checked);
});
document.getElementById('auth-theme-toggle').addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
});

// ================= LANGUAGE =================
const translations = {
    en: {
        sys_title: "IAA SMART PORTAL",
        sys_sub: "Institute of Accountancy Arusha",
        username: "Reg Number",
        password: "Password",
        signin: "Sign In",
        logout: "Sign Out",
        nav_home: "Home",
        nav_profile: "Profile",
        nav_results: "Results",
        nav_payment: "Payment",
        nav_settings: "Settings",
        announcements: "Announcements",
        save: "Save Profile"
    },
    sw: {
        sys_title: "MFUMO WA WANAFUNZI IAA",
        sys_sub: "Taasisi ya Uhasibu Arusha",
        username: "Namba ya Usajili",
        password: "Neno la Siri",
        signin: "Ingia",
        logout: "Toka",
        nav_home: "Nyumbani",
        nav_profile: "Wasifu",
        nav_results: "Matokeo",
        nav_payment: "Malipo",
        nav_settings: "Mipangilio",
        announcements: "Matangazo",
        save: "Hifadhi Wasifu"
    }
};
document.querySelectorAll('.btn-lang').forEach(btn => {
    btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang');
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations[lang][key]) el.textContent = translations[lang][key];
        });
        document.querySelectorAll('.btn-lang').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        showToast(lang === 'sw' ? 'Lugha imebadilishwa kuwa Kiswahili' : 'Language changed to English', 'info');
    });
});

// ================= INIT =================
(function init() {
    const savedTheme = localStorage.getItem('iaa_theme');
    if (savedTheme) {
        document.body.className = savedTheme;
        if (localStorage.getItem('iaa_dark') === 'false') document.body.classList.add('light-mode');
    }
    const current = DB.getCurrentUser();
    if (current) {
        const users = DB.getUsers();
        if (users[current]) {
            authScreen.classList.add('hidden');
            studentApp.classList.remove('hidden');
            loadStudentData(current);
        }
    }
})();