const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => {
    res.send('Welcome to the Personal API! Try accessing /api/profile, /api/skills, /api/experiences, /api/projects, or /api/education');
});
// GET - Profile information
app.get('/api/profile', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM profile LIMIT 1');
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET - All skills
app.get('/api/skills', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM skills ORDER BY proficiency_level DESC');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET - Skills by category
app.get('/api/skills/category/:category', async (req, res) => {
    const { category } = req.params;
    try {
        const result = await pool.query('SELECT * FROM skills WHERE category = $1', [category]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET - All experiences
app.get('/api/experiences', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM experiences ORDER BY start_date DESC');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET - Current work experience
app.get('/api/experiences/current', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM experiences WHERE current = true');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET - All projects
app.get('/api/projects', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM projects ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET - Single project by ID
app.get('/api/projects/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM projects WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Project not found' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET - All education
app.get('/api/education', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM education ORDER BY end_date DESC');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET - Complete profile (all information)
app.get('/api/complete-profile', async (req, res) => {
    try {
        const profile = await pool.query('SELECT * FROM profile LIMIT 1');
        const skills = await pool.query('SELECT * FROM skills');
        const experiences = await pool.query('SELECT * FROM experiences ORDER BY start_date DESC');
        const projects = await pool.query('SELECT * FROM projects');
        const education = await pool.query('SELECT * FROM education ORDER BY end_date DESC');

        res.json({
            profile: profile.rows[0],
            skills: skills.rows,
            experiences: experiences.rows,
            projects: projects.rows,
            education: education.rows
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Try these endpoints:`);
    console.log(`- GET http://localhost:${PORT}/api/profile`);
    console.log(`- GET http://localhost:${PORT}/api/skills`);
    console.log(`- GET http://localhost:${PORT}/api/experiences`);
    console.log(`- GET http://localhost:${PORT}/api/projects`);
    console.log(`- GET http://localhost:${PORT}/api/education`);
    console.log(`- GET http://localhost:${PORT}/api/complete-profile`);
});