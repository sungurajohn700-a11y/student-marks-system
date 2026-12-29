// ================= STATE =================
let expr = '';
let res = '0';
let mem = 0;
let angleMode = 'DEG';
let history = JSON.parse(localStorage.getItem('su_calc_hist') || '[]');
let budget = JSON.parse(localStorage.getItem('su_budget') || '{"balance":0,"expenses":[],"history":[]}');
let tempPhoto = '';
let vaultPass = localStorage.getItem('su_vault_pass') || 'director001';
let vaultFiles = JSON.parse(localStorage.getItem('su_vault_files') || '[]');
let tapTimers = {};
let secretKbInput = '';
let shiftOn = false;

// ================= HELPERS =================
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2000); }
function vib(ms = 10) { if (navigator.vibrate) navigator.vibrate(ms); }
function fmt(n) { return 'TSh ' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 }); }
function updateClock() { document.getElementById('clock').textContent = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }); }
setInterval(updateClock, 1000); updateClock();
setTimeout(() => { document.getElementById('splash').style.display = 'none'; document.getElementById('app').classList.remove('hidden'); renderHome(); }, 2500);

// Sound
let audioCtx;
function sound(type) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    if (type === 'click') {
      o.type = 'square'; o.frequency.setValueAtTime(750, audioCtx.currentTime);
      o.frequency.exponentialRampToValueAtTime(280, audioCtx.currentTime + 0.04);
      g.gain.setValueAtTime(0.07, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
      o.start(); o.stop(audioCtx.currentTime + 0.05);
    } else if (type === 'eq') {
      o.type = 'sine'; o.frequency.setValueAtTime(480, audioCtx.currentTime);
      o.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
      g.gain.setValueAtTime(0.09, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
      o.start(); o.stop(audioCtx.currentTime + 0.2);
    }
  } catch (e) {}
}

// Navigation
const titles = { 'view-home':'Dashboard','view-calc':'Calculator','view-budget':'Daily Budget','view-scanner':'Scanner','view-history':'History','view-vault':'Secret Vault' };
function switchView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.getElementById('headerTitle').textContent = titles[id] || 'SU Calculator';
  document.getElementById('backBtn').classList.toggle('hidden', id === 'view-home');
  document.querySelectorAll('.bn-item').forEach(b => b.classList.toggle('active', b.dataset.view === id));
  if (id === 'view-calc') animateKeys();
  if (id === 'view-scanner') startCamera();
  if (id === 'view-budget') renderBudget();
  if (id === 'view-history') renderCalcHistory();
  if (id === 'view-vault') renderVault();
  if (id === 'view-home') renderHome();
}
document.querySelectorAll('[data-view]').forEach(el => el.addEventListener('click', () => { vib(8); sound('click'); switchView(el.dataset.view); }));
document.getElementById('backBtn').addEventListener('click', () => switchView('view-home'));

function animateKeys() {
  document.querySelectorAll('#keypadBasic .key, #keypadSci .key').forEach((k, i) => {
    k.style.animation = 'none'; void k.offsetWidth;
    k.style.animation = `keyDrop 0.45s cubic-bezier(0.34,1.56,0.64,1) ${i * 0.02}s backwards`;
  });
}

