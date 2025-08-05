const express = require('express');
const router = express.Router();
const vocabController = require('../controllers/vocabController');

router.get('/', vocabController.getAll);
router.post('/', vocabController.create);
router.put('/:id', vocabController.update);
router.delete('/:id', vocabController.remove);
router.get('/search', vocabController.search)
module.exports = router;
