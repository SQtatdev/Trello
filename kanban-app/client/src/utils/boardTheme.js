// client/src/utils/boardTheme.js
// Centralized theme helpers for board customization.
// Keeps color/pattern logic in one place instead of scattering it
// across components, per the "centralized theme variables" requirement.

export const DEFAULT_CUSTOMIZATION = {
  backgroundType: 'gradient',
  backgroundColor: '#0079bf',
  backgroundSecondaryColor: '#1d6fa4',
  backgroundGradientAngle: 135,
  backgroundPattern: 'none',
  listColor: '#f1f2f4',
  cardColor: '#ffffff',
  textColor: '#172b4d',
};

export const CUSTOMIZATION_FIELDS = Object.keys(DEFAULT_CUSTOMIZATION);

// Only pull the customization-related keys off a board object, falling back
// to defaults for boards created before this feature existed (nullable/undefined fields).
export function extractCustomization(board) {
  const result = {};
  for (const field of CUSTOMIZATION_FIELDS) {
    result[field] = board?.[field] ?? DEFAULT_CUSTOMIZATION[field];
  }
  return result;
}

export const BACKGROUND_TYPES = [
  { value: 'solid', label: 'Solid' },
  { value: 'gradient', label: 'Gradient' },
  { value: 'pattern', label: 'Pattern' },
];

export const BACKGROUND_PATTERNS = [
  { value: 'none', label: 'None' },
  { value: 'dots', label: 'Dots' },
  { value: 'grid', label: 'Grid' },
  { value: 'diagonal', label: 'Diagonal' },
  { value: 'waves', label: 'Waves' },
  { value: 'geometric', label: 'Geometric' },
];

// A Trello-esque preset palette reused across all color pickers.
export const PRESET_COLORS = [
  '#0079bf', '#1d6fa4', '#519839', '#d29034', '#b04632',
  '#89609e', '#cd5a91', '#4bbf6b', '#00aecc', '#172b4d',
  '#f1f2f4', '#ffffff', '#26292c', '#5e6c84', '#eb5a46',
];

// Returns a valid CSS `background` value for the board surface
// (solid color, gradient, or the base color under a pattern overlay).
export function getBoardBackgroundCss(customization) {
  const { backgroundType, backgroundColor, backgroundSecondaryColor, backgroundGradientAngle } = customization;

  if (backgroundType === 'gradient') {
    return `linear-gradient(${backgroundGradientAngle}deg, ${backgroundColor}, ${backgroundSecondaryColor})`;
  }
  // 'solid' and 'pattern' both use a flat base color;
  // patterns are layered on top via getPatternOverlayStyle().
  return backgroundColor;
}

// Returns an inline style object for a pattern overlay <div>, or null when there's no pattern.
// Implemented purely with CSS gradients so no external images are needed.
export function getPatternOverlayStyle(pattern) {
  switch (pattern) {
    case 'dots':
      return {
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.35) 1.5px, transparent 1.5px)',
        backgroundSize: '18px 18px',
      };
    case 'grid':
      return {
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), ' +
          'linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      };
    case 'diagonal':
      return {
        backgroundImage:
          'repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0, rgba(255,255,255,0.22) 2px, transparent 2px, transparent 14px)',
      };
    case 'waves':
      return {
        backgroundImage:
          'radial-gradient(circle at 100% 50%, transparent 20%, rgba(255,255,255,0.16) 21%, rgba(255,255,255,0.16) 34%, transparent 35%, transparent), ' +
          'radial-gradient(circle at 0% 50%, transparent 20%, rgba(255,255,255,0.16) 21%, rgba(255,255,255,0.16) 34%, transparent 35%, transparent)',
        backgroundSize: '46px 92px',
      };
    case 'geometric':
      return {
        backgroundImage:
          'repeating-linear-gradient(45deg, rgba(255,255,255,0.16) 0, rgba(255,255,255,0.16) 1px, transparent 1px, transparent 20px), ' +
          'repeating-linear-gradient(-45deg, rgba(255,255,255,0.16) 0, rgba(255,255,255,0.16) 1px, transparent 1px, transparent 20px)',
      };
    case 'none':
    default:
      return null;
  }
}

// Builds the CSS custom properties applied to the board wrapper so the rest
// of the tree (lists, cards, text) can theme itself via var(--...).
export function buildBoardCssVars(customization) {
  return {
    '--board-background': getBoardBackgroundCss(customization),
    '--list-background': customization.listColor,
    '--card-background': customization.cardColor,
    '--board-text': customization.textColor,
  };
}
