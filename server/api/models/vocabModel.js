const mongoose = require('mongoose');

const vocabSchema = new mongoose.Schema({
  language1: String, // 1st language
  language2: String, // 2nd language
  language3: String  // 3rd language
});

module.exports = mongoose.model('Vocab', vocabSchema);
