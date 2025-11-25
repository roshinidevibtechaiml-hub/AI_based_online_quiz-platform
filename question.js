const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  question: String,
  options: [String],
  correctAnswer: String,
  answer: String,
  category: String,
  explanation: String
});
module.exports = mongoose.models.Question || mongoose.model('Question', schema);

