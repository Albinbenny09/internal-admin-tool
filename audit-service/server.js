const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const Audit = require('./models/Audit');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongodb:27017/audit_db';
mongoose.connect(MONGO_URI)
    .then(() => console.log('Audit Service connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.post('/audit', async (req, res) => {
    try {
        const { action, performedBy, targetUser } = req.body;
        const auditEvent = new Audit({
            action,
            performedBy,
            targetUser,
            timestamp: new Date().toISOString()
        });
        await auditEvent.save();
        res.status(201).json({ message: 'Audit event stored' });
    } catch (error) {
        console.error('Audit store error:', error);
        res.status(500).json({ error: 'Failed to store audit event' });
    }
});

app.get('/audit', async (req, res) => {
    try {
        const logs = await Audit.find().sort({ timestamp: -1 });
        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch audit logs' });
    }
});

app.listen(PORT, () => {
    console.log(`Audit Service running on port ${PORT}`);
});
