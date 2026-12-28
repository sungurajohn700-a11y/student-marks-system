// ================= HAPTIC VIBRATION (iPhone style) =================
function vibrate(ms = 10) {
    if (navigator.vibrate) navigator.vibrate(ms);
}
// Attach to all clicks & inputs
document.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.classList.contains('chip') || e.target.classList.contains('nav-item')) {
        vibrate(12);
    }
});
document.addEventListener('input', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
        vibrate(6);
    }
});

// ================= DATABASE =================
const DB = {
    getUsers: () => JSON.parse(localStorage.getItem('iaa_users') || '{}'),
    saveUsers: (u) => localStorage.setItem('iaa_users', JSON.stringify(u)),
    getCurrentUser: () => localStorage.getItem('iaa_current_user'),
    setCurrentUser: (r) => localStorage.setItem('iaa_current_user', r),
    clearCurrentUser: () => localStorage.removeItem('iaa_current_user'),
    getCollegeStatus: () => JSON.parse(localStorage.getItem('iaa_college_status') || 'null'),
    setCollegeStatus: (s) => localStorage.setItem('iaa_college_status', JSON.stringify(s)),
    clearCollegeStatus: () => localStorage.removeItem('iaa_college_status')
};

const ADMIN_PASS = 'admin@iaa2027';

// ================= NAME FORMATTER =================
// "John Joseph Mathew" -> "John J. Mathew"
// "John Mathew" -> "John Mathew"
function formatName(name) {
    const parts = name.trim().split(/\s+/);
    if (parts.length < 3) return name.trim();
    const first = parts[0];
    const middle = parts[1].charAt(0).toUpperCase() + '.';
    const last = parts[parts.length - 1];
    return `${first} ${middle} ${last}`;
}
function formatReg(reg) {
    return reg.trim().toUpperCase(); // case-insensitive
}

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

// ================= LOADING OVERLAY =================
function showLoading(callback) {
    const overlay = document.getElementById('loading-overlay');
    overlay.classList.remove('hidden');
    setTimeout(() => {
        overlay.classList.add('hidden');
        if (callback) callback();
    }, 1400);
}

// ================= LIVE CLOCK =================
function updateClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const clockEl = document.getElementById('live-clock');
    if (clockEl) clockEl.innerHTML = `<i class="fa-solid fa-clock"></i> ${timeStr}`;
    const hour = now.getHours();
    const g = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const gm = document.getElementById('greeting-mobile');
    if (gm) gm.textContent = g;
}
setInterval(updateClock, 1000);
updateClock();

// ================= ANIMATED COUNTER =================
function animateValue(el, end, duration = 1200, prefix = 'TSh ') {
    if (!el) return;
    const startTime = performance.now();
    function update(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = prefix + Math.floor(end * eased).toLocaleString();
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = prefix + end.toLocaleString();
    }
    requestAnimationFrame(update);
}
function animatePlain(el, end, dec = 2) {
    if (!el) return;
    const startTime = performance.now();
    function update(now) {
        const progress = Math.min((now - startTime) / 1000, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = (end * eased).toFixed(dec);
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = end.toFixed(dec);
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

// REGISTER
document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const reg = formatReg(document.getElementById('reg-username').value);
    const pwd = document.getElementById('reg-password').value;
    if (!reg || !pwd) return showToast('Fill all fields!', 'error');
    if (pwd.length < 6) return showToast('Password must be at least 6 chars!', 'error');
    const users = DB.getUsers();
    // Case-insensitive check
    const exists = Object.keys(users).some(k => k.toUpperCase() === reg);
    if (exists) return showToast('Account already exists! Login instead.', 'error');
    users[reg] = {
        password: pwd,
        profile: { name: '', email: '', programme: '', level: '', phone: '', sem: '', avatar: '' },
        results: [], fees: { total: 0, paid: 0 }, announcements: [],
        modules: [], confirmedModules: [], controlNumbers: []
    };
    DB.saveUsers(users);
    showToast('Account created! Login now.');
    registerSection.classList.add('hidden');
    loginSection.classList.remove('hidden');
    document.getElementById('login-username').value = reg;
});

// Live user card
document.getElementById('login-username').addEventListener('input', (e) => {
    const val = e.target.value.trim();
    const init = document.getElementById('user-avatar-init');
    const nameEl = document.getElementById('user-card-name');
    const subEl = document.getElementById('user-card-sub');
    if (val) {
        init.textContent = val.charAt(0).toUpperCase();
        nameEl.textContent = formatReg(val);
        subEl.textContent = 'Registration Number entered';
    } else {
        init.textContent = '?';
        nameEl.textContent = 'Registration Number';
        subEl.textContent = 'Enter your Reg No. below';
    }
});

// LOGIN with Loading Spinner
document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const regInput = formatReg(document.getElementById('login-username').value);
    const pwd = document.getElementById('login-password').value;
    const users = DB.getUsers();

    // Case-insensitive lookup
    const foundKey = Object.keys(users).find(k => k.toUpperCase() === regInput);
    if (!foundKey) return showToast('Account not found! Register first.', 'error');
    if (users[foundKey].password !== pwd) return showToast('Incorrect password!', 'error');

    // Show loading spinner with logo
    showLoading(() => {
        DB.setCurrentUser(foundKey);
        authScreen.classList.add('hidden');
        studentApp.classList.remove('hidden');
        loadStudentData(foundKey);
        showToast('Welcome back!');
    });
});

