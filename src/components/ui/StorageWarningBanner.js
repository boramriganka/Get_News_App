import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';

const Banner = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 8999;
  background: #f59e0b;
  color: #1c1c1c;
  padding: 0.75rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.875rem;
  font-weight: 600;
`;

const BannerActions = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const ManageLink = styled(Link)`
  color: #1c1c1c;
  text-decoration: underline;
  font-weight: 800;
`;

const DismissBtn = styled.button`
  background: none;
  border: 1px solid #1c1c1c44;
  color: #1c1c1c;
  border-radius: 3px;
  padding: 0.2rem 0.6rem;
  font-size: 0.75rem;
  font-weight: 800;
  cursor: pointer;
`;

const StorageWarningBanner = () => {
  const [message, setMessage] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handleQuota = () =>
      setMessage('Storage is full. Some preferences may not be saved.');
    const handleError = (e) =>
      setMessage(`Storage error: ${e.detail?.message ?? 'unknown'}. Some data may not be saved.`);

    window.addEventListener('journal:storage-quota-exceeded', handleQuota);
    window.addEventListener('journal:storage-error', handleError);
    return () => {
      window.removeEventListener('journal:storage-quota-exceeded', handleQuota);
      window.removeEventListener('journal:storage-error', handleError);
    };
  }, []);

  if (!message || dismissed) return null;

  return (
    <Banner role="alert">
      <span>{message}</span>
      <BannerActions>
        <ManageLink to="/news/settings">Free up space →</ManageLink>
        <DismissBtn onClick={() => setDismissed(true)}>Dismiss</DismissBtn>
      </BannerActions>
    </Banner>
  );
};

export default StorageWarningBanner;
