import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Box,
  TextField,
  Typography,
  CircularProgress,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import EditNoteIcon from '@mui/icons-material/EditNote';
import { mutateUpdateNotes } from '../../api/mockGraphQL';

/**
 * NotesField
 * Auto-save notes with a 4-state state machine:
 *
 *   idle     → no changes since last save (shows ✓ Saved)
 *   typing   → debounce timer running        (shows "Unsaved changes")
 *   saving   → mutation in-flight            (shows spinner + "Saving…")
 *   saved    → mutation done, nothing new    (shows ✓ Saved)
 *
 * Critical edge case handled:
 *   If the user types while state=saving, the save completes but we compare
 *   `latestValueRef` (always in sync) against the text that was sent to the API.
 *   → UI correctly shows "Unsaved changes" even after save resolves.
 *
 * @param {string}   incidentId   - incident id to save notes for
 * @param {string}   initialNotes - initial notes value from incident
 * @param {Function} onNotesSaved - callback(newNotes) to update parent state
 */
export default function NotesField({ incidentId, initialNotes = '', onNotesSaved }) {
  const [value, setValue]         = useState(initialNotes);
  const [saveState, setSaveState] = useState('idle'); // 'idle'|'typing'|'saving'|'saved'

  // Refs — never stale inside async callbacks
  const latestValueRef = useRef(initialNotes); // most recent textarea value
  const savedValueRef  = useRef(initialNotes); // last successfully persisted value
  const timerRef       = useRef(null);
  const unmountedRef   = useRef(false);

  // ── Reset whenever the displayed incident changes ─────────────────
  useEffect(() => {
    unmountedRef.current   = false;
    setValue(initialNotes);
    latestValueRef.current = initialNotes;
    savedValueRef.current  = initialNotes;
    setSaveState('idle');
    if (timerRef.current) clearTimeout(timerRef.current);

    return () => {
      // BUGFIX: was `false` — that meant the component thought it was alive
      // after unmount/incident-switch, silently swallowing all 'saved' transitions.
      unmountedRef.current = true;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [incidentId, initialNotes]);

  // ── Fire the actual mutation ──────────────────────────────────────
  const triggerSave = useCallback(
    (textToSave) => {
      setSaveState('saving');

      mutateUpdateNotes({ id: incidentId, notes: textToSave })
        .then(() => {
          if (unmountedRef.current) return;

          // Compare the in-flight text against the LIVE ref (not a stale closure)
          if (latestValueRef.current === textToSave) {
            // No new typing since this save started → transition to Saved ✓
            savedValueRef.current = textToSave;
            setSaveState('saved');
            onNotesSaved?.(textToSave);
          } else {
            // User typed while saving → debounce will fire another save soon
            setSaveState('typing');
          }
        })
        .catch(() => {
          if (!unmountedRef.current) setSaveState('typing');
        });
    },
    [incidentId, onNotesSaved],
  );

  // ── Handle textarea changes ───────────────────────────────────────
  const handleChange = useCallback(
    (e) => {
      const newValue = e.target.value;
      setValue(newValue);
      latestValueRef.current = newValue; // sync ref immediately (bypasses React batching)
      setSaveState('typing');

      // Restart the 2-second debounce
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => triggerSave(newValue), 2000);
    },
    [triggerSave],
  );

  // ── Save-state indicator ──────────────────────────────────────────
  const indicator = {
    idle:   { icon: <CheckCircleOutlineIcon sx={{ fontSize: 14, color: 'success.main' }} />, label: 'Saved',           color: 'success.main'  },
    saved:  { icon: <CheckCircleOutlineIcon sx={{ fontSize: 14, color: 'success.main' }} />, label: 'Saved',           color: 'success.main'  },
    typing: { icon: <EditNoteIcon           sx={{ fontSize: 14, color: 'warning.main' }} />, label: 'Unsaved changes', color: 'warning.main'  },
    saving: { icon: <CircularProgress size={12} sx={{ color: 'text.secondary' }} />,         label: 'Saving…',         color: 'text.secondary' },
  }[saveState];

  return (
    <Box>
      {/* Header row */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.8 }}>
        <Typography
          variant="caption"
          fontWeight={600}
          color="text.secondary"
          sx={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.7rem' }}
        >
          Notes
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {indicator.icon}
          <Typography variant="caption" sx={{ color: indicator.color, fontSize: '0.72rem', fontWeight: 500 }}>
            {indicator.label}
          </Typography>
        </Box>
      </Box>

      <TextField
        multiline
        fullWidth
        minRows={4}
        maxRows={10}
        value={value}
        onChange={handleChange}
        placeholder="Add investigation notes, findings, or action items…"
        variant="outlined"
        size="small"
        sx={{
          '& .MuiOutlinedInput-root': {
            fontSize: '0.85rem',
            lineHeight: 1.6,
          },
        }}
      />
    </Box>
  );
}
