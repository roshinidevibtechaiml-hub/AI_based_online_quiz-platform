const mongoose = require('mongoose');

// Stores one quiz attempt per document, including question-level details
const schema = new mongoose.Schema({
  username: { type: String, required: true },
  score: { type: Number, required: true },
  maxScore: { type: Number, required: true },
  interest: { type: String },
  // Array of questions that were shown to the user with their selected answer
  answers: [{
    question: String,
    options: [String],
    correctAnswer: String,
    selectedAnswer: String
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.User || mongoose.model('User', schema);
