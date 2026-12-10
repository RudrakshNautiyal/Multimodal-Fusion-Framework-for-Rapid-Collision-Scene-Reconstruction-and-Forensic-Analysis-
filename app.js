const authScreen = document.querySelector('#auth-screen');
const workspaceShell = document.querySelector('#workspace-shell');
const authForm = document.querySelector('#auth-form');
const authError = document.querySelector('#auth-error');
const authSwitch = document.querySelector('#auth-switch');
const authSwitchCopy = document.querySelector('#auth-switch-copy');
const authTitle = document.querySelector('#auth-title');
const authSubtitle = document.querySelector('#auth-subtitle');
const authKicker = document.querySelector('#auth-kicker');
const authSubmitText = document.querySelector('#auth-submit-text');
let authMode = 'login';

function setAuthenticated(user) {
  authScreen.hidden = true;
  authScreen.classList.add('is-hidden');
  workspaceShell.classList.add('authenticated');
  const profileName = document.querySelector('.profile-button strong');
  if (profileName && user?.name) profileName.textContent = user.name;
}

function setAuthMode(mode) {
  authMode = mode;
  const register = mode === 'register';
  authTitle.textContent = register ? 'Create your account' : 'Welcome back';
  authKicker.textContent = register ? 'CREATE SECURE ACCESS' : 'SECURE WORKSPACE ACCESS';
  authSubtitle.textContent = register ? 'Set up your identity for the collision investigation workspace.' : 'Sign in to continue to your collision cases.';
  authSubmitText.textContent = register ? 'Create workspace account' : 'Sign in to workspace';
  authSwitchCopy.textContent = register ? 'Already have an account?' : 'New to CrashTwin3D?';
  authSwitch.textContent = register ? 'Sign in instead' : 'Create an account';
  const nameField = document.querySelector('#auth-name');
  if (register && !nameField) {
    const label = document.createElement('label'); label.className = 'field-label'; label.htmlFor = 'auth-name'; label.textContent = 'Full name';
    const input = document.createElement('input'); input.className = 'auth-input'; input.id = 'auth-name'; input.name = 'name'; input.type = 'text'; input.placeholder = 'Your name'; input.autocomplete = 'name'; input.required = true;
    authForm.insertBefore(input, document.querySelector('#auth-email')); authForm.insertBefore(label, input);
  } else if (!register && nameField) { nameField.previousElementSibling.remove(); nameField.remove(); }
  authError.textContent = '';
}

