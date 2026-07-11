import React, { useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { useSelector, useDispatch } from 'react-redux';
import { selectToasts, dismissToast } from '../../store/toastSlice';

const slideIn = keyframes`
  from { transform: translateY(8px); opacity: 0; }
  to   { transform: translateY(0);   opacity: 1; }
`;

const Stack = styled.div`
  position: fixed;
  bottom: 1.5rem;
  left: 1.5rem;
  z-index: 9000;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  pointer-events: none;

  @media (max-width: 600px) {
    left: 1rem;
    right: 1rem;
    bottom: 1rem;
  }
`;

const Toast = styled.div`
  pointer-events: all;
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.85rem 1.25rem;
  background: ${({ theme }) => theme.text};
  color: ${({ theme }) => theme.body};
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 600;
  max-width: 360px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  animation: ${slideIn} 0.2s ease;

  @media (max-width: 600px) {
    max-width: 100%;
  }
`;

const UndoBtn = styled.button`
  background: none;
  border: 1px solid ${({ theme }) => theme.body}66;
  color: ${({ theme }) => theme.body};
  border-radius: 3px;
  padding: 0.2rem 0.6rem;
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s;

  &:hover { background: ${({ theme }) => theme.body}22; }
`;

const DismissBtn = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.body};
  opacity: 0.5;
  cursor: pointer;
  padding: 0;
  font-size: 1rem;
  line-height: 1;
  margin-left: auto;

  &:hover { opacity: 1; }
`;

const ToastItem = ({ toast }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(() => dispatch(dismissToast(toast.id)), toast.duration ?? 4000);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, dispatch]);

  const handleUndo = () => {
    if (toast.undoAction) dispatch(toast.undoAction);
    dispatch(dismissToast(toast.id));
  };

  return (
    <Toast role="alert" aria-live="polite">
      <span>{toast.message}</span>
      {toast.undoAction && (
        <UndoBtn onClick={handleUndo}>Undo</UndoBtn>
      )}
      <DismissBtn onClick={() => dispatch(dismissToast(toast.id))} aria-label="Dismiss">×</DismissBtn>
    </Toast>
  );
};

const ToastStack = () => {
  const toasts = useSelector(selectToasts);
  if (toasts.length === 0) return null;

  return (
    <Stack role="status" aria-live="polite" aria-label="Notifications">
      {toasts.map((t) => <ToastItem key={t.id} toast={t} />)}
    </Stack>
  );
};

export default ToastStack;
