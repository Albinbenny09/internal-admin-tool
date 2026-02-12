const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const axios = require('axios');
require('dotenv').config();
const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';
const AUDIT_SERVICE_URL = process.env.AUDIT_SERVICE_URL || 'http://audit-service:5001/audit';

app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongodb:27017/user_db';
mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log('User Service connected to MongoDB');
        // Seed Admin User if not exists
        const admin = await User.findOne({ role: 'ADMIN' });
        if (!admin) {
            await User.create({
                username: 'admin',
                password: 'adminpassword',
                role: 'ADMIN'
            });
            console.log('Admin user seeded');
        }
    })
    .catch(err => console.error('MongoDB connection error:', err));

// Audit Logger Helper (must not break main request)
const logAudit = async (payload) => {
    try {
        await axios.post(AUDIT_SERVICE_URL, payload);
    } catch (error) {
        console.error('Failed to call Audit Service:', error.message);
    }
};

// Middleware: Authenticate JWT
const authenticate = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ error: 'Invalid token' });
        req.user = decoded;
        next();
    });
};

// Middleware: Admin Only
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden: Admin only' });
    next();
};

// Routes
app.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '1h' });

        // Async Audit Logging
        logAudit({
            action: 'LOGIN',
            performedBy: user.username,
            timestamp: new Date().toISOString()
        });

        res.json({ token, user: { username: user.username, role: user.role } });
    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
});

app.get('/users', authenticate, (req, res) => {
    User.find({}, '-password')
        .then(users => res.json(users))
        .catch(err => res.status(500).json({ error: 'Failed to fetch users' }));
});

app.post('/users', authenticate, isAdmin, async (req, res) => {
    try {
        const { username, password, role } = req.body;
        const newUser = new User({ username, password, role });
        await newUser.save();

        // Async Audit Logging
        logAudit({
            action: 'CREATE_USER',
            performedBy: req.user.username,
            targetUser: username,
            timestamp: new Date().toISOString()
        });

        res.status(201).json({ message: 'User created successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create user' });
    }
});

app.get('/audit', authenticate, isAdmin, async (req, res) => {
    try {
        const response = await axios.get(AUDIT_SERVICE_URL);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch audit logs from Service B' });
    }
});

app.listen(PORT, () => {
    console.log(`User Service running on port ${PORT}`);
});
