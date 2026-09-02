// server/controllers/board.controller.js
const prisma = require('../services/prisma.service');
const { parseCustomizationPayload } = require('../utils/customization.utils');

// GET /api/boards
const getBoards = async (req, res) => {
  const boards = await prisma.board.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ boards });
};

// POST /api/boards
const createBoard = async (req, res) => {
  const { title } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ message: 'Название обязательно' });
  }

  const board = await prisma.board.create({
    data: { title: title.trim(), userId: req.user.id },
  });
  res.status(201).json({ board });
};

// DELETE /api/boards/:id
const deleteBoard = async (req, res) => {
  const { id } = req.params;

  const board = await prisma.board.findUnique({ where: { id } });
  if (!board) {
    return res.status(404).json({ message: 'Доска не найдена' });
  }
  if (board.userId !== req.user.id) {
    return res.status(403).json({ message: 'Нет доступа' });
  }

  await prisma.board.delete({ where: { id } });
  res.json({ message: 'Доска удалена' });
};

// GET /api/boards/:id  (доска + все списки + карточки)
const getBoardById = async (req, res) => {
  const { id } = req.params;

  const board = await prisma.board.findUnique({
    where: { id },
    include: {
      lists: {
        orderBy: { position: 'asc' },
        include: {
          cards: { orderBy: { position: 'asc' } },
        },
      },
    },
  });

  if (!board) {
    return res.status(404).json({ message: 'Доска не найдена' });
  }
  if (board.userId !== req.user.id) {
    return res.status(403).json({ message: 'Нет доступа' });
  }

  res.json({ board });
};

// PUT /api/boards/:id/customization
const updateBoardCustomization = async (req, res) => {
  const { id } = req.params;

  const board = await prisma.board.findUnique({ where: { id } });
  if (!board) {
    return res.status(404).json({ message: 'Доска не найдена' });
  }
  if (board.userId !== req.user.id) {
    return res.status(403).json({ message: 'Нет доступа' });
  }

  const { data, errors } = parseCustomizationPayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ message: 'Некорректные данные кастомизации', errors });
  }

  const updated = await prisma.board.update({
    where: { id },
    data,
  });

  res.json({ board: updated });
};

module.exports = { getBoards, createBoard, deleteBoard, getBoardById, updateBoardCustomization };