// Calculator Engine
function safeEval(s) {
  try {
    let e = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
      .replace(/π/g, Math.PI.toString()).replace(/τ/g, (Math.PI*2).toString())
      .replace(/φ/g, '1.618033988749895').replace(/∞/g, 'Infinity');
    e = e.replace(/(\d+(\.\d+)?)\s*%/g, '($1/100)');
    if (angleMode === 'DEG') {
      e = e.replace(/sin\(/g, 'Math.sin(deg(').replace(/cos\(/g, 'Math.cos(deg(').replace(/tan\(/g, 'Math.tan(deg(');
      e = e.replace(/asin\(/g, 'rad(Math.asin(').replace(/acos\(/g, 'rad(Math.acos(').replace(/atan\(/g, 'rad(Math.atan(');
      e = e.replace(/deg\(([^)]+)\)/g, '($1)*Math.PI/180');
      e = e.replace(/rad\(([^)]+)\)/g, '($1)*180/Math.PI');
    } else {
      e = e.replace(/sin\(/g, 'Math.sin(').replace(/cos\(/g, 'Math.cos(').replace(/tan\(/g, 'Math.tan(');
      e = e.replace(/asin\(/g, 'Math.asin(').replace(/acos\(/g, 'Math.acos(').replace(/atan\(/g, 'Math.atan(');
    }
    e = e.replace(/sinh\(/g, 'Math.sinh(').replace(/cosh\(/g, 'Math.cosh(').replace(/tanh\(/g, 'Math.tanh(');
    e = e.replace(/log₂\(/g, 'Math.log2(').replace(/log\(/g, 'Math.log10(').replace(/ln\(/g, 'Math.log(');
    e = e.replace(/10ˣ\(/g, 'Math.pow(10,').replace(/eˣ\(/g, 'Math.exp(');
    e = e.replace(/√\(/g, 'Math.sqrt(').replace(/√(\d+(\.\d+)?)/g, 'Math.sqrt($1)');
    e = e.replace(/∛\(/g, 'Math.cbrt(').replace(/∛(\d+(\.\d+)?)/g, 'Math.cbrt($1)');
    e = e.replace(/(\d+(\.\d+)?)²/g, '($1**2)').replace(/(\d+(\.\d+)?)³/g, '($1**3)');
    e = e.replace(/\^/g, '**');
    e = e.replace(/abs\(/g, 'Math.abs(').replace(/round\(/g, 'Math.round(');
    e = e.replace(/(\d)\s*\(/g, '$1*(').replace(/\)\s*(\d)/g, ')*$1');
    if (/^[0-9+\-*/(). ]+$/.test(e)) {
      const r = eval(`Decimal(${e.replace(/(\d+\.?\d*)/g, '"$1"')}).toString()`);
      return parseFloat(r);
    }
    const r = Function('"use strict"; return (' + e + ')')();
    if (!isFinite(r)) throw new Error();
    return r;
  } catch (err) { return 'Error'; }
}

function updateCalcUI() {
  document.getElementById('calcExpr').textContent = expr || '0';
  document.getElementById('calcRes').textContent = res;
  document.getElementById('calcAngle').textContent = angleMode;
  document.getElementById('calcMem').textContent = 'M: ' + mem;
}

// Multi-tap
function handleMultiTap(btn) {
  const keys = btn.dataset.keys.split(',');
  const id = btn.dataset.keys;
  if (!tapTimers[id]) tapTimers[id] = { count: 0, timer: null };
  tapTimers[id].count++;
  const key = keys[(tapTimers[id].count - 1) % keys.length];
  btn.textContent = key;
  btn.classList.remove('tap2','tap3');
  if (tapTimers[id].count === 2) btn.classList.add('tap2');
  if (tapTimers[id].count === 3) btn.classList.add('tap3');
  clearTimeout(tapTimers[id].timer);
  tapTimers[id].timer = setTimeout(() => {
    commitSciKey(key);
    tapTimers[id].count = 0;
    btn.textContent = keys[0];
    btn.classList.remove('tap2','tap3');
  }, 650);
}

function commitSciKey(key) {
  sound('click'); vib(8);
  if (['π','τ','φ','e','∞','ANS','LAST'].includes(key)) expr += key;
  else if (key === 'x²') expr += '²';
  else if (key === 'x³') expr += '³';
  else if (key === 'xʸ') expr += '^';
  else if (key === '√') expr += '√(';
  else if (key === '∛') expr += '∛(';
  else if (key === 'ⁿ√') expr += '√(';
  else if (key === '1/x') expr += '1/(';
  else if (['sin','cos','tan','asin','acos','atan','sinh','cosh','tanh'].includes(key)) expr += key + '(';
  else if (['log','ln','log₂','10ˣ','eˣ'].includes(key)) expr += key + '(';
  else if (['abs','round'].includes(key)) expr += key + '(';
  else if (key === 'MC') mem = 0;
  else if (key === 'MR') expr += mem;
  else if (key === 'M+') mem += parseFloat(res) || 0;
  else if (key === 'M−') mem -= parseFloat(res) || 0;
  else if (key === 'MS') mem = parseFloat(res) || 0;
  else if (key === 'MV') expr += mem;
  else expr += key;
  updateCalcUI();
}

// Press
function press(act, val) {
  vib(8);
  if (act === 'num') { sound('click'); expr += val; }
  else if (act === 'dot') { sound('click'); if (!expr.endsWith('.')) expr += '.'; }
  else if (act === 'op') { sound('click'); expr += val; }
  else if (act === 'clear') { sound('click'); expr = ''; res = '0'; }
  else if (act === 'back') { sound('click'); expr = expr.slice(0, -1); }
  else if (act === 'paren') { sound('click'); const o = (expr.match(/\(/g)||[]).length, c = (expr.match(/\)/g)||[]).length; expr += (o>c)?')':'('; }
  else if (act === 'angle') { vib(10); angleMode = angleMode === 'DEG' ? 'RAD' : 'DEG'; document.getElementById('angleBtn').textContent = angleMode; }
  else if (act === 'fact') { sound('click'); const n = parseInt(expr) || 0; if (n < 0 || n > 170) { toast('n! haiwezi'); return; } let f = 1; for (let i = 2; i <= n; i++) f *= i; expr = String(f); }
  else if (act === 'percent') { sound('click'); expr += '%'; }
  else if (act === 'equals') {
    sound('eq');
    if (!expr) return;
    if (expr === vaultPass) { expr = ''; res = '0'; updateCalcUI(); switchView('view-vault'); toast('Vault imefunguka 🔓'); return; }
    if (expr === '*700*') { document.body.innerHTML = '<div style="position:fixed;inset:0;background:#050507;display:flex;align-items:center;justify-content:center;color:#FF5500;font-size:28px;font-weight:800;">Closing...</div>'; setTimeout(() => window.close(), 1500); return; }
    if (expr.toLowerCase() === 'oliver') { showOliver(); expr = ''; res = '0'; return; }
    const r = safeEval(expr);
    if (r === 'Error') { res = 'Error'; toast('Hesabu si sahihi'); return; }
    res = String(r);
    history.unshift({ expr, res, time: Date.now() });
    if (history.length > 100) history.pop();
    localStorage.setItem('su_calc_hist', JSON.stringify(history));
    expr = res;
    toast('Jibu: ' + res);
  }
  updateCalcUI();
}

document.querySelectorAll('.key').forEach(k => {
  k.addEventListener('click', () => {
    if (k.classList.contains('multi')) handleMultiTap(k);
    else press(k.dataset.act, k.dataset.val);
  });
});

document.querySelectorAll('.calc-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    if (tab.id === 'secretKbBtn') { toggleSecretKb(); return; }
    document.querySelectorAll('.calc-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const m = tab.dataset.mode;
    document.getElementById('keypadBasic').classList.toggle('hidden', m !== 'basic');
    document.getElementById('keypadSci').classList.toggle('hidden', m !== 'sci');
    document.getElementById('secretKeyboard').classList.add('hidden');
    animateKeys();
  });
});

// ================= INLINE SECRET KEYBOARD =================
function toggleSecretKb() {
  const kb = document.getElementById('secretKeyboard');
  const basic = document.getElementById('keypadBasic');
  const sci = document.getElementById('keypadSci');
  if (kb.classList.contains('hidden')) {
    kb.classList.remove('hidden');
    basic.classList.add('hidden');
    sci.classList.add('hidden');
    document.getElementById('calcSecret').style.display = 'inline-block';
    secretKbInput = '';
    document.getElementById('skbDisplay').textContent = '_';
    document.getElementById('calcExpr').textContent = '_';
  } else {
    kb.classList.add('hidden');
    basic.classList.remove('hidden');
    document.getElementById('calcSecret').style.display = 'none';
    expr = '';
    updateCalcUI();
  }
}

document.getElementById('skbClose').addEventListener('click', () => {
  document.getElementById('secretKeyboard').classList.add('hidden');
  document.getElementById('keypadBasic').classList.remove('hidden');
  document.getElementById('calcSecret').style.display = 'none';
  expr = ''; updateCalcUI();
});

document.getElementById('skbShift').addEventListener('click', () => {
  shiftOn = !shiftOn;
  document.getElementById('skbShift').classList.toggle('active', shiftOn);
  document.querySelectorAll('.skb-letter').forEach(btn => {
    if (shiftOn) { btn.textContent = btn.dataset.k.toUpperCase(); btn.classList.add('upper'); }
    else { btn.textContent = btn.dataset.k; btn.classList.remove('upper'); }
  });
});

document.querySelectorAll('.skb-key').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.id === 'skbBack') { secretKbInput = secretKbInput.slice(0, -1); }
    else if (btn.id === 'skbClear') { secretKbInput = ''; }
    else if (btn.id === 'skbEnter') {
      if (secretKbInput === vaultPass) {
        document.getElementById('secretKeyboard').classList.add('hidden');
        document.getElementById('calcSecret').style.display = 'none';
        expr = ''; updateCalcUI();
        switchView('view-vault'); toast('Vault imefunguka 🔓');
      } else if (secretKbInput.toLowerCase() === 'oliver') {
        document.getElementById('secretKeyboard').classList.add('hidden');
        document.getElementById('calcSecret').style.display = 'none';
        showOliver();
      } else if (secretKbInput === '*700*') {
        document.body.innerHTML = '<div style="position:fixed;inset:0;background:#050507;display:flex;align-items:center;justify-content:center;color:#FF5500;font-size:28px;font-weight:800;">Closing...</div>';
        setTimeout(() => window.close(), 1500);
      } else {
        toast('Password si sahihi');
        secretKbInput = '';
      }
      return;
    }
    else if (btn.id === 'skbShift') { return; }
    else if (btn.dataset.k) {
      let c = btn.dataset.k;
      if (shiftOn && /^[a-z]$/.test(c)) c = c.toUpperCase();
      secretKbInput += c;
    }
    document.getElementById('skbDisplay').textContent = secretKbInput || '_';
    document.getElementById('calcExpr').textContent = secretKbInput || '_';
  });
});

// ================= OLIVER ROMANTIC =================
function showOliver() {
  const overlay = document.getElementById('oliverOverlay');
  overlay.classList.remove('hidden');
  const hearts = document.getElementById('oliverHearts');
  const flowers = document.getElementById('oliverFlowers');
  hearts.innerHTML = ''; flowers.innerHTML = '';
  // Hearts
  for (let i = 0; i < 30; i++) {
    const h = document.createElement('div');
    h.className = 'oliver-heart';
    h.textContent = ['💖','❤️','💕','💗','💓','💞','💘','💝'][Math.floor(Math.random()*8)];
    h.style.left = Math.random()*100 + '%';
    h.style.animationDelay = (Math.random()*5) + 's';
    h.style.animationDuration = (4 + Math.random()*4) + 's';
    hearts.appendChild(h);
  }
  // Flowers
  for (let i = 0; i < 25; i++) {
    const f = document.createElement('div');
    f.className = 'flower';
    f.textContent = ['🌸','🌹','🌺','🌷','💐','🏵️','🌼'][Math.floor(Math.random()*7)];
    f.style.left = Math.random()*100 + '%';
    f.style.animationDelay = (Math.random()*6) + 's';
    f.style.animationDuration = (6 + Math.random()*4) + 's';
    flowers.appendChild(f);
  }
  const quotes = [
    'You are the light of my world, Oliver 💖',
    'Every moment with you is pure magic ✨',
    'My heart beats only for you, Oliver ❤️',
    'You make my world brighter just by existing 🌹',
    'I love you more than words can say 💕',
    'Forever & Always — from Sungura with love 💌',
    'Happy Lovers Day, my Oliver 💝'
  ];
  document.getElementById('oliverQuote').textContent = quotes[Math.floor(Math.random()*quotes.length)];
  // Romantic chime
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination);
      o.type = 'sine'; o.frequency.setValueAtTime(freq, audioCtx.currentTime + i*0.18);
      g.gain.setValueAtTime(0.1, audioCtx.currentTime + i*0.18);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i*0.18 + 0.5);
      o.start(audioCtx.currentTime + i*0.18); o.stop(audioCtx.currentTime + i*0.18 + 0.5);
    });
  } catch (e) {}
}
document.getElementById('oliverClose').addEventListener('click', () => document.getElementById('oliverOverlay').classList.add('hidden'));

// ================= HOME =================
function renderHome() {
  const bars = document.getElementById('barChart');
  const week = [3, 6, 4, 8, 5, 9, 7];
  bars.innerHTML = week.map(v => `<div class="bar" style="height:${v * 8}px"></div>`).join('');
  const pct = Math.min(100, history.length * 5 + 20);
  document.getElementById('ringPercent').textContent = pct + '%';
  document.getElementById('ringFg').style.strokeDashoffset = 251 - (251 * pct / 100);
  document.getElementById('homeHistoryPreview').textContent = history.length ? `${history[0].expr} = ${history[0].res}` : 'No calculations';
}

// ================= BUDGET =================
function renderBudget() {
  const balEl = document.getElementById('budgetBalance');
  balEl.textContent = fmt(budget.balance);
  balEl.classList.toggle('negative', budget.balance < 0);
  const el = document.getElementById('expenseList');
  if (!budget.expenses.length) el.innerHTML = '<p class="empty-state">No expenses yet.</p>';
  else el.innerHTML = budget.expenses.map((e, i) => `
    <div class="expense-item">
      ${e.photo ? `<img src="${e.photo}" class="ei-photo">` : `<div class="ei-photo" style="display:flex;align-items:center;justify-content:center;background:var(--black-3);color:var(--white-dim);"><i class="fa-solid fa-receipt"></i></div>`}
      <div class="ei-info"><strong>${e.name}</strong><span>${new Date(e.time).toLocaleString('sw-TZ', { dateStyle:'medium', timeStyle:'short' })}</span></div>
      <span class="ei-amount ${e.amount > 0 ? '' : 'negative'}">${fmt(e.amount)}</span>
      <button class="ei-delete" onclick="deleteExpense(${i})"><i class="fa-solid fa-trash"></i></button>
    </div>
  `).join('');
  const pg = document.getElementById('photoGrid');
  const photos = budget.expenses.filter(e => e.photo);
  if (!photos.length) pg.innerHTML = '<p class="empty-state">No photos yet.</p>';
  else pg.innerHTML = photos.map(p => `<div class="pg-item"><img src="${p.photo}"><div class="pg-label">${p.name}</div></div>`).join('');
  const bh = document.getElementById('budgetHistory');
  if (!budget.history.length) bh.innerHTML = '<p class="empty-state">No history.</p>';
  else bh.innerHTML = budget.history.slice(-30).reverse().map((h, idx) => `
    <div class="expense-item">
      <div class="ei-info"><strong>${h.action}</strong><span>${new Date(h.time).toLocaleString('sw-TZ', { dateStyle:'medium', timeStyle:'short' })}</span></div>
      <span class="ei-amount ${h.amount < 0 ? 'negative' : ''}">${fmt(h.amount)}</span>
      <button class="ei-delete" onclick="deleteBudgetHistory(${budget.history.length - 1 - idx})"><i class="fa-solid fa-trash"></i></button>
    </div>
  `).join('');
}
window.deleteExpense = i => { const e = budget.expenses[i]; budget.balance += e.amount; budget.expenses.splice(i, 1); budget.history.push({ action: `Refund ${e.name}`, amount: e.amount, time: Date.now() }); saveBudgetData(); toast('Expense imefutwa'); };
window.deleteBudgetHistory = i => { budget.history.splice(i, 1); saveBudgetData(); toast('History imefutwa'); };
document.getElementById('clearBudgetHistory').addEventListener('click', () => { if (!confirm('Futa history yote ya budget?')) return; budget.history = []; saveBudgetData(); toast('History yote imefutwa'); });
function saveBudgetData() { localStorage.setItem('su_budget', JSON.stringify(budget)); renderBudget(); renderHome(); }

document.getElementById('setBudgetBtn').addEventListener('click', () => { document.getElementById('budgetInput').value = budget.balance; document.getElementById('modalBudget').classList.remove('hidden'); });
document.getElementById('cancelBudget').addEventListener('click', () => document.getElementById('modalBudget').classList.add('hidden'));
document.getElementById('saveBudget').addEventListener('click', () => { const v = parseFloat(document.getElementById('budgetInput').value); if (isNaN(v)) return toast('Weka namba sahihi'); budget.balance = v; budget.history.push({ action: 'Set Balance', amount: v, time: Date.now() }); saveBudgetData(); document.getElementById('modalBudget').classList.add('hidden'); toast('Balance imewekwa: ' + fmt(v)); });
document.getElementById('addItemBtn').addEventListener('click', () => { document.getElementById('expenseName').value = ''; document.getElementById('expenseAmount').value = ''; document.getElementById('expensePhotoPreview').innerHTML = ''; tempPhoto = ''; document.getElementById('modalExpense').classList.remove('hidden'); });
document.getElementById('cancelExpense').addEventListener('click', () => document.getElementById('modalExpense').classList.add('hidden'));
document.getElementById('expensePhoto').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = ev => { tempPhoto = ev.target.result; document.getElementById('expensePhotoPreview').innerHTML = `<img src="${tempPhoto}">`; }; r.readAsDataURL(f); });
document.getElementById('saveExpense').addEventListener('click', () => { const name = document.getElementById('expenseName').value.trim() || 'Expense'; const amt = parseFloat(document.getElementById('expenseAmount').value); if (isNaN(amt) || amt <= 0) return toast('Weka kiasi sahihi'); budget.balance -= amt; budget.expenses.push({ name, amount: amt, photo: tempPhoto, time: Date.now() }); budget.history.push({ action: `Spent on ${name}`, amount: -amt, time: Date.now() }); saveBudgetData(); document.getElementById('modalExpense').classList.add('hidden'); if (budget.balance < 0) toast('⚠️ Balance negative!'); else toast('Expense imeongezwa'); });
document.querySelectorAll('.btab').forEach(b => { b.addEventListener('click', () => { document.querySelectorAll('.btab').forEach(x => x.classList.remove('active')); b.classList.add('active'); document.querySelectorAll('.btab-content').forEach(x => x.classList.remove('active')); document.getElementById('btab-' + b.dataset.btab).classList.add('active'); }); });

// ================= SCANNER =================
let stream;
async function startCamera() { try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); document.getElementById('camFeed').srcObject = stream; } catch (e) { toast('Kamera haipatikani'); } }
document.getElementById('scanBtn').addEventListener('click', async () => {
  const v = document.getElementById('camFeed'), c = document.getElementById('camCanvas');
  c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
  document.getElementById('scanInfo').textContent = 'Inasoma...';
  try {
    const { data: { text } } = await Tesseract.recognize(c, 'eng');
    const clean = text.replace(/[^0-9+\-*/×÷().√²%πe^]/g, '').trim();
    document.getElementById('scanOutput').innerHTML = `📝 <strong>Imeonekana:</strong> ${clean || 'Hakuna'}`;
    if (clean) { expr = clean; res = String(safeEval(clean)); document.getElementById('scanToCalc').hidden = false; toast('Imepakuliwa!'); }
  } catch (e) { toast('Scanner imeshindwa'); }
  document.getElementById('scanInfo').textContent = 'Point at math text';
});
document.getElementById('scanToCalc').addEventListener('click', () => switchView('view-calc'));

// ================= HISTORY =================
function renderCalcHistory() { const el = document.getElementById('calcHistoryList'); if (!history.length) { el.innerHTML = '<p class="empty-state">No calculations yet.</p>'; return; } el.innerHTML = history.map((h, i) => `<div class="ch-item" onclick="useCalcHistory(${i})"><span class="ch-expr">${h.expr} =</span><span class="ch-res">${h.res}</span></div>`).join(''); }
window.useCalcHistory = i => { expr = history[i].expr; res = history[i].res; switchView('view-calc'); };
document.getElementById('clearCalcHistory').addEventListener('click', () => { history = []; localStorage.setItem('su_calc_hist', '[]'); renderCalcHistory(); toast('History imefutwa'); });

// ================= VAULT =================
function renderVault() { const el = document.getElementById('vaultGrid'); if (!vaultFiles.length) el.innerHTML = '<p class="empty-state">Vault is empty.</p>'; else el.innerHTML = vaultFiles.map((f, i) => `<div class="vault-item">${f.type.startsWith('video') ? `<video src="${f.data}" muted></video>` : `<img src="${f.data}">`}<button class="v-delete" onclick="deleteVaultFile(${i})"><i class="fa-solid fa-xmark"></i></button><button class="v-download" onclick="downloadVaultFile(${i})"><i class="fa-solid fa-download"></i></button></div>`).join(''); }
window.deleteVaultFile = i => { vaultFiles.splice(i, 1); localStorage.setItem('su_vault_files', JSON.stringify(vaultFiles)); renderVault(); toast('Imefutwa'); };
window.downloadVaultFile = i => { const f = vaultFiles[i]; const a = document.createElement('a'); a.href = f.data; a.download = f.name || 'file'; a.click(); toast('Imerudishwa kwenye simu'); };
document.getElementById('vaultUploadBtn').addEventListener('click', () => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*,video/*'; inp.multiple = true; inp.onchange = e => { Array.from(e.target.files).forEach(file => { const r = new FileReader(); r.onload = ev => { vaultFiles.push({ name: file.name, type: file.type, data: ev.target.result }); localStorage.setItem('su_vault_files', JSON.stringify(vaultFiles)); renderVault(); }; r.readAsDataURL(file); }); toast('Imepakiwa kwenye Vault'); }; inp.click(); });
document.getElementById('vaultChangePassBtn').addEventListener('click', () => { document.getElementById('newVaultPass').value = ''; document.getElementById('modalChangePass').classList.remove('hidden'); });
document.getElementById('cancelChangePass').addEventListener('click', () => document.getElementById('modalChangePass').classList.add('hidden'));
document.getElementById('saveChangePass').addEventListener('click', () => { const np = document.getElementById('newVaultPass').value.trim(); if (np.length < 4) return toast('Password fupi sana'); vaultPass = np; localStorage.setItem('su_vault_pass', vaultPass); document.getElementById('modalChangePass').classList.add('hidden'); toast('Password imebadilishwa'); });
document.getElementById('vaultLockBtn').addEventListener('click', () => { switchView('view-calc'); expr = ''; res = '0'; updateCalcUI(); toast('Vault imefungwa 🔒'); });

// Theme
document.getElementById('themeBtn').addEventListener('click', () => { document.body.classList.toggle('light'); vib(10); });

// Init
updateCalcUI(); renderHome(); renderBudget(); renderCalcHistory();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});