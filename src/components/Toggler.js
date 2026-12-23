import React from 'react';
import { HeaderButton } from './ui/HeaderButton';

const Toggle = ({ theme, toggleTheme }) => (
  <HeaderButton onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
    {theme === 'light' ? 'Dark' : 'Light'}
  </HeaderButton>
);

export default Toggle;
