import React from 'react';
import styled from 'styled-components';
import { useSelector, useDispatch } from 'react-redux';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import { selectMuteItems, unmute, clearAllMutes } from '../../store/muteFiltersSlice';
import { showToast } from '../../store/toastSlice';

const PageContainer = styled.div`
  padding: 2rem 1.5rem;
  max-width: 860px;
  margin: 0 auto;
`;

const PageHeader = styled.div`
  margin-bottom: 3rem;
  padding-bottom: 1.5rem;
  border-bottom: 2px solid ${({ theme }) => theme.text};
`;

const PageTitle = styled.h1`
  font-size: clamp(2rem, 6vw, 3.5rem);
  margin: 0 0 0.5rem;
  line-height: 1;
`;

const PageSubtitle = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1rem;
  font-weight: 500;
`;

const Section = styled.section`
  margin-bottom: 3rem;
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.25rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const SectionTitle = styled.h2`
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${({ theme }) => theme.textSecondary};
  margin: 0;
`;

const ClearBtn = styled.button`
  background: none;
  border: none;
  font-size: 0.75rem;
  font-weight: 700;
  color: ${({ theme }) => theme.textSecondary};
  cursor: pointer;
  text-transform: uppercase;
  letter-spacing: 0.05em;

  &:hover { color: ${({ theme }) => theme.accent}; }
`;

const MuteList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const MuteRow = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  background: ${({ theme }) => theme.border}22;
  border-radius: 4px;
  gap: 1rem;
`;

const MuteValue = styled.span`
  font-weight: 600;
  font-size: 0.95rem;
`;

const DateAdded = styled.span`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textSecondary};
  margin-left: auto;
`;

const RemoveBtn = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.textSecondary};
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 4px;
  border-radius: 4px;
  transition: color 0.15s;

  &:hover { color: ${({ theme }) => theme.accent}; }
`;

const EmptyNote = styled.p`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.textSecondary};
  font-style: italic;
  padding: 1rem 0;
`;

const MuteSettingsPage = () => {
  const dispatch = useDispatch();
  const muteItems = useSelector(selectMuteItems);
  const sources = muteItems.filter((m) => m.type === 'source');
  const keywords = muteItems.filter((m) => m.type === 'keyword');

  const handleRemove = (item) => {
    dispatch(unmute(item.id));
    dispatch(showToast({ message: `Unmuted: ${item.value}` }));
  };

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleDateString();
    } catch {
      return '';
    }
  };

  const renderList = (items) => {
    if (items.length === 0) {
      return <EmptyNote>None added yet.</EmptyNote>;
    }
    return (
      <MuteList>
        {items.map((item) => (
          <MuteRow key={item.id}>
            <MuteValue>{item.value}</MuteValue>
            <DateAdded>{formatDate(item.createdAt)}</DateAdded>
            <RemoveBtn
              onClick={() => handleRemove(item)}
              aria-label={`Unmute ${item.value}`}
            >
              <RemoveCircleOutlineIcon sx={{ fontSize: 20 }} />
            </RemoveBtn>
          </MuteRow>
        ))}
      </MuteList>
    );
  };

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle>Mute settings</PageTitle>
        <PageSubtitle>
          Articles from muted sources or containing blocked keywords will not appear in your feed.
        </PageSubtitle>
      </PageHeader>

      <Section>
        <SectionHeader>
          <SectionTitle>Muted sources ({sources.length})</SectionTitle>
          {sources.length > 0 && (
            <ClearBtn onClick={() => dispatch(clearAllMutes())}>Clear all</ClearBtn>
          )}
        </SectionHeader>
        {renderList(sources)}
      </Section>

      <Section>
        <SectionHeader>
          <SectionTitle>Blocked keywords ({keywords.length})</SectionTitle>
        </SectionHeader>
        {renderList(keywords)}
      </Section>
    </PageContainer>
  );
};

export default MuteSettingsPage;
