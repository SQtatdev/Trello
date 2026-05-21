import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { boardService } from '../services/board.service';

const BG_COLORS = [
  { bg: 'bg-blue-600',   hex: '#2563eb' },
  { bg: 'bg-teal-600',   hex: '#0d9488' },
  { bg: 'bg-orange-500', hex: '#f97316' },
  { bg: 'bg-pink-600',   hex: '#db2777' },
  { bg: 'bg-violet-600', hex: '#7c3aed' },
  { bg: 'bg-green-600',  hex: '#16a34a' },
  { bg: 'bg-red-600',    hex: '#dc2626' },
  { bg: 'bg-cyan-600',   hex: '#0891b2' },
];

export default function DashboardPage() {
  const [boards, setBoards]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    boardService.getAll()
      .then(res => setBoards(res.data.boards))
      .catch(() => toast.error('Failed to load boards'))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const res = await boardService.create({ title: newTitle.trim() });
      setBoards(prev => [res.data.board, ...prev]);
      setNewTitle('');
      setShowModal(false);
      toast.success('Board created!');
    } catch { toast.error('Failed to create board'); }
    finally { setCreating(false); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Delete this board and all its content?')) return;
    try {
      await boardService.remove(id);
      setBoards(prev => prev.filter(b => b.id !== id));
      toast.success('Board deleted');
    } catch { toast.error('Failed to delete board'); }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-blue-700 h-12 flex items-center px-4 gap-4 shadow-md">
        <div className="flex items-center gap-1.5">
          <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V4zM6 18V6h4v12H6zm12-6v6h-4v-6h4z"/>
          </svg>
          <span className="text-white font-bold text-xl tracking-tight">Trello</span>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium
                       px-3 py-1.5 rounded transition-colors"
          >
            + Create
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center
                            text-white text-sm font-bold cursor-pointer">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className="text-blue-200 hover:text-white text-xs transition-colors"
            >
              Log out
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <h2 className="text-gray-700 font-semibold text-sm mb-4 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          YOUR WORKSPACES
        </h2>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {/* Create board tile */}
            <button
              onClick={() => setShowModal(true)}
              className="h-28 bg-gray-200 hover:bg-gray-300 rounded-lg flex flex-col
                         items-center justify-center text-gray-600 hover:text-gray-800
                         transition-colors text-sm font-medium"
            >
              <svg className="w-5 h-5 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create new board
            </button>

            {boards.map((board, i) => (
              <div
                key={board.id}
                onClick={() => navigate(`/board/${board.id}`)}
                className={`group relative h-28 ${BG_COLORS[i % BG_COLORS.length].bg}
                            rounded-lg cursor-pointer hover:brightness-90 transition-all`}
              >
                {/* Board pattern overlay */}
                <div className="absolute inset-0 opacity-20 rounded-lg"
                  style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '16px 16px' }}
                />
                <div className="relative p-3">
                  <p className="text-white font-bold text-sm leading-tight">{board.title}</p>
                </div>
                {/* Delete */}
                <button
                  onClick={(e) => handleDelete(board.id, e)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100
                             text-white/70 hover:text-white transition-all p-1 rounded
                             hover:bg-black/20"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Board Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800 text-sm">Create board</h3>
              <button onClick={() => { setShowModal(false); setNewTitle(''); }}
                className="text-gray-400 hover:text-gray-600 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Preview */}
            <div className="p-4">
              <div className="w-full h-24 bg-blue-600 rounded-lg mb-4 flex items-end p-3
                              relative overflow-hidden">
                <div className="absolute inset-0 opacity-20"
                  style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '16px 16px' }}
                />
                <p className="text-white font-bold text-sm relative">{newTitle || 'Board title'}</p>
              </div>

              <form onSubmit={handleCreate} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Board title <span className="text-red-500">*</span>
                  </label>
                  <input
                    autoFocus
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="My awesome board"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm
                               focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={creating || !newTitle.trim()}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50
                             disabled:cursor-not-allowed text-white font-medium rounded
                             px-4 py-2 text-sm transition-colors"
                >
                  {creating ? 'Creating...' : 'Create'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}