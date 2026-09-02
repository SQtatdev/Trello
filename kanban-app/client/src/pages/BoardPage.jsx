import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  DndContext, DragOverlay, PointerSensor,
  useSensor, useSensors, closestCorners,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { boardService } from '../services/board.service';
import { listService }  from '../services/list.service';
import { cardService }  from '../services/card.service';
import { useAuth } from '../context/AuthContext';
import { useBoardCustomization } from '../hooks/useBoardCustomization';
import { buildBoardCssVars, getPatternOverlayStyle } from '../utils/boardTheme';
import BoardColumn from '../components/board/BoardColumn';
import CardItem    from '../components/card/CardItem';
import BoardCustomizationPanel from '../components/board/BoardCustomizationPanel';

export default function BoardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [board, setBoard]           = useState(null);
  const [lists, setLists]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [activeCard, setActiveCard] = useState(null);
  const [showListForm, setShowListForm] = useState(false);
  const [listTitle, setListTitle]   = useState('');
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const {
    values: customization,
    setField: setCustomizationField,
    reset: resetCustomization,
    save: saveCustomization,
    saving: savingCustomization,
    isDirty: customizationDirty,
  } = useBoardCustomization(board, setBoard);

  const boardCssVars = useMemo(() => buildBoardCssVars(customization), [customization]);
  const patternOverlayStyle = useMemo(
    () => getPatternOverlayStyle(customization.backgroundPattern),
    [customization.backgroundPattern]
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  useEffect(() => {
    boardService.getById(id)
      .then(res => { setBoard(res.data.board); setLists(res.data.board.lists); })
      .catch(() => { toast.error('Board not found'); navigate('/'); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddList = async (e) => {
    e.preventDefault();
    if (!listTitle.trim()) return;
    try {
      const res = await listService.create({ title: listTitle.trim(), boardId: id });
      setLists(prev => [...prev, { ...res.data.list, cards: [] }]);
      setListTitle('');
      setShowListForm(false);
    } catch { toast.error('Error creating list'); }
  };

  const handleUpdateList = async (listId, title) => {
    try {
      await listService.update(listId, { title });
      setLists(prev => prev.map(l => l.id === listId ? { ...l, title } : l));
    } catch { toast.error('Error updating list'); }
  };

  const handleDeleteList = async (listId) => {
    try {
      await listService.remove(listId);
      setLists(prev => prev.filter(l => l.id !== listId));
      toast.success('List deleted');
    } catch { toast.error('Error deleting list'); }
  };

  const handleAddCard = async (listId, title) => {
    try {
      const res = await cardService.create({ title, listId });
      setLists(prev => prev.map(l =>
        l.id === listId ? { ...l, cards: [...l.cards, res.data.card] } : l
      ));
    } catch { toast.error('Error creating card'); }
  };

  const handleUpdateCard = async (cardId, listId, data) => {
    try {
      const res = await cardService.update(cardId, data);
      setLists(prev => prev.map(l =>
        l.id === listId
          ? { ...l, cards: l.cards.map(c => c.id === cardId ? res.data.card : c) }
          : l
      ));
    } catch { toast.error('Error updating card'); }
  };

  const handleDeleteCard = async (cardId, listId) => {
    try {
      await cardService.remove(cardId);
      setLists(prev => prev.map(l =>
        l.id === listId ? { ...l, cards: l.cards.filter(c => c.id !== cardId) } : l
      ));
    } catch { toast.error('Error deleting card'); }
  };

  const findListByCardId = (cardId) =>
    lists.find(l => l.cards.some(c => c.id === cardId));

  const handleDragStart = ({ active }) => {
    const src = findListByCardId(active.id);
    if (src) setActiveCard(src.cards.find(c => c.id === active.id));
  };

  const handleDragOver = ({ active, over }) => {
    if (!over) return;
    const src  = findListByCardId(active.id);
    const dest = findListByCardId(over.id) || lists.find(l => l.id === over.id);
    if (!src || !dest || src.id === dest.id) return;
    setLists(prev => {
      const card = src.cards.find(c => c.id === active.id);
      return prev.map(l => {
        if (l.id === src.id)  return { ...l, cards: l.cards.filter(c => c.id !== active.id) };
        if (l.id === dest.id) return { ...l, cards: [...l.cards, card] };
        return l;
      });
    });
  };

  const handleDragEnd = async ({ active, over }) => {
    setActiveCard(null);
    if (!over) return;
    const src  = findListByCardId(active.id);
    const dest = findListByCardId(over.id) || lists.find(l => l.id === over.id);
    if (!src) return;
    if (src.id === dest?.id) {
      const oldIdx = src.cards.findIndex(c => c.id === active.id);
      const newIdx = src.cards.findIndex(c => c.id === over.id);
      if (oldIdx === newIdx) return;
      const newCards = arrayMove(src.cards, oldIdx, newIdx).map((c, i) => ({ ...c, position: i }));
      setLists(prev => prev.map(l => l.id === src.id ? { ...l, cards: newCards } : l));
      await Promise.all(newCards.map(c => cardService.update(c.id, { position: c.position })));
    } else if (dest) {
      await cardService.update(active.id, { listId: dest.id, position: dest.cards.length - 1 });
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-blue-600 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div
      className="min-h-screen flex flex-col relative"
      style={{ background: 'var(--board-background)', ...boardCssVars }}
    >
      {/* Background pattern overlay (CSS-only, no external images) */}
      {patternOverlayStyle && (
        <div className="absolute inset-0 pointer-events-none" style={patternOverlayStyle} />
      )}

      {/* Navbar */}
      <nav className="relative h-12 flex items-center px-4 gap-4 shrink-0" style={{ background: 'rgba(0,0,0,0.2)' }}>
        {/* Logo */}
        <button onClick={() => navigate('/')} className="flex items-center gap-1.5 hover:bg-white/10 px-2 py-1 rounded transition-colors">
          <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V4zM6 18V6h4v12H6zm12-6v6h-4v-6h4z"/>
          </svg>
          <span className="text-white font-bold text-lg">Trello</span>
        </button>

        {/* Board title */}
        <h1 className="text-white font-bold text-sm px-3 py-1.5 hover:bg-white/10 rounded transition-colors cursor-default">
          {board?.title}
        </h1>

        {/* Customize board */}
        <button
          onClick={() => setCustomizeOpen(true)}
          className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white text-xs
                     font-medium px-3 py-1.5 rounded transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h14a2 2 0 012 2v7a4 4 0 01-4 4H7zm0 0a4 4 0 004-4V5" />
            <circle cx="17.5" cy="7.5" r="1.2" fill="currentColor" stroke="none" />
          </svg>
          Customize board
        </button>

        <div className="flex-1" />

        {/* User */}
        <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center
                        text-white text-sm font-bold">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="text-white/70 hover:text-white text-xs transition-colors"
        >
          Log out
        </button>
      </nav>

      {/* Board */}
      <div className="relative flex-1 overflow-x-auto p-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={lists.map(l => l.id)} strategy={horizontalListSortingStrategy}>
            <div className="flex gap-3 items-start min-w-max h-full">
              {lists.map(list => (
                <BoardColumn
                  key={list.id}
                  list={list}
                  onAddCard={handleAddCard}
                  onUpdateCard={handleUpdateCard}
                  onDeleteCard={handleDeleteCard}
                  onUpdateList={handleUpdateList}
                  onDeleteList={handleDeleteList}
                />
              ))}

              {/* Add list */}
              <div className="w-64 shrink-0">
                {showListForm ? (
                  <div className="bg-[var(--list-background)] rounded-xl p-2 shadow">
                    <form onSubmit={handleAddList} className="space-y-2">
                      <input
                        autoFocus
                        value={listTitle}
                        onChange={e => setListTitle(e.target.value)}
                        placeholder="Enter list title..."
                        className="w-full border border-blue-400 rounded px-3 py-1.5 text-sm
                                   focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <div className="flex items-center gap-2">
                        <button type="submit"
                          className="bg-blue-600 hover:bg-blue-700 text-white text-sm
                                     font-medium px-3 py-1.5 rounded transition-colors">
                          Add list
                        </button>
                        <button type="button"
                          onClick={() => { setShowListForm(false); setListTitle(''); }}
                          className="text-gray-500 hover:text-gray-800 transition-colors p-1">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowListForm(true)}
                    className="w-full flex items-center gap-2 bg-white/20 hover:bg-white/30
                               text-white rounded-xl px-4 py-3 transition-all text-sm font-medium"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add another list
                  </button>
                )}
              </div>
            </div>
          </SortableContext>

          <DragOverlay>
            {activeCard && <CardItem card={activeCard} overlay />}
          </DragOverlay>
        </DndContext>
      </div>

      <BoardCustomizationPanel
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        customization={customization}
        setField={setCustomizationField}
        reset={resetCustomization}
        save={saveCustomization}
        saving={savingCustomization}
        isDirty={customizationDirty}
      />
    </div>
  );
}