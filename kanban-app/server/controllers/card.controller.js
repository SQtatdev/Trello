// server/controllers/card.controller.js
const prisma = require('../services/prisma.service');

// POST /api/cards
const createCard = async (req, res) => {
  const { title, listId, description } = req.body;
  if (!title || !listId) {
    return res.status(400).json({ message: 'title и listId обязательны' });
  }

  const count = await prisma.card.count({ where: { listId } });

  const card = await prisma.card.create({
    data: {
      title: title.trim(),
      description: description || '',
      listId,
      position: count,
    },
  });
  res.status(201).json({ card });
};

// PUT /api/cards/:id  (редактирование + перемещение между колонками)
const updateCard = async (req, res) => {
  const { id } = req.params;
  const { title, description, position, listId } = req.body;

  const card = await prisma.card.update({
    where: { id },
    data: {
      ...(title       !== undefined && { title: title.trim() }),
      ...(description !== undefined && { description }),
      ...(position    !== undefined && { position }),
      ...(listId      !== undefined && { listId }),
    },
  });
  res.json({ card });
};

// DELETE /api/cards/:id
const deleteCard = async (req, res) => {
  const { id } = req.params;
  await prisma.card.delete({ where: { id } });
  res.json({ message: 'Карточка удалена' });
};

module.exports = { createCard, updateCard, deleteCard };