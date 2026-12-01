// Ensure static files are served from the bundled public folder
const publicDir = path.join(__dirname, 'public');
app.use(express.static(publicDir));

// Explicit fallback for the root route
app.get('/', (req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
});
