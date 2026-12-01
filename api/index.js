const express = require('express');
const path = require('path');
const crypto = require('crypto');

const app = express();

let supabase = null;
let supabaseInitError = null;

try {
    const { createClient } = require('@supabase/supabase-js');
    const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
        supabaseInitError = 'Supabase URL or Key missing in Vercel Environment Variables';
    } else {
        supabase = createClient(supabaseUrl, supabaseKey);
    }
} catch (err) {
    supabaseInitError = 'Supabase package missing: ' + err.message;
}

const publishedStore = {};
const publicDir = path.join(process.cwd(), 'public');

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// --- HEALTH CHECK ROUTE ---
app.get('/api/health', (req, res) => {
    res.json({
        ok: true,
        supabaseConfigured: !!supabase,
        error: supabaseInitError
    });
});

// --- SUPABASE AUTH ROUTES (Magic Link + Email OTP Login) ---
app.post('/api/auth/send-otp', async (req, res) => {
    try {
        if (!supabase) return res.status(500).json({ error: supabaseInitError || 'Supabase not configured' });
        const { email, redirectTo } = req.body;
        if (!email) return res.status(400).json({ error: 'Email is required' });

        const options = {};
        if (redirectTo) options.emailRedirectTo = redirectTo;

        const { error } = await supabase.auth.signInWithOtp({ email, options });
        if (error) return res.status(400).json({ error: error.message });

        res.json({ success: true, message: 'Verification link sent to your email!' });
    } catch (e) {
        res.status(500).json({ error: 'Server exception: ' + e.message });
    }
});

app.post('/api/auth/verify-token', async (req, res) => {
    try {
        if (!supabase) return res.status(500).json({ error: supabaseInitError || 'Supabase not configured' });
        const { access_token } = req.body;
        if (!access_token) return res.status(400).json({ error: 'Access token required' });

        const { data, error } = await supabase.auth.getUser(access_token);
        if (error || !data.user) return res.status(400).json({ error: error ? error.message : 'Invalid session' });

        res.json({ success: true, email: data.user.email });
    } catch (e) {
        res.status(500).json({ error: 'Token verify exception: ' + e.message });
    }
});

app.post('/api/auth/verify-otp', async (req, res) => {
    try {
        if (!supabase) return res.status(500).json({ error: supabaseInitError || 'Supabase not configured' });
        const { email, token } = req.body;
        if (!email || !token) return res.status(400).json({ error: 'Email and OTP token required' });

        const { data, error } = await supabase.auth.verifyOtp({
            email,
            token,
            type: 'email'
        });

        if (error) return res.status(400).json({ error: error.message });

        res.json({ success: true, user: data.user, session: data.session });
    } catch (e) {
        res.status(500).json({ error: 'Verify exception: ' + e.message });
    }
});

// --- SUPABASE RESUME DATA PERSISTENCE ---
app.post('/api/resume/save', async (req, res) => {
    try {
        if (!supabase) return res.status(500).json({ error: supabaseInitError || 'Supabase not configured' });
        const { email, resumeData } = req.body;
        if (!email || !resumeData) return res.status(400).json({ error: 'Missing email or resume data' });

        const { data, error } = await supabase
            .from('resumes')
            .upsert({ email: email, data: resumeData, updated_at: new Date().toISOString() }, { onConflict: 'email' })
            .select();

        if (error) return res.status(500).json({ error: error.message });
        res.json({ success: true, saved: data });
    } catch (e) {
        res.status(500).json({ error: 'Save exception: ' + e.message });
    }
});

app.get('/api/resume/:email', async (req, res) => {
    try {
        if (!supabase) return res.status(500).json({ error: supabaseInitError || 'Supabase not configured' });
        const { email } = req.params;
        const { data, error } = await supabase
            .from('resumes')
            .select('data')
            .eq('email', email)
            .single();

        if (error) return res.status(404).json({ error: 'Resume not found' });
        res.json({ success: true, resumeData: data.data });
    } catch (e) {
        res.status(500).json({ error: 'Load exception: ' + e.message });
    }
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
