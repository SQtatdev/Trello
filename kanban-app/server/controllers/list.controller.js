// server/controllers/list.controller.js
const prisma = require('../services/prisma.service');

// POST /api/lists
const createList = async (req, res) => {
  const { title, boardId } = req.body;
  if (!title || !boardId) {
    return res.status(400).json({ message: 'title и boardId обязательны' });
  }

  // Считаем текущее кол-во списков для позиции
  const count = await prisma.list.count({ where: { boardId } });

  const list = await prisma.list.create({
    data: { title: title.trim(), boardId, position: count },
  });
  res.status(201).json({ list });
};

// PUT /api/lists/:id
const updateList = async (req, res) => {
  const { id } = req.params;
  const { title, position } = req.body;

  const list = await prisma.list.update({
    where: { id },
    data: {
      ...(title    && { title: title.trim() }),
      ...(position !== undefined && { position }),
    },
  });
  res.json({ list });
};

// DELETE /api/lists/:id
const deleteList = async (req, res) => {
  const { id } = req.params;
  await prisma.list.delete({ where: { id } });
  res.json({ message: 'Список удалён' });
};

module.exports = { createList, updateList, deleteList };