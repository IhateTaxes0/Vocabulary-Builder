const Vocab = require('../models/vocabModel');

// Get all vocab items
exports.getAll = async (req, res) => {
  try {
    const sortField = req.query.sort || 'language1';
    const sortOrder = req.query.order === 'desc' ? -1 : 1;

    const vocab = await Vocab.find().sort({ [sortField]: sortOrder });
    res.json(vocab);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create a new vocab entry
exports.create = async (req, res) => {
  const { language1, language2, language3 } = req.body;

  // Simple input validation
  const isInvalid = (str) => !str || /^\d+$/.test(str.trim());
  if (isInvalid(language1) || isInvalid(language2) || isInvalid(language3)) {
    return res.status(400).json({ error: 'Invalid input. Fields must not be empty or numbers only.' });
  }
  try {
    const exists = await Vocab.findOne({
      language1: language1.trim(),
      language2: language2.trim(),
      language3: language3.trim()
    });
  //Duplicate checking
    if (exists) {
      return res.status(409).json({ error: 'This vocabulary already exists.' });
    }

    const newItem = new Vocab({ language1, language2, language3 });
    const saved = await newItem.save();
    res.json(saved);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// Update an existing vocab entry
exports.update = async (req, res) => {
  const { language1, language2, language3 } = req.body;

  const isInvalid = (str) => !str || /^\d+$/.test(str.trim());

  if (isInvalid(language1) || isInvalid(language2) || isInvalid(language3)) {
    return res.status(400).json({ error: 'Invalid input. Fields must not be empty or numbers only.' });
  }

  try {
    const updated = await Vocab.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: 'Item not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// Delete a vocab entry
exports.remove = async (req, res) => {
  try {
    const deleted = await Vocab.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Item not found' });
    res.json({ message: 'Deleted successfully', deleted });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
exports.search = async (req, res) => {
  const keyword = req.query.q;
  if (!keyword || keyword.trim() === '') {
    return res.status(400).json({ error: 'do not left this empty' });
  }
  try {
    const regex = new RegExp(keyword, 'i');
    const results = await Vocab.find({
      $or: [
        { language1: regex },
        { language2: regex },
        { language3: regex }
      ]
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};