// server/routes/list.routes.js
const router = require('express').Router();
const { protect } = require('../middleware/auth.middleware');
const { createList, updateList, deleteList } = require('../controllers/list.controller');

router.post('/',      protect, createList);
router.put('/:id',    protect, updateList);
router.delete('/:id', protect, deleteList);

module.exports = router;