async function authenticate(payload) {
  const response = await fetch(`/api/auth/${authMode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(payload) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Unable to authenticate.');
  return data.user;
}

authSwitch.addEventListener('click', () => setAuthMode(authMode === 'login' ? 'register' : 'login'));
document.querySelector('.password-toggle').addEventListener('click', event => { const input = document.querySelector('#auth-password'); input.type = input.type === 'password' ? 'text' : 'password'; event.currentTarget.textContent = input.type === 'password' ? '◉' : '◌'; });
authForm.addEventListener('submit', async event => {
  event.preventDefault(); authError.textContent = ''; const submit = authForm.querySelector('.auth-submit'); submit.disabled = true;
  const formData = new FormData(authForm); const payload = Object.fromEntries(formData.entries());
  try { const user = await authenticate(payload); setAuthenticated(user); window.location.replace('/'); } catch (error) { authError.textContent = error.message.includes('Failed to fetch') ? 'API unavailable. Start the Node server and try again.' : error.message; } finally { submit.disabled = false; }
});
document.querySelector('#signout-button').addEventListener('click', async () => { try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }); } catch {} workspaceShell.classList.remove('authenticated'); authScreen.hidden = false; authScreen.classList.remove('is-hidden'); setAuthMode('login'); });

function applyTheme(theme) { document.body.classList.toggle('light-theme', theme === 'light'); document.querySelectorAll('.theme-toggle').forEach(button => { button.textContent = theme === 'light' ? '☾' : '☼'; button.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'); }); localStorage.setItem('crashtwin-theme', theme); }
document.querySelectorAll('.theme-toggle').forEach(button => button.addEventListener('click', () => applyTheme(document.body.classList.contains('light-theme') ? 'dark' : 'light')));
applyTheme(localStorage.getItem('crashtwin-theme') || 'dark');

fetch('/api/auth/me', { credentials: 'include' }).then(response => response.ok ? response.json() : null).then(data => { if (data?.user) setAuthenticated(data.user); }).catch(() => {});

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const views = {
  overview: 'Overview',
  evidence: 'Evidence intake',
  telemetry: 'IoT telemetry',
  reconstruction: '3D reconstruction',
  analysis: 'Forensic analysis',
  reports: 'Forensic reports',
  datasets: 'Dataset register'
};

function navigate(view) {
  $$('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.view === view));
  $$('.view-panel').forEach(panel => panel.classList.toggle('active-view', panel.dataset.panel === view));
  $('#breadcrumb-title').textContent = views[view] || 'Overview';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

$$('.nav-item').forEach(item => item.addEventListener('click', () => navigate(item.dataset.view)));
$$('[data-view-target]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.viewTarget)));
$('#open-intake').addEventListener('click', () => navigate('evidence'));

function showToast(title = 'Report queued', detail = 'Demo forensic report is being prepared.') {
  const toast = $('#toast');
  toast.querySelector('strong').textContent = title;
  toast.querySelector('small').textContent = detail;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 3500);
}

['#generate-report', '#report-button', '#report-button-secondary'].forEach(selector => {
  const button = $(selector);
  if (button) button.addEventListener('click', () => showToast());
});

const fileInput = $('#file-input');
$('#upload-button').addEventListener('click', () => fileInput.click());
$('.upload-zone .secondary-button').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', event => {
  const count = event.target.files.length;
  if (count) showToast(`${count} asset${count > 1 ? 's' : ''} added`, 'Evidence is ready for processing in this demo case.');
});

const uploadZone = $('#upload-zone');
['dragenter', 'dragover'].forEach(type => uploadZone.addEventListener(type, event => { event.preventDefault(); uploadZone.style.borderColor = '#62d4d7'; }));
['dragleave', 'drop'].forEach(type => uploadZone.addEventListener(type, event => { event.preventDefault(); uploadZone.style.borderColor = ''; }));
uploadZone.addEventListener('drop', event => {
  const count = event.dataTransfer.files.length;
  if (count) showToast(`${count} asset${count > 1 ? 's' : ''} added`, 'Evidence is ready for processing in this demo case.');
});

function setupCanvas(canvas, draw) {
  if (!canvas) return;
  const ratio = window.devicePixelRatio || 1;
  const bounds = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, bounds.width * ratio);
  canvas.height = Math.max(1, bounds.height * ratio);
  const context = canvas.getContext('2d');
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  draw(context, bounds.width, bounds.height);
}

function sceneDraw(context, width, height, mode = 'perspective') {
  context.clearRect(0, 0, width, height);
  context.fillStyle = '#0b1119';
  context.fillRect(0, 0, width, height);
  const horizon = mode === 'top' ? height * .32 : height * .57;
  context.strokeStyle = '#20303b';
  context.lineWidth = 1;
  for (let i = -10; i < 15; i++) {
    context.beginPath(); context.moveTo(width * .5 + i * 55, horizon); context.lineTo(width * .5 + i * 130, height); context.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const y = horizon + Math.pow(i / 8, 1.7) * (height - horizon);
    context.beginPath(); context.moveTo(0, y); context.lineTo(width, y); context.stroke();
  }
  const points = [];
  const seed = 814;
  for (let i = 0; i < 680; i++) {
    const n = Math.sin(i * 12.9898 + seed) * 43758.5453;
    const random = n - Math.floor(n);
    const x = width * .12 + random * width * .76;
    const y = horizon - 24 + ((i * 43) % (height * .38));
    const isDamage = mode === 'damage' && i % 10 < 3;
    points.push({ x, y, isDamage });
  }
  points.forEach(point => { context.fillStyle = point.isDamage ? '#e86969' : iColor(point.y, horizon); context.globalAlpha = point.isDamage ? .85 : .55; context.fillRect(point.x, point.y, 1.4, 1.4); });
  context.globalAlpha = 1;
  const carX = width * .43, carY = height * .51, carW = Math.min(width * .27, 245), carH = carW * .31;
  context.save(); context.translate(carX, carY); context.rotate(-.08);
  context.fillStyle = '#273c49'; context.strokeStyle = '#7bafb0'; context.lineWidth = 1.4;
  context.beginPath(); context.roundRect(-carW / 2, -carH / 2, carW, carH, 13); context.fill(); context.stroke();
  context.fillStyle = '#172831'; context.beginPath(); context.moveTo(-carW * .22, -carH * .45); context.lineTo(-carW * .05, -carH * .9); context.lineTo(carW * .24, -carH * .82); context.lineTo(carW * .37, -carH * .45); context.closePath(); context.fill(); context.stroke();
  context.fillStyle = '#0a1015'; [-.31, .31].forEach(x => { context.beginPath(); context.arc(carW * x, carH * .45, carH * .17, 0, Math.PI * 2); context.fill(); });
  context.strokeStyle = '#e86969'; context.globalAlpha = mode === 'damage' ? 1 : .75; context.lineWidth = 3; context.beginPath(); context.moveTo(carW * .24, -carH * .48); context.lineTo(carW * .5, -carH * .15); context.lineTo(carW * .45, carH * .3); context.stroke(); context.restore(); context.globalAlpha = 1;
  context.strokeStyle = '#62d4d7'; context.globalAlpha = .5; context.setLineDash([4, 5]); context.beginPath(); context.moveTo(width * .18, height * .74); context.lineTo(width * .76, height * .74); context.stroke(); context.setLineDash([]); context.globalAlpha = 1;
}
function iColor(y, horizon) { return y < horizon + 28 ? '#83a4aa' : '#62d4d7'; }

function telemetryDraw(canvas, detailed = false) {
  setupCanvas(canvas, (context, width, height) => {
    context.clearRect(0, 0, width, height); context.strokeStyle = '#23303d'; context.lineWidth = 1;
    const rows = detailed ? 5 : 4;
    for (let i = 1; i < rows; i++) { const y = height * i / rows; context.beginPath(); context.moveTo(0, y); context.lineTo(width, y); context.stroke(); }
    context.strokeStyle = '#f4a261'; context.setLineDash([4, 5]); context.beginPath(); context.moveTo(0, height * .28); context.lineTo(width, height * .28); context.stroke(); context.setLineDash([]);
    const points = 90, peakAt = detailed ? .71 : .72;
    context.beginPath();
    for (let i = 0; i <= points; i++) { const progress = i / points; let value = .82 + Math.sin(i * .65) * .03; if (progress > .55 && progress < .63) value += (progress - .55) * 1.2; if (progress >= .63 && progress <= .74) value = .9 - Math.abs(progress - peakAt) * 6.5; if (progress > .74) value = .86 + Math.sin(i * 1.1) * .03; const x = progress * width; const y = height * (1 - Math.min(1, value)); if (i === 0) context.moveTo(x, y); else context.lineTo(x, y); }
    context.strokeStyle = '#62d4d7'; context.lineWidth = detailed ? 2 : 1.7; context.stroke();
    context.lineTo(width, height); context.lineTo(0, height); context.closePath(); context.fillStyle = '#62d4d714'; context.fill();
    const peakX = width * peakAt, peakY = height * .08; context.fillStyle = '#f4a261'; context.beginPath(); context.arc(peakX, peakY, 4, 0, Math.PI * 2); context.fill();
  });
}

function renderCanvases() {
  setupCanvas($('#scene-canvas'), (context, width, height) => sceneDraw(context, width, height));
  setupCanvas($('#scene-detail-canvas'), (context, width, height) => sceneDraw(context, width, height));
  telemetryDraw($('#telemetry-canvas'));
  telemetryDraw($('#telemetry-detail-canvas'), true);
}

$$('.scene-control').forEach(button => button.addEventListener('click', event => {
  const mode = event.currentTarget.dataset.scene;
  $$('.scene-control').forEach(control => { if (control.dataset.scene === mode) control.classList.add('active'); else control.classList.remove('active'); });
  setupCanvas($('#scene-canvas'), (context, width, height) => sceneDraw(context, width, height, mode));
  setupCanvas($('#scene-detail-canvas'), (context, width, height) => sceneDraw(context, width, height, mode));
}));

$('.copy-button')?.addEventListener('click', event => { navigator.clipboard?.writeText($('pre').textContent); event.currentTarget.textContent = 'Copied'; window.setTimeout(() => event.currentTarget.textContent = 'Copy payload', 1800); });
window.addEventListener('resize', renderCanvases);
renderCanvases();
