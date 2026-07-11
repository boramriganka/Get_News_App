// Lightweight replacements for the handful of @mui/material components the app
// used, built on styled-components so the app ships a single CSS-in-JS runtime
// (prerequisite for clean SSR). Only the props actually used in the codebase
// are supported.
import React, { useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';

// ── Badge ────────────────────────────────────────────────────────────────────
// Used as <Badge badgeContent={n} color="error" sx={{ ml: 1 }}> wrapping nothing
// (count pill beside text). We render a small inline count pill.
const BadgeDot = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  margin-left: 6px;
  border-radius: 999px;
  background: ${({ theme }) => theme.accent};
  color: #fff;
  font-family: var(--font-mono);
  font-size: 0.6rem;
  font-weight: 700;
  line-height: 1;
  vertical-align: middle;
`;

export const Badge = ({ badgeContent, children }) => (
  <>
    {children}
    {badgeContent ? <BadgeDot>{badgeContent}</BadgeDot> : null}
  </>
);

// ── IconButton ───────────────────────────────────────────────────────────────
export const IconButton = styled.button.withConfig({
  shouldForwardProp: (p) => !['size', 'edge', 'sx'].includes(p),
})`
  background: none;
  border: none;
  cursor: pointer;
  color: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  border-radius: 50%;
  transition: background var(--dur-fast) var(--ease-out);

  &:hover { background: ${({ theme }) => theme.border}55; }
  &:disabled { opacity: 0.4; cursor: default; }
`;

// ── Button ───────────────────────────────────────────────────────────────────
export const Button = styled.button.withConfig({
  shouldForwardProp: (p) => !['variant', 'size', 'startIcon', 'fullWidth', 'disableElevation', 'sx'].includes(p),
})`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  font-family: var(--font-sans);
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  transition: background var(--dur-fast) var(--ease-out),
              border-color var(--dur-fast) var(--ease-out),
              color var(--dur-fast) var(--ease-out);
  border: 1px solid
    ${({ theme, variant }) => (variant === 'outlined' ? theme.border : 'transparent')};
  background: ${({ theme, variant }) =>
    variant === 'contained' ? theme.accent : 'transparent'};
  color: ${({ theme, variant }) =>
    variant === 'contained' ? '#fff' : theme.text};

  &:hover {
    background: ${({ theme, variant }) =>
      variant === 'contained' ? theme.accentHover : `${theme.border}44`};
    border-color: ${({ theme, variant }) =>
      variant === 'outlined' ? theme.accent : 'transparent'};
  }
  &:disabled { opacity: 0.45; cursor: default; }
`;

// ── Typography ───────────────────────────────────────────────────────────────
export const Typography = styled.p.withConfig({
  shouldForwardProp: (p) => !['variant', 'gutterBottom', 'component', 'sx', 'color', 'align'].includes(p),
})`
  margin: 0 0 ${({ gutterBottom }) => (gutterBottom ? '0.5rem' : '0')};
  font-family: var(--font-read);
  color: ${({ theme }) => theme.text};
`;

// ── Tooltip ──────────────────────────────────────────────────────────────────
// Minimal: render the child with a native title attribute for the label.
export const Tooltip = ({ title, children }) => {
  if (!React.isValidElement(children)) return children;
  return React.cloneElement(children, { title: typeof title === 'string' ? title : undefined });
};

// ── Floating layer shared by Menu / Popover ──────────────────────────────────
const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1200;
`;

const Floating = styled.div`
  position: fixed;
  z-index: 1201;
  min-width: 180px;
  background: ${({ theme }) => theme.body};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.18);
  overflow: hidden;
`;

// Compute a viewport-anchored position from the trigger element.
const useAnchorRect = (anchorEl) => {
  if (!anchorEl) return null;
  const r = anchorEl.getBoundingClientRect();
  return r;
};

const Layer = ({ anchorEl, open, onClose, children, align = 'left', offsetY = 6, width }) => {
  const ref = useRef(null);
  const rect = useAnchorRect(anchorEl);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !rect || typeof document === 'undefined') return null;

  const style = {
    top: Math.min(rect.bottom + offsetY, window.innerHeight - 8),
    ...(align === 'right'
      ? { right: Math.max(8, window.innerWidth - rect.right) }
      : { left: Math.max(8, rect.left) }),
    ...(width ? { width } : {}),
    maxHeight: window.innerHeight - rect.bottom - 16,
  };

  return createPortal(
    <>
      <Backdrop onClick={onClose} />
      <Floating ref={ref} style={style} role="dialog">
        {children}
      </Floating>
    </>,
    document.body
  );
};

