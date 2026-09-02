// client/src/hooks/useBoardCustomization.js
import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { boardService } from '../services/board.service';
import { DEFAULT_CUSTOMIZATION, extractCustomization } from '../utils/boardTheme';

/**
 * Encapsulates all state/logic needed to customize a board's appearance:
 * a local draft (applied to the UI immediately as the user edits),
 * dirty tracking, save (persists to Postgres via Prisma), and reset.
 *
 * @param {object|null} board - the currently loaded board
 * @param {(board: object) => void} onBoardChange - called with the updated board after a successful save
 */
export function useBoardCustomization(board, onBoardChange) {
  const [values, setValues] = useState(() => extractCustomization(board));
  const [saving, setSaving] = useState(false);

  // Re-sync the draft whenever a different board is loaded (or reloaded from the server).
  // Derived-during-render pattern (see https://react.dev/learn/you-might-not-need-an-effect)
  // instead of an effect, so we don't trigger an extra cascading render.
  const [syncedBoardId, setSyncedBoardId] = useState(board?.id ?? null);
  if ((board?.id ?? null) !== syncedBoardId) {
    setSyncedBoardId(board?.id ?? null);
    setValues(extractCustomization(board));
  }

  const savedValues = extractCustomization(board);
  const isDirty = CUSTOMIZATION_KEYS.some((key) => values[key] !== savedValues[key]);

  const setField = useCallback((field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  }, []);

  const reset = useCallback(() => {
    setValues(DEFAULT_CUSTOMIZATION);
  }, []);

  const revertToSaved = useCallback(() => {
    setValues(extractCustomization(board));
  }, [board]);

  const save = useCallback(async () => {
    if (!board) return;
    setSaving(true);
    try {
      const res = await boardService.updateCustomization(board.id, values);
      onBoardChange?.(res.data.board);
      toast.success('Board appearance saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save board appearance');
    } finally {
      setSaving(false);
    }
  }, [board, values, onBoardChange]);

  return { values, setField, reset, revertToSaved, save, saving, isDirty };
}

const CUSTOMIZATION_KEYS = Object.keys(DEFAULT_CUSTOMIZATION);
