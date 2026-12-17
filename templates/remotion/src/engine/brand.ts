// The brand of this video: src/theme.json, written by scripts/brand.py from brands/<name>/brand.json.
import theme from '../theme.json';
export const T = theme as any;
export const TITLE_FONT = `'${T.fonts?.title || 'Oxanium'}', sans-serif`, TEXT_FONT = `'${T.fonts?.text || 'Sora'}', sans-serif`;
