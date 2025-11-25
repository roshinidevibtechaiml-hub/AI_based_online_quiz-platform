
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

// Models
// Question model lives one level up as question.js
const Question = require('../question');
// User model is alongside this file as user.js
const User = require('./user');

let leaderboard = [];

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quizapp';
mongoose.connect(MONGO_URI)
  .then(()=>console.log('✅ MongoDB connected'))
  .catch(e=>console.warn('MongoDB failed', e.message));

app.get('/api/quiz', async (req,res)=>{
  const interest = (req.query.interest || 'General');
  const limit = parseInt(req.query.limit) || 10;
  try{
    const pool = await Question.aggregate([
      { $match: { category: interest } },
      { $sample: { size: limit } }
    ]);
    if(pool && pool.length) return res.json({ questions: pool });
    // Fallback to local JSON if DB has no questions for this category
    const sample = require('./sample_question.json');
    const selected = (sample[interest] || sample['General']).slice(0,limit);
    res.json({ questions: selected });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/submit', async (req,res)=>{
  try{
    const { username, score, maxScore, interest, answers } = req.body;
    console.log('📩 /api/submit body:', { username, score, maxScore, interest, answersLength: Array.isArray(answers) ? answers.length : 'none' });
    // Persist score + full question/answer details
    const doc = await User.create({ username, score, maxScore, interest, answers });
    console.log('✅ Saved attempt with _id:', doc._id);
    leaderboard.push({ username, score, maxScore });
    leaderboard = leaderboard.sort((a,b)=> b.score - a.score).slice(0,10);
    io.emit('leaderboard:update', leaderboard);
    res.json({ ok:true, leaderboard });
  }catch(e){ res.status(500).json({ ok:false, error: e.message }); }
});

io.on('connection', socket=>{ socket.emit('leaderboard:update', leaderboard); });

const PORT = process.env.PORT || 5000;
server.listen(PORT, ()=> console.log('Server listening on', PORT));
