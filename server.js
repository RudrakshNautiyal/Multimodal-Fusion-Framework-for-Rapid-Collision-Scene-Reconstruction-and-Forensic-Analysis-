require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = Number(process.env.PORT || 5173);
const JWT_SECRET = process.env.JWT_SECRET || 'development-only-change-me';
const MONGODB_URI = process.env.MONGODB_URI;
let connectionPromise;
const users = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
}));

app.use(express.json());
app.use(cookieParser());
app.use(express.static(__dirname));

function publicUser(user) { return { id: user._id.toString(), name: user.name, email: user.email }; }
function setSession(response, user) {
  const token = jwt.sign({ sub: user._id.toString(), email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  response.cookie('crashtwin_session', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
}
function readSession(request) {
  try { return jwt.verify(request.cookies.crashtwin_session, JWT_SECRET); } catch { return null; }
}
async function ensureDatabase() {
  if (mongoose.connection.readyState === 1) return true;
  if (!MONGODB_URI) return false;
  try { connectionPromise ||= mongoose.connect(MONGODB_URI); await connectionPromise; return true; }
  catch (error) { console.error('MongoDB connection failed:', error.message); connectionPromise = null; return false; }
}

app.post('/api/auth/register', async (request, response) => {
  try {
    if (!(await ensureDatabase())) return response.status(503).json({ message: 'MongoDB is not connected. Start MongoDB and try again.' });
    const { name, email, password } = request.body;
    if (!name || !email || !password || password.length < 8) return response.status(400).json({ message: 'Name, email, and a password of at least 8 characters are required.' });
    const existing = await users.findOne({ email: email.toLowerCase() });
    if (existing) return response.status(409).json({ message: 'An account with this email already exists.' });
    const user = await users.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
    setSession(response, user); response.status(201).json({ user: publicUser(user) });
  } catch (error) { response.status(500).json({ message: 'Could not create the account.' }); }
});

app.post('/api/auth/login', async (request, response) => {
  try {
    if (!(await ensureDatabase())) return response.status(503).json({ message: 'MongoDB is not connected. Start MongoDB and try again.' });
    const { email, password } = request.body;
    const user = await users.findOne({ email: String(email || '').toLowerCase() });
    if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) return response.status(401).json({ message: 'Invalid email or password.' });
    setSession(response, user); response.json({ user: publicUser(user) });
  } catch { response.status(500).json({ message: 'Could not sign in.' }); }
});


app.get('/api/auth/me', async (request, response) => {
  const session = readSession(request);
  if (!session || !(await ensureDatabase())) return response.status(401).json({ message: 'Not authenticated.' });
  const user = await users.findById(session.sub);
  if (!user) return response.status(401).json({ message: 'Session expired.' });
  response.json({ user: publicUser(user) });
});

app.post('/api/auth/logout', (request, response) => { response.clearCookie('crashtwin_session'); response.status(204).end(); });
app.get('*', (request, response) => response.sendFile(path.join(__dirname, 'index.html')));

async function start() {
  if (MONGODB_URI) {
    try { await ensureDatabase(); console.log('MongoDB connected'); }
    catch (error) { console.error('MongoDB connection failed:', error.message); }
  } else console.warn('MONGODB_URI is not set. Authentication requires MongoDB.');
  app.listen(PORT, () => console.log(`CrashTwin3D running at http://localhost:${PORT}`));
}

if (require.main === module) start();
module.exports = app;
