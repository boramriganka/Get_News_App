import React, { useState } from 'react';
import styled from 'styled-components';
import { nextByCount, nextByMark } from '../../../explainers/models/apps';
import { Btn, Caption, Label, Row, Stack } from './kit';

const Pair = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  ol { margin: 8px 0 0; padding: 0; list-style: none; }
  li { padding: 7px 0; border-top: 1px solid ${({ theme }) => theme.border}; font: 450 15px/1.4 var(--font-sans); }
  li[data-twice='true'] { color: ${({ theme }) => theme.accent}; }
`;

const SIZE = 3;
const FEED = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
const START = { feed: FEED, count: FEED.slice(0, SIZE), mark: FEED.slice(0, SIZE), news: 'Both lists have loaded the first three posts.' };

const NOTE = {
  simple: 'Press "Two new posts", then "Load more". The left list shows you things you have already read. The right one carries on from where you were.',
  dev: '"Skip 3" depends on what is above you now. "After post 10" does not, so posts arriving or leaving at the top make no difference.',
  interview: 'The bookmark works here because ids only go down the list. If the order can change, the bookmark has to hold the sort value and a unique id, or point at a saved ordering.',
};

const missed = (list, feed) => feed.filter((id) => id < Math.max(...list) && id > Math.min(...list) && !list.includes(id));

const List = ({ title, ids, gone }) => (
  <div>
    <Label>{title}</Label>
    <ol>
      {ids.map((id, i) => {
        const twice = ids.indexOf(id) !== i;
        return <li key={`${id}-${i}`} data-twice={twice}>Post {id}{twice ? ', again' : ''}</li>;
      })}
      {gone.map((id) => <li key={`gone-${id}`} data-twice="true">Post {id} never shown</li>)}
    </ol>
  </div>
);

const PagingLab = ({ mode = 'simple' }) => {
  const [s, setS] = useState(START);
  const { feed, count, mark } = s;

  const more = () => setS({
    ...s,
    count: [...count, ...nextByCount(feed, count.length, SIZE)],
    mark: [...mark, ...nextByMark(feed, mark[mark.length - 1], SIZE)],
    news: 'Both lists asked for three more.',
  });
  const arrive = () => setS({ ...s, feed: [Math.max(...feed) + 2, Math.max(...feed) + 1, ...feed], news: 'Two new posts went in at the top. Now load more.' });
  const remove = () => setS({ ...s, feed: feed.filter((id) => id !== feed[1]), news: `Post ${feed[1]} was deleted. Now load more.` });

  return (
    <Stack>
      <Row>
        <Btn type="button" onClick={arrive} disabled={feed.length > 16}>Two new posts</Btn>
        <Btn type="button" onClick={remove} disabled={feed.length < 8}>Delete one post</Btn>
        <Btn type="button" onClick={more} disabled={mark[mark.length - 1] === 1}>Load more</Btn>
        <Btn type="button" onClick={() => setS(START)}>Start again</Btn>
      </Row>
      <Label aria-live="polite">{s.news}</Label>
      <Pair>
        <List title={`Skip the first ${count.length}`} ids={count} gone={missed(count, feed)} />
        <List title={`After post ${mark[mark.length - 1]}`} ids={mark} gone={missed(mark, feed)} />
      </Pair>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default PagingLab;
