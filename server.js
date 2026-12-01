// server.js - minimal backend for Parichay v3.   Run:  npm install express && node server.js
// Put the website files (index.html, build.html, view.html, *.css, *.js, logo.png) inside ./public
const express = require('express'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const app = express(); app.set('trust proxy', 1);
const PUBLIC = path.join(__dirname, 'public'), UPLOADS = path.join(__dirname, 'uploads'), DB_FILE = path.join(__dirname, 'data.json');
fs.mkdirSync(UPLOADS, {recursive: true});
const db = fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) : {users: {}};
const save = () => fs.writeFileSync(DB_FILE, JSON.stringify(db));      // swap for SQLite/MongoDB when traffic grows
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const NAME = /^[a-z0-9_-]{3,30}$/, BOT = /bot|crawl|spider|preview|slurp|facebookexternalhit/i;

// No registration: whoever holds the secret token created at first publish owns the username.
function owner(req, res, next){
  const u = db.users[req.params.u];
  if(!u || u.tokenHash !== sha(req.get('x-owner-token') || '')) return res.status(403).json({error: 'forbidden'});
  req.user = u; next();
}
app.post('/api/publish', express.json({limit: '1mb'}), (req, res) => {
  const {username, resume} = req.body || {};
  if(!NAME.test(username || '') || !resume || typeof resume !== 'object') return res.status(400).json({error: 'invalid'});
  const u = db.users[username];
  if(!u){
    const token = crypto.randomBytes(16).toString('hex');
    db.users[username] = {tokenHash: sha(token), resume, views: 0, lastView: null, day: '', seen: {}, video: null};
    save(); return res.json({ok: true, token});                      // token is returned once; the browser stores it
  }
  if(u.tokenHash !== sha(req.get('x-owner-token') || '')) return res.status(409).json({error: 'taken'});
  u.resume = resume; save(); res.json({ok: true});
});
app.get('/api/resume/:u', (req, res) => {
  const u = db.users[req.params.u]; if(!u) return res.status(404).json({error: 'not found'});
  res.json({resume: u.resume, video: u.video});
});
// Public page. Counts one view per visitor per day; bots ignored; raw IPs are never stored (only a daily hash).
app.get('/view/:u', (req, res) => {
  const u = db.users[req.params.u]; if(!u) return res.status(404).send('Resume not found');
  const ua = req.get('user-agent') || '', day = new Date().toISOString().slice(0, 10);
  if(!BOT.test(ua)){
    if(u.day !== day){ u.day = day; u.seen = {}; }
    const key = sha(req.ip + ua + day);
    if(!u.seen[key]){ u.seen[key] = 1; u.views++; u.lastView = Date.now(); save(); }
  }
  res.sendFile(path.join(PUBLIC, 'view.html'));
});
app.get('/api/stats/:u', owner, (req, res) => res.json({views: req.user.views, lastView: req.user.lastView}));
app.post('/api/video/:u', owner, express.raw({type: 'video/*', limit: '25mb'}), (req, res) => {
  if(!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({error: 'no video'});
  const file = req.params.u + (req.is('video/mp4') ? '.mp4' : '.webm');   // username already matched NAME, so no path tricks
  fs.writeFileSync(path.join(UPLOADS, file), req.body);
  req.user.video = '/uploads/' + file; save(); res.json({url: req.user.video});
});
app.use('/uploads', express.static(UPLOADS, {setHeaders: r => r.set('X-Content-Type-Options', 'nosniff')}));
app.use(express.static(PUBLIC));
app.listen(process.env.PORT || 3000, () => console.log('Parichay running on port ' + (process.env.PORT || 3000)));
