import { useState } from 'react';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import CardItem from '../card/CardItem';

export default function BoardColumn({ list, onAddCard, onUpdateCard, onDeleteCard, onUpdateList, onDeleteList }) {
  const [addingCard, setAddingCard]     = useState(false);
  const [cardTitle, setCardTitle]       = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle]               = useState(list.title);
  const [showMenu, setShowMenu]         = useState(false);

  const { setNodeRef, transform, transition, isDragging } = useSortable({ id: list.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  const handleAddCard = async (e) => {
    e.preventDefault();
    if (!cardTitle.trim()) return;
    await onAddCard(list.id, cardTitle.trim());
    setCardTitle('');
    setAddingCard(false);
  };

  const handleTitleBlur = async () => {
    setEditingTitle(false);
    if (title.trim() && title !== list.title) await onUpdateList(list.id, title.trim());
    else setTitle(list.title);
  };

  return (
    <div ref={setNodeRef} style={style}
      className="w-64 shrink-0 bg-[var(--list-background)] rounded-xl shadow flex flex-col max-h-[calc(100vh-7rem)]">
      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-3 pb-1">
        {editingTitle ? (
          <input autoFocus value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={e => e.key === 'Enter' && handleTitleBlur()}
            className="flex-1 bg-[var(--card-background)] border border-blue-400 rounded px-2 py-0.5 text-sm
                       font-semibold text-[var(--board-text)] focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        ) : (
          <h3 onClick={() => setEditingTitle(true)}
            className="flex-1 text-[var(--board-text)] font-semibold text-sm px-1 cursor-pointer hover:bg-black/5 rounded py-0.5">
            {list.title}
            <span className="ml-1.5 opacity-50 font-normal text-xs">{list.cards.length}</span>
          </h3>
        )}

        {/* Menu */}
        <div className="relative">
          <button onClick={() => setShowMenu(!showMenu)}
            className="text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded p-1 transition-colors">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
            </svg>
          </button>
          {showMenu && (
            <div className="absolute right-0 top-8 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-10 w-44">
              <button onClick={() => { setShowMenu(false); setEditingTitle(true); }}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                Edit list title
              </button>
              <hr className="my-1 border-gray-100" />
              <button onClick={() => { setShowMenu(false); onDeleteList(list.id); }}
                className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors">
                Delete this list
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto px-2 py-1 space-y-2">
        <SortableContext items={list.cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
          {list.cards.map(card => (
            <CardItem key={card.id} card={card}
              onUpdate={(data) => onUpdateCard(card.id, list.id, data)}
              onDelete={() => onDeleteCard(card.id, list.id)}
            />
          ))}
        </SortableContext>
      </div>

      {/* Add card */}
      <div className="px-2 pb-2 pt-1">
        {addingCard ? (
          <form onSubmit={handleAddCard} className="space-y-2">
            <textarea autoFocus rows={3} value={cardTitle}
              onChange={e => setCardTitle(e.target.value)}
              placeholder="Enter a title for this card..."
              className="w-full border border-blue-400 rounded-xl px-3 py-2 text-sm
                         resize-none focus:outline-none focus:ring-2 focus:ring-blue-500
                         shadow-sm text-gray-800"
            />
            <div className="flex items-center gap-2">
              <button type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium
                           px-3 py-1.5 rounded transition-colors">
                Add card
              </button>
              <button type="button"
                onClick={() => { setAddingCard(false); setCardTitle(''); }}
                className="text-gray-400 hover:text-gray-700 transition-colors p-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </form>
        ) : (
          <button onClick={() => setAddingCard(true)}
            className="w-full flex items-center gap-1.5 text-[var(--board-text)] opacity-60 hover:opacity-100
                       hover:bg-black/5 rounded-xl px-3 py-2 transition-all text-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add a card
          </button>
        )}
      </div>
    </div>
  );
}