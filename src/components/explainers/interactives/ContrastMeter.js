import React, { useState, useCallback } from 'react';
import styled from 'styled-components';

const Wrapper = styled.div`
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  padding: 1.5rem;
`;

const InputRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1.5rem;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const ColorInput = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const Swatch = styled.input`
  width: 44px;
  height: 44px;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  cursor: pointer;
  padding: 2px;
  background: none;
`;

const Hex = styled.input`
  flex: 1;
  font-family: var(--font-mono);
  font-size: 0.88rem;
  background: ${({ theme }) => theme.body};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
  color: ${({ theme }) => theme.text};
  outline: none;

  &:focus {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const PreviewBox = styled.div.withConfig({
  shouldForwardProp: (p) => !['$fg', '$bg'].includes(p),
})`
  background: ${({ $bg }) => $bg};
  color: ${({ $fg }) => $fg};
  border-radius: 8px;
  padding: 1.25rem 1.5rem;
  margin-bottom: 1.5rem;
  font-size: 1.1rem;
  font-weight: 500;
  text-align: center;
`;

const ResultRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
`;

const RatioDisplay = styled.div.withConfig({
  shouldForwardProp: (p) => !['$pass'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 1.6rem;
  font-weight: 600;
  color: ${({ theme, $pass }) => $pass ? theme.accent : '#c0392b'};
`;

const Badges = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const Badge = styled.span.withConfig({
  shouldForwardProp: (p) => !['$pass'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  padding: 0.25rem 0.6rem;
  border-radius: 4px;
  background: ${({ theme, $pass }) => $pass ? theme.accent + '22' : theme.border};
  color: ${({ theme, $pass }) => $pass ? theme.accent : theme.textSecondary};
  border: 1px solid ${({ theme, $pass }) => $pass ? theme.accent + '44' : theme.border};
`;

const hexToRgb = (hex) => {
  const m = hex.replace('#', '').match(/.{2}/g);
  if (!m || m.length < 3) return null;
  return m.slice(0, 3).map((x) => parseInt(x, 16));
};

const relativeLum = ([r, g, b]) => {
  const s = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2];
};

const contrastRatio = (hex1, hex2) => {
  const r1 = hexToRgb(hex1);
  const r2 = hexToRgb(hex2);
  if (!r1 || !r2) return null;
  const l1 = relativeLum(r1);
  const l2 = relativeLum(r2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
};

const ContrastMeter = () => {
  const [fg, setFg] = useState('#16140f');
  const [bg, setBg] = useState('#f3efe7');

  const updateColor = useCallback((setter) => (e) => {
    const val = e.target.value;
    if (/^#[0-9a-fA-F]{0,6}$/.test(val)) setter(val);
  }, []);

  const ratio = fg.length === 7 && bg.length === 7 ? contrastRatio(fg, bg) : null;
  const aaLarge = ratio !== null && ratio >= 3;
  const aaSmall = ratio !== null && ratio >= 4.5;
  const aaaLarge = ratio !== null && ratio >= 4.5;
  const aaaSmall = ratio !== null && ratio >= 7;

  return (
    <Wrapper>
      <InputRow>
        <ColorInput>
          <Label htmlFor="cm-fg">Text color</Label>
          <Row>
            <Swatch type="color" id="cm-fg" value={fg.length === 7 ? fg : '#000000'}
              onChange={(e) => setFg(e.target.value)} />
            <Hex value={fg} onChange={updateColor(setFg)} placeholder="#16140f" maxLength={7} />
          </Row>
        </ColorInput>
        <ColorInput>
          <Label htmlFor="cm-bg">Background</Label>
          <Row>
            <Swatch type="color" id="cm-bg" value={bg.length === 7 ? bg : '#ffffff'}
              onChange={(e) => setBg(e.target.value)} />
            <Hex value={bg} onChange={updateColor(setBg)} placeholder="#f3efe7" maxLength={7} />
          </Row>
        </ColorInput>
      </InputRow>

      {fg.length === 7 && bg.length === 7 && (
        <PreviewBox $fg={fg} $bg={bg}>Sample text looks like this</PreviewBox>
      )}

      {ratio !== null ? (
        <ResultRow>
          <RatioDisplay $pass={aaSmall}>{ratio.toFixed(2)}:1</RatioDisplay>
          <Badges>
            <Badge $pass={aaLarge}>AA Large {aaLarge ? 'Pass' : 'Fail'}</Badge>
            <Badge $pass={aaSmall}>AA Small {aaSmall ? 'Pass' : 'Fail'}</Badge>
            <Badge $pass={aaaLarge}>AAA Large {aaaLarge ? 'Pass' : 'Fail'}</Badge>
            <Badge $pass={aaaSmall}>AAA Small {aaaSmall ? 'Pass' : 'Fail'}</Badge>
          </Badges>
        </ResultRow>
      ) : (
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', opacity: 0.5 }}>
          Enter valid hex colors to see the contrast ratio.
        </p>
      )}
    </Wrapper>
  );
};

export default ContrastMeter;
