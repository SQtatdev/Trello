// server/routes/card.routes.js
const router = require('express').Router();
const { protect } = require('../middleware/auth.middleware');
const { createCard, updateCard, deleteCard } = require('../controllers/card.controller');

router.post('/',      protect, createCard);
router.put('/:id',    protect, updateCard);
router.delete('/:id', protect, deleteCard);

module.exports = router;