// LOGOUT (buttons zote 3)
function doLogout() {
    DB.clearCurrentUser();
    studentApp.classList.add('hidden');
    authScreen.classList.remove('hidden');
    document.getElementById('login-password').value = '';
    vibrate(20);
}
document.getElementById('logout-btn').addEventListener('click', doLogout);
document.getElementById('mobile-logout-btn').addEventListener('click', doLogout);
document.getElementById('settings-logout-btn').addEventListener('click', doLogout);

// ================= LOAD STUDENT DATA =================
function loadStudentData(reg) {
    const users = DB.getUsers();
    const user = users[reg];
    if (!user) return;
    const p = user.profile;
    const displayName = p.name ? formatName(p.name) : 'Student';

    // Mobile header
    document.getElementById('mobile-username').textContent = displayName.split(' ')[0];

    // Home
    document.getElementById('student-fullname-home').textContent = p.name ? formatName(p.name) : 'Complete Your Profile';
    document.getElementById('student-programme-home').textContent = p.programme ? `${p.programme} • ${p.level || ''} • ${p.sem || ''}` : 'Please fill in your details in Profile.';
    if (p.avatar) {
        document.getElementById('home-avatar').src = p.avatar;
        document.getElementById('top-avatar').src = p.avatar;
        document.getElementById('profile-avatar-preview').src = p.avatar;
        document.getElementById('mobile-avatar-top').src = p.avatar;
    }
    document.getElementById('top-username').textContent = displayName;

    // Profile progress
    const fields = ['name', 'email', 'programme', 'level', 'phone', 'sem', 'avatar'];
    const filled = fields.filter(f => p[f]).length;
    const percent = Math.round((filled / fields.length) * 100);
    document.getElementById('profile-progress').style.width = percent + '%';
    document.getElementById('profile-progress-text').textContent = percent + '%';

    // Fee hero card
    const total = user.fees.total || 0;
    const paid = user.fees.paid || 0;
    const balance = total - paid;
    const paidPercent = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;

    animateValue(document.getElementById('hero-total'), total);
    animateValue(document.getElementById('hero-paid'), paid);
    animateValue(document.getElementById('hero-remain'), balance);
    animateValue(document.getElementById('hero-balance'), paid);
    document.getElementById('hero-sub').textContent = total > 0 ? `${paidPercent}% of your TSh ${total.toLocaleString()}` : 'Fee summary from administration';
    document.getElementById('ring-percent').textContent = paidPercent + '%';
    const ring = document.getElementById('ring-fill');
    setTimeout(() => { ring.style.strokeDashoffset = 264 - (264 * paidPercent / 100); }, 300);

    // Status banner
    const status = DB.getCollegeStatus();
    const sb = document.getElementById('college-status-banner');
    if (status) {
        sb.classList.remove('hidden');
        document.getElementById('college-status-title').textContent = status.title;
        document.getElementById('college-status-msg').textContent = status.msg;
    } else sb.classList.add('hidden');

    // Profile page
    document.getElementById('profile-name-display').textContent = p.name ? formatName(p.name) : 'Your Name';
    document.getElementById('profile-reg-display').textContent = reg;
    document.getElementById('prof-name').value = p.name || '';
    document.getElementById('prof-email').value = p.email || '';
    document.getElementById('prof-programme').value = p.programme || '';
    document.getElementById('prof-level').value = p.level || '';
    document.getElementById('prof-phone').value = p.phone || '';
    document.getElementById('prof-sem').value = p.sem || '';

    // Course Registration Modules
    renderCourseModules(user);

    // Announcements
    const annBox = document.getElementById('announcements-box');
    if (user.announcements && user.announcements.length) {
        annBox.innerHTML = user.announcements.map(a =>
            `<div class="gpa-row-item"><span><i class="fa-solid fa-bullhorn" style="color:var(--primary); margin-right:8px;"></i>${a}</span></div>`
        ).join('');
    } else annBox.innerHTML = '<p class="empty-state">No announcements yet.</p>';

    // Results (includes confirmed modules with empty marks)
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
    } else if (user.confirmedModules && user.confirmedModules.length) {
        resBox.innerHTML = `
            <div class="table-responsive">
                <table class="custom-table">
                    <thead><tr><th>Module (Coursework / Exam)</th><th>Marks</th></tr></thead>
                    <tbody>
                        ${user.confirmedModules.map(m => `<tr><td>${m}</td><td><span style="color:var(--text-muted);">— awaiting Admin —</span></td></tr>`).join('')}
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
        setTimeout(() => {
            const a = document.getElementById('pay-total'), b = document.getElementById('pay-paid'), c = document.getElementById('pay-balance');
            if (a) animateValue(a, total); if (b) animateValue(b, paid); if (c) animateValue(c, balance);
        }, 100);
    } else payBox.innerHTML = '<p class="empty-state">No fee records uploaded yet by Admin.</p>';

    // Exam Permit / Number
    renderExamPermit(reg, user);
}

// ================= COURSE MODULES =================
function renderCourseModules(user) {
    const box = document.getElementById('course-registration-box');
    if (user.modules && user.modules.length) {
        const confirmed = user.confirmedModules || [];
        box.innerHTML = user.modules.map(m =>
            `<div class="course-module-badge">
                <span>${confirmed.includes(m) ? '<i class="fa-solid fa-circle-check" style="color:var(--accent); margin-right:6px;"></i>' : '<i class="fa-regular fa-clock" style="color:var(--amber); margin-right:6px;"></i>'} ${m}</span>
                <span style="font-size:11px; color:${confirmed.includes(m) ? 'var(--accent)' : 'var(--amber)'};">${confirmed.includes(m) ? 'Confirmed' : 'Pending'}</span>
            </div>`
        ).join('');
    } else {
        box.innerHTML = '<p class="empty-state">You have not registered modules yet.</p>';
    }
}

// Open course modal
document.getElementById('open-course-modal-btn').addEventListener('click', () => {
    document.getElementById('course-modal').classList.remove('hidden');
});
document.getElementById('close-course-modal').addEventListener('click', () => {
    document.getElementById('course-modal').classList.add('hidden');
});
document.getElementById('submit-course-btn').addEventListener('click', () => {
    const checked = Array.from(document.querySelectorAll('#course-checkboxes input:checked')).map(c => c.value);
    if (!checked.length) return showToast('Select at least one module!', 'error');
    const reg = DB.getCurrentUser();
    const users = DB.getUsers();
    users[reg].modules = checked;
    DB.saveUsers(users);
    document.getElementById('course-modal').classList.add('hidden');
    loadStudentData(reg);
    showToast('Modules sent to Admin for confirmation!');
});

// ================= EXAM PERMIT =================
function renderExamPermit(reg, user) {
    const box = document.getElementById('exam-permit-container');
    const total = user.fees.total || 0;
    const paid = user.fees.paid || 0;
    const percent = total > 0 ? Math.round((paid / total) * 100) : 0;

    if (percent < 40) {
        box.innerHTML = `<p class="empty-state">Exam number will be generated once you pay at least 40% of fees. Currently: ${percent}%</p>`;
        return;
    }
    const p = user.profile;
    const isUE = percent >= 60; // 40% = Test only, 60%+ = UE
    const examType = isUE ? 'UE EXAM NUMBER' : 'TEST NUMBER';
    const venue = isUE ? 'Main Hall (IAA Arusha)' : 'Block B - Room 204';
    const examNo = isUE ? `UE-${reg}-${Math.floor(1000 + Math.random()*9000)}` : `TST-${reg}-${Math.floor(1000 + Math.random()*9000)}`;
    const displayName = p.name ? formatName(p.name).toUpperCase() : 'STUDENT NAME';
    const photo = p.avatar || 'logo.jpg';

    box.innerHTML = `
        <div class="exam-permit">
            <div class="permit-header">
                <img src="logo.jpg" alt="IAA">
                <div>
                    <h3>INSTITUTE OF ACCOUNTANCY ARUSHA</h3>
                    <p>Official Examination Permit · ${examType}</p>
                </div>
            </div>
            <div class="permit-body">
                <img src="${photo}" class="permit-photo" alt="Student">
                <div class="permit-info">
                    <h4>${displayName}</h4>
                    <p>Reg No: <strong>${reg}</strong></p>
                    <p>Programme: <strong>${p.programme || '—'}</strong></p>
                    <p>Level: <strong>${p.level || '—'}</strong></p>
                    <p>Exam No: <strong style="color:var(--primary);">${examNo}</strong></p>
                    <p>Venue: <strong>${venue}</strong></p>
                </div>
            </div>
            <div class="permit-footer">
                <div class="permit-seal"><i class="fa-solid fa-stamp"></i> IAA OFFICIAL</div>
                <button class="btn-primary" style="width:auto; padding:9px 16px; font-size:12px;" onclick="window.print()">
                    <i class="fa-solid fa-download"></i> Download / Print
                </button>
            </div>
        </div>
    `;
}

// ================= GPA & FEE CALCULATORS =================
const gradePoints = { 'A': 5, 'B+': 4, 'B': 3, 'C': 2, 'D': 1, 'F': 0 };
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
    document.getElementById('gpa-list').innerHTML = gpaRows.map((r, i) =>
        `<div class="gpa-row-item"><span>${r.name} (${r.credits} cr, ${r.grade})</span><button onclick="removeGpaRow(${i})" style="background:none;border:none;color:var(--danger);font-size:15px;"><i class="fa-solid fa-trash"></i></button></div>`
    ).join('');
}
window.removeGpaRow = function(i) { gpaRows.splice(i, 1); renderGpaRows(); };
document.getElementById('calc-gpa-btn').addEventListener('click', () => {
    if (!gpaRows.length) return showToast('Add at least one module!', 'error');
    let tp = 0, tc = 0;
    gpaRows.forEach(r => { tp += parseInt(r.grade) * r.credits; tc += r.credits; });
    animatePlain(document.getElementById('gpa-value'), tc ? tp / tc : 0, 2);
    showToast('GPA calculated!');
});
document.getElementById('calc-fee-btn').addEventListener('click', () => {
    const reg = DB.getCurrentUser();
    const user = DB.getUsers()[reg];
    if (!user.fees || !user.fees.total) return showToast('No fee info yet!', 'error');
    const newPaid = parseFloat(document.getElementById('fee-paid-input').value) || 0;
    const newBal = user.fees.total - (user.fees.paid + newPaid);
    animateValue(document.getElementById('fee-balance-value'), newBal, 1000, 'TZS ');
    showToast('Balance calculated!');
});

// Control Number Generator
document.getElementById('gen-control-btn').addEventListener('click', () => {
    const amt = parseFloat(document.getElementById('control-amount').value);
    if (!amt || amt < 1000) return showToast('Enter valid amount (min TZS 1,000)', 'error');
    const reg = DB.getCurrentUser();
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const ctrl = `IAA-${today}-${Math.floor(100000 + Math.random() * 900000)}`;
    const box = document.getElementById('control-display');
    box.classList.remove('hidden');
    box.innerHTML = `Control Number: <strong style="font-size:18px;">${ctrl}</strong><br><small style="color:var(--text-dim);">Amount: TZS ${amt.toLocaleString()} · Valid Today</small>`;
    const users = DB.getUsers();
    if (!users[reg].controlNumbers) users[reg].controlNumbers = [];
    users[reg].controlNumbers.push({ ctrl, amt, date: today });
    DB.saveUsers(users);
    showToast('Control Number generated!');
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
    if (user.password !== oldP) return showToast('Old password wrong!', 'error');
    if (newP !== retP) return showToast('Passwords do not match!', 'error');
    if (newP.length < 6) return showToast('Min 6 characters!', 'error');
    user.password = newP;
    DB.saveUsers(users);
    showToast('Password changed!');
    document.getElementById('password-form').reset();
});

// ================= ADMIN =================
const adminModal = document.getElementById('admin-modal');
let clickCount = 0;
document.getElementById('auth-logo').addEventListener('click', () => {
    clickCount++;
    if (clickCount === 5) { adminModal.classList.remove('hidden'); clickCount = 0; }
    setTimeout(() => { clickCount = 0; }, 1500);
});
document.getElementById('admin-trigger').addEventListener('click', () => adminModal.classList.remove('hidden'));
document.getElementById('close-admin-modal').addEventListener('click', () => adminModal.classList.add('hidden'));

document.getElementById('admin-login-btn').addEventListener('click', () => {
    if (document.getElementById('admin-pass-input').value !== ADMIN_PASS) return showToast('Wrong Admin Password!', 'error');
    document.getElementById('admin-login-box').classList.add('hidden');
    document.getElementById('admin-workspace').classList.remove('hidden');
    populateAdminStudents();
});

function populateAdminStudents() {
    const users = DB.getUsers();
    const select = document.getElementById('admin-student-select');
    const keys = Object.keys(users);
    select.innerHTML = keys.length
        ? keys.map(r => `<option value="${r}">${r} ${users[r].profile.name ? '- ' + formatName(users[r].profile.name) : ''}</option>`).join('')
        : '<option value="">No students yet</option>';
    const first = select.value;
    if (first) renderAdminPendingModules(first);
}
document.getElementById('admin-student-select').addEventListener('change', (e) => {
    renderAdminPendingModules(e.target.value);
    renderAdminResultsList(e.target.value);
});

function renderAdminPendingModules(reg) {
    const users = DB.getUsers();
    const box = document.getElementById('admin-pending-modules');
    if (!users[reg] || !users[reg].modules || !users[reg].modules.length) {
        box.innerHTML = '<p class="empty-state">No modules submitted by student.</p>';
        return;
    }
    box.innerHTML = users[reg].modules.map(m => `<div class="course-module-badge"><span>${m}</span></div>`).join('');
}
document.getElementById('admin-confirm-modules-btn').addEventListener('click', () => {
    const reg = document.getElementById('admin-student-select').value;
    const users = DB.getUsers();
    if (!users[reg] || !users[reg].modules.length) return showToast('No modules to confirm!', 'error');
    users[reg].confirmedModules = [...users[reg].modules];
    DB.saveUsers(users);
    showToast('Modules confirmed and sent to student!');
    renderAdminPendingModules(reg);
});

// College Status
document.getElementById('admin-set-status-btn').addEventListener('click', () => {
    const title = document.getElementById('admin-college-title').value.trim();
    const msg = document.getElementById('admin-college-msg').value.trim();
    if (!title || !msg) return showToast('Fill title & message!', 'error');
    DB.setCollegeStatus({ title, msg });
    showToast('Status set for all students!');
});
document.getElementById('admin-clear-status-btn').addEventListener('click', () => {
    DB.clearCollegeStatus();
    document.getElementById('admin-college-title').value = '';
    document.getElementById('admin-college-msg').value = '';
    showToast('Status cleared!', 'info');
});

// Results
document.getElementById('admin-add-result-btn').addEventListener('click', () => {
    const reg = document.getElementById('admin-student-select').value;
    const name = document.getElementById('admin-module-name').value.trim();
    const grade = document.getElementById('admin-module-grade').value.trim().toUpperCase();
    const credits = parseFloat(document.getElementById('admin-module-credits').value);
    if (!reg || !name || !grade || !credits) return showToast('Fill all fields!', 'error');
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
        `<div class="gpa-row-item"><span>${r.name} (${r.credits} cr) - ${r.grade}</span><button onclick="adminDelResult('${reg}',${i})" style="background:none;border:none;color:var(--danger);font-size:15px;"><i class="fa-solid fa-trash"></i></button></div>`
    ).join('');
}
window.adminDelResult = function(reg, i) {
    const users = DB.getUsers();
    users[reg].results.splice(i, 1);
    DB.saveUsers(users);
    renderAdminResultsList(reg);
    showToast('Result deleted!', 'error');
};

// Fee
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

// Announcements
document.getElementById('admin-add-announcement-btn').addEventListener('click', () => {
    const reg = document.getElementById('admin-student-select').value;
    const msg = document.getElementById('admin-announcement').value.trim();
    if (!reg || !msg) return showToast('Write announcement!', 'error');
    const users = DB.getUsers();
    users[reg].announcements.push(msg);
    DB.saveUsers(users);
    showToast(`Sent to ${reg}`);
    document.getElementById('admin-announcement').value = '';
});
document.getElementById('admin-global-announcement-btn').addEventListener('click', () => {
    const msg = document.getElementById('admin-announcement').value.trim();
    if (!msg) return showToast('Write announcement!', 'error');
    const users = DB.getUsers();
    Object.keys(users).forEach(r => users[r].announcements.push(msg));
    DB.saveUsers(users);
    showToast('Sent to ALL students!');
    document.getElementById('admin-announcement').value = '';
});
document.getElementById('admin-delete-announcement-btn').addEventListener('click', () => {
    const reg = document.getElementById('admin-student-select').value;
    const users = DB.getUsers();
    if (!users[reg]) return;
    users[reg].announcements = [];
    DB.saveUsers(users);
    showToast('Cleared!', 'error');
});
document.getElementById('admin-delete-student-btn').addEventListener('click', () => {
    const reg = document.getElementById('admin-student-select').value;
    if (!reg) return showToast('Select student!', 'error');
    if (!confirm(`Delete ${reg}?`)) return;
    const users = DB.getUsers();
    delete users[reg];
    DB.saveUsers(users);
    populateAdminStudents();
    showToast(`Deleted ${reg}!`, 'error');
});

// ================= NAVIGATION =================
document.querySelectorAll('.nav-item, .bottom-nav-item, .bottom-nav-fab, .chip').forEach(item => {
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
        vibrate(12);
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

// ================= THEME MODAL =================
const themeModal = document.getElementById('theme-modal');
document.getElementById('open-theme-modal-btn').addEventListener('click', () => themeModal.classList.remove('hidden'));
document.getElementById('mobile-theme-toggle').addEventListener('click', () => themeModal.classList.remove('hidden'));
document.getElementById('close-theme-modal').addEventListener('click', () => themeModal.classList.add('hidden'));

document.querySelectorAll('.theme-card').forEach(card => {
    card.addEventListener('click', () => {
        const theme = card.getAttribute('data-theme');
        document.body.className = theme;
        if (!document.getElementById('dark-mode-toggle').checked) document.body.classList.add('light-mode');
        localStorage.setItem('iaa_theme', theme);
        document.querySelectorAll('.theme-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        showToast('Theme changed!', 'info');
        themeModal.classList.add('hidden');
    });
});

document.getElementById('dark-mode-toggle').addEventListener('change', (e) => {
    document.body.classList.toggle('light-mode', !e.target.checked);
    localStorage.setItem('iaa_dark', e.target.checked);
});
document.getElementById('auth-theme-toggle').addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
});

// ================= LANGUAGE =================
const translations = {
    en: { sys_title: "IAA SMART PORTAL", sys_sub: "Institute of Accountancy Arusha", username: "Reg Number", password: "Password", signin: "Sign In", logout: "Sign Out", nav_home: "Home", nav_profile: "Profile", nav_results: "Results", nav_payment: "Payment", nav_settings: "Settings", announcements: "Announcements", save: "Save Profile" },
    sw: { sys_title: "MFUMO WA WANAFUNZI IAA", sys_sub: "Taasisi ya Uhasibu Arusha", username: "Namba ya Usajili", password: "Neno la Siri", signin: "Ingia", logout: "Toka", nav_home: "Nyumbani", nav_profile: "Wasifu", nav_results: "Matokeo", nav_payment: "Malipo", nav_settings: "Mipangilio", announcements: "Matangazo", save: "Hifadhi Wasifu" }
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
        showToast(lang === 'sw' ? 'Lugha imebadilishwa!' : 'Language changed!', 'info');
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
    // Register Service Worker (PWA)
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(() => {});
    }
})();