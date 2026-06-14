import React, { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { useDispatch } from 'react-redux';
import { muteKeyword } from '../../store/muteFiltersSlice';
import { showToast } from '../../store/toastSlice';

const KeywordMuteDialog = ({ open, onClose, initialValue = '' }) => {
  const [value, setValue] = useState(initialValue);
  const dispatch = useDispatch();

  const handleBlock = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const action = muteKeyword(trimmed);
    dispatch(action);
    dispatch(
      showToast({
        message: `"${trimmed}" blocked`,
        undoAction: { type: 'muteFilters/unmute', payload: null }, // id unknown at this point; undo via settings
      })
    );
    onClose();
    setValue('');
  };

  const handleClose = () => {
    onClose();
    setValue('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleBlock();
    if (e.key === 'Escape') handleClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="keyword-mute-dialog-title"
      aria-modal="true"
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle id="keyword-mute-dialog-title" sx={{ fontWeight: 800 }}>
        Block a keyword
      </DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          label="Keyword to block"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="e.g. crypto"
          variant="outlined"
          size="small"
          sx={{ mt: 1 }}
          inputProps={{ 'aria-label': 'Keyword to block' }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose}>Cancel</Button>
        <Button onClick={handleBlock} variant="contained" disableElevation disabled={!value.trim()}>
          Block
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default KeywordMuteDialog;
