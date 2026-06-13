import { useSelector, useDispatch } from 'react-redux';
import { selectUserPrefs, setFontSize, setLineHeight } from '../store/userPrefsSlice';

export const FONT_SIZES = { sm: '0.875rem', md: '1rem', lg: '1.15rem' };
export const LINE_HEIGHTS = { compact: 1.45, normal: 1.65, relaxed: 1.9 };

export function useReaderPrefs() {
  const { fontSize, lineHeight } = useSelector(selectUserPrefs);
  const dispatch = useDispatch();
  return {
    fontSize,
    lineHeight,
    setFontSize: (size) => dispatch(setFontSize(size)),
    setLineHeight: (lh) => dispatch(setLineHeight(lh)),
    cssVars: {
      '--reader-font-size': FONT_SIZES[fontSize] ?? FONT_SIZES.md,
      '--reader-line-height': LINE_HEIGHTS[lineHeight] ?? LINE_HEIGHTS.normal,
    },
  };
}
