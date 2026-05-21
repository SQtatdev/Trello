// server/routes/board.routes.js
const router = require('express').Router();
const { protect } = require('../middleware/auth.middleware');
const {
  getBoards,
  createBoard,
  deleteBoard,
  getBoardById,
} = require('../controllers/board.controller');

router.get('/',     protect, getBoards);
router.post('/',    protect, createBoard);
router.get('/:id',  protect, getBoardById);
router.delete('/:id', protect, deleteBoard);

module.exports = router;