// ── Menu / MenuItem ──────────────────────────────────────────────────────────
// Used as <Menu anchorEl={el} open={bool} onClose={fn}> <MenuItem onClick>…
export const Menu = ({ anchorEl, open, onClose, children, anchorOrigin }) => {
  const align = anchorOrigin?.horizontal === 'right' ? 'right' : 'left';
  return (
    <Layer anchorEl={anchorEl} open={open} onClose={onClose} align={align}>
      <div role="menu">{children}</div>
    </Layer>
  );
};

export const MenuItem = styled.button.withConfig({
  shouldForwardProp: (p) => !['dense', 'disableRipple', 'sx'].includes(p),
})`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  font-family: var(--font-sans);
  font-size: 0.85rem;
  color: ${({ theme }) => theme.text};
  padding: 0.6rem 1rem;

  &:hover { background: ${({ theme }) => theme.border}44; }
  &:disabled { opacity: 0.4; cursor: default; }
`;

// ── Popover ──────────────────────────────────────────────────────────────────
// Used as <Popover open anchorEl onClose anchorOrigin transformOrigin> <Panel/>
export const Popover = ({ open, anchorEl, onClose, children, anchorOrigin }) => {
  const align = anchorOrigin?.horizontal === 'right' ? 'right' : 'left';
  return (
    <Layer anchorEl={anchorEl} open={open} onClose={onClose} align={align}>
      {children}
    </Layer>
  );
};

// ── Dialog ───────────────────────────────────────────────────────────────────
const DialogBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1300;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
`;

const DialogPaper = styled.div`
  width: min(480px, 100%);
  max-height: 85vh;
  overflow-y: auto;
  background: ${({ theme }) => theme.body};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
`;

export const Dialog = ({ open, onClose, children, maxWidth, fullWidth }) => {
  const onBackdrop = useCallback((e) => {
    if (e.target === e.currentTarget) onClose?.();
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <DialogBackdrop onClick={onBackdrop}>
      <DialogPaper role="dialog" aria-modal="true">{children}</DialogPaper>
    </DialogBackdrop>,
    document.body
  );
};

export const DialogTitle = styled.h2`
  font-family: var(--font-serif);
  font-size: 1.3rem;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
  margin: 0;
  padding: 1.25rem 1.5rem 0.5rem;
`;

export const DialogContent = styled.div`
  padding: 0.5rem 1.5rem 1rem;
  font-family: var(--font-read);
  color: ${({ theme }) => theme.text};
`;

export const DialogActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem 1.25rem;
`;

// ── TextField ────────────────────────────────────────────────────────────────
const FieldWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  width: ${({ $fullWidth }) => ($fullWidth ? '100%' : 'auto')};
`;

const FieldLabel = styled.label`
  font-family: var(--font-mono);
  font-size: 0.65rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
`;

const FieldInput = styled.input`
  width: 100%;
  padding: 0.55rem 0.75rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  background: ${({ theme }) => theme.body};
  color: ${({ theme }) => theme.text};
  font-family: var(--font-read);
  font-size: 0.9rem;

  &:focus { outline: none; border-color: ${({ theme }) => theme.accent}; }
`;

export const TextField = ({ label, value, onChange, placeholder, fullWidth, multiline, rows, autoFocus, ...rest }) => (
  <FieldWrap $fullWidth={fullWidth}>
    {label && <FieldLabel>{label}</FieldLabel>}
    {multiline ? (
      <FieldInput as="textarea" rows={rows || 3} value={value} onChange={onChange} placeholder={placeholder} autoFocus={autoFocus} {...rest} />
    ) : (
      <FieldInput value={value} onChange={onChange} placeholder={placeholder} autoFocus={autoFocus} {...rest} />
    )}
  </FieldWrap>
);
