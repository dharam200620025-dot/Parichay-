const express = require('express');
const path = require('path');
const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

// Connects automatically to your Vercel Environment Variables
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'your-anon-key';
const supabase = createClient(supabaseUrl, supabaseKey);

// In-memory store for published profiles & view stats
const publishedStore = {};
const publicDir = path.join(__dirname, 'public');

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(publicDir));

// Root route -> serve public/index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
});

// --- SUPABASE AUTH ROUTES (Email OTP Login) ---
app.post('/api/auth/send-otp', async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const { error } = await supabase.auth.signInWithOtp({ email });
    if (error) return res.status(400).json({ error: error.message });

    res.json({ success: true, message: 'OTP sent to your email!' });
});

app.post('/api/auth/verify-otp', async (req, res) => {
    const { email, token } = req.body;
    if (!email || !token) return res.status(400).json({ error: 'Email and OTP token required' });

    const { data, error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'email'
    });

    if (error) return res.status(400).json({ error: error.message });

    res.json({ success: true, user: data.user, session: data.session });
});

// --- SUPABASE RESUME DATA PERSISTENCE ---
app.post('/api/resume/save', async (req, res) => {
    const { email, resumeData } = req.body;
    if (!email || !resumeData) return res.status(400).json({ error: 'Missing email or resume data' });

    const { data, error } = await supabase
        .from('resumes')
        .upsert({ email: email, data: resumeData, updated_at: new Date().toISOString() }, { onConflict: 'email' })
        .select();

    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, saved: data });
});

app.get('/api/resume/:email', async (req, res) => {
    const { email } = req.params;
    const { data, error } = await supabase
        .from('resumes')
        .select('data')
        .eq('email', email)
        .single();

    if (error) return res.status(404).json({ error: 'Resume not found' });
    res.json({ success: true, resumeData: data.data });
});

// --- FEATURE 4: PUBLISH & VIEW TRACKER ---
app.post('/api/publish', (req, res) => {
    const { username, resume } = req.body;
    const ownerToken = req.headers['x-owner-token'];
    if (!username || !resume) return res.status(400).json({ error: 'invalid' });

    const existing = publishedStore[username];
    if (existing && existing.token !== ownerToken) {
        return res.status(409).json({ error: 'taken' });
    }

    const token = existing ? existing.token : crypto.randomBytes(16).toString('hex');
    publishedStore[username] = {
        token,
        resume,
        views: existing ? existing.views : 0
    };

    res.json({ success: true, token });
});

app.get('/api/stats/:username', (req, res) => {
    const item = publishedStore[req.params.username];
    if (!item) return res.status(404).json({ error: 'not_found' });
    res.json({ views: item.views });
});

// Public Resume View Route (`parichay.app/view/[username]`)
app.get('/view/:username', (req, res) => {
    const username = req.params.username;
    if (publishedStore[username]) {
        publishedStore[username].views += 1;
    }
    const viewPath = path.join(publicDir, 'view.html');
    res.sendFile(viewPath, (err) => {
        if (err) {
            res.sendFile(path.join(publicDir, 'index.html'));
        }
    });
});

module.exports = app;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`🚀 Parichay server running at http://localhost:${PORT}`);
    });
        }
