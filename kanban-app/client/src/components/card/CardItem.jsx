import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export default function CardItem({ card, onUpdate, onDelete, overlay = false }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle]     = useState(card.title);

  const { setNodeRef, transform, transition, isDragging, attributes, listeners } =
    useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0 : 1,
  };

  const handleSave = async () => {
    setEditing(false);
    if (title.trim() && title !== card.title) await onUpdate({ title: title.trim() });
    else setTitle(card.title);
  };

  if (overlay) return (
    <div className="w-64 bg-[var(--card-background,#fff)] border border-blue-400 rounded-xl p-3 shadow-2xl rotate-1 cursor-grabbing">
      <p className="text-[var(--board-text,#1f2937)] text-sm">{card.title}</p>
    </div>
  );

  return (
    <div ref={setNodeRef} style={style}
      className="group bg-[var(--card-background)] hover:brightness-95 border border-transparent hover:border-blue-300
                 rounded-xl p-3 cursor-grab active:cursor-grabbing shadow-sm
                 hover:shadow-md transition-all duration-150"
      {...attributes} {...listeners}
    >
      {editing ? (
        <div onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}>
          <textarea autoFocus rows={2} value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={handleSave}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleSave(); } }}
            className="w-full border border-blue-400 rounded-lg px-2 py-1.5 text-sm
                       resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-[var(--board-text)]"
          />
        </div>
      ) : (
        <div className="flex items-start justify-between gap-2">
          <p className="text-[var(--board-text)] text-sm leading-relaxed flex-1">{card.title}</p>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <button
              onPointerDown={e => e.stopPropagation()}
              onClick={e => { e.stopPropagation(); setEditing(true); }}
              className="text-gray-300 hover:text-blue-500 transition-colors p-0.5"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onPointerDown={e => e.stopPropagation()}
              onClick={e => { e.stopPropagation(); onDelete(); }}
              className="text-gray-300 hover:text-red-500 transition-colors p-0.5"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}