import React from 'react';
import styled from 'styled-components';
import { useDispatch, useSelector } from 'react-redux';
import { selectUserPrefs, setFeedView } from '../../store/userPrefsSlice';
import Main from '../main';
import Paper from './Paper';

const Pick = styled.div`
  display: inline-flex;
  border: 1px solid ${({ theme }) => theme.borderStrong};

  button {
    min-height: 40px;
    padding: 0 16px;
    border: 0;
    background: transparent;
    color: ${({ theme }) => theme.text};
    font: 520 15px/1 var(--font-sans);
    cursor: pointer;
  }
  button[aria-pressed='true'] { background: ${({ theme }) => theme.text}; color: ${({ theme }) => theme.body}; }
`;

// The same news in two ways: printed, or as a list.
const NewsHome = () => {
  const dispatch = useDispatch();
  const { feedView } = useSelector(selectUserPrefs);
  const switcher = (
    <Pick role="group" aria-label="How to show the news">
      {[['paper', 'Paper'], ['list', 'List']].map(([id, label]) => (
        <button key={id} type="button" aria-pressed={feedView === id} onClick={() => dispatch(setFeedView(id))}>{label}</button>
      ))}
    </Pick>
  );
  return feedView === 'list' ? <Main switcher={switcher} /> : <Paper switcher={switcher} onList={() => dispatch(setFeedView('list'))} />;
};

export default NewsHome;
