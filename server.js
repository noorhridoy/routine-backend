const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ===============================================
// ডাটাবেস কানেকশন (আপনার নিজের লিঙ্ক দিয়ে পরিবর্তন করুন)
// ===============================================
const connectionString = "mongodb+srv://routine_admin:routine1234@myroutinecluster.bdag9hw.mongodb.net/?appName=MyRoutineCluster";
const client = new MongoClient(connectionString);
let db;

async function connectToDb() {
    try {
        await client.connect();
        db = client.db('RoutineDB'); // আপনার ডাটাবেসের নাম
        console.log('Successfully connected to MongoDB Atlas!');
    } catch (err) {
        console.error('Failed to connect to MongoDB', err);
    }
}

// ===============================================
// API Endpoint (ডেটা সেভ করার জন্য) - এটি আগে থেকেই ছিল
// ===============================================
app.post('/api/save-log', async (req, res) => {
    try {
        const logData = req.body;
        const collection = db.collection('logs');
        
        const query = { date: logData.date };
        const update = { $set: { tasks: logData.tasks } };
        const options = { upsert: true };

        await collection.updateOne(query, update, options);
        
        console.log('Data saved/updated for date:', logData.date);
        res.status(200).json({ message: 'Log saved successfully!' });

    } catch (err) {
        console.error('Failed to save log', err);
        res.status(500).json({ message: 'Failed to save log' });
    }
});

// ===============================================
// নতুন API Endpoint (সব ডেটা দেখার জন্য)
// ===============================================
app.get('/api/get-all-logs', async (req, res) => {
    try {
        const collection = db.collection('logs');
        const logs = await collection.find({}).sort({ date: -1 }).toArray(); // সব ডেটা খুঁজে বের করা (নতুন ডেটা আগে)
        res.status(200).json(logs);
    } catch (err) {
        console.error('Failed to get logs', err);
        res.status(500).json({ message: 'Failed to get logs' });
    }
});

// ===============================================
// নতুন API Endpoint (নির্দিষ্ট তারিখের ডেটা খোঁজার জন্য)
// ===============================================
app.get('/api/search-log', async (req, res) => {
    try {
        const searchDate = req.query.date; // ফ্রন্টএন্ড থেকে পাঠানো তারিখ (e.g., ?date=2025-11-14)
        if (!searchDate) {
            return res.status(400).json({ message: 'Date is required' });
        }

        const collection = db.collection('logs');
        const log = await collection.findOne({ date: searchDate }); // নির্দিষ্ট তারিখ দিয়ে খোঁজা

        if (log) {
            res.status(200).json([log]); // ডেটা একটি অ্যারে-এর ভেতরে পাঠানো
        } else {
            res.status(404).json({ message: 'No log found for this date' });
        }
    } catch (err) {
        console.error('Failed to search log', err);
        res.status(500).json({ message: 'Failed to search log' });
    }
});


// ===============================================
// সার্ভার চালু করা
// ===============================================
connectToDb().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
});