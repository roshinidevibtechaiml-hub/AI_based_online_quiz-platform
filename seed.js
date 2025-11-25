const mongoose = require('mongoose');
// Question model defined in question.js at project root
const Question = require('./question');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quizapp';
mongoose.connect(MONGO_URI)
  .then(async ()=>{
    console.log('connected');
    // Load bundled questions from the JSON used by the backend server
    const sample = require('./.vscode/sample_question.json');
    const all = [].concat(...Object.values(sample));
    await Question.deleteMany({});
    await Question.insertMany(all);
    console.log('Inserted', all.length, 'questions');
    process.exit();
  }).catch(err=>{ console.error(err); process.exit(1); });
