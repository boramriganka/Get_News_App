// Journal's own palette: warm paper, near-black ink, one coral.
// Colours stay six-digit hex: components append alpha pairs to them.
export const lightTheme = {
  name: 'light',
  body: '#f3efe7',
  surface: '#e9e3d7',
  text: '#16140f',
  textSecondary: '#645e52',
  accent: '#a8331f',
  onAccent: '#fff8ef',
  border: '#d3ccbd',
  borderStrong: '#8d8676',
  toggleBorder: '#16140f',
  background: '#f3efe7',
};

export const darkTheme = {
  name: 'dark',
  body: '#100f0d',
  surface: '#1d1b17',
  text: '#f1ece2',
  textSecondary: '#a69d8c',
  accent: '#e8765a',
  onAccent: '#16140f',
  border: '#35322b',
  borderStrong: '#79725f',
  toggleBorder: '#f1ece2',
  background: '#100f0d',
};

// Things you can operate always sit on the dark ground, on either theme, so a
// working model is recognisable before you read a word.
export const benchTheme = {
  ...darkTheme,
  name: 'bench',
  body: '#16140f',
  surface: '#221f19',
  background: '#16140f',
};

// Colour is a chapter break: each topic owns one flat field.
// spot is the same hue tuned to be readable as text on each paper.
const CHAPTERS = {
  ai: { field: '#a8331f', on: '#fff8ef', light: '#a8331f', dark: '#e8765a' },
  'building-with-ai': { field: '#d9c7a3', on: '#16140f', light: '#6d5423', dark: '#d9c7a3' },
  frontend: { field: '#c9d5c4', on: '#16140f', light: '#41603a', dark: '#a9c49f' },
  apps: { field: '#c7cba0', on: '#16140f', light: '#555a1c', dark: '#c7cba0' },
  javascript: { field: '#e9b949', on: '#16140f', light: '#7d5a06', dark: '#e9b949' },
  react: { field: '#26465a', on: '#f3efe7', light: '#26465a', dark: '#94bcd4' },
  node: { field: '#1f4d52', on: '#f3efe7', light: '#1f4d52', dark: '#86c0c4' },
  vue: { field: '#1f5441', on: '#f3efe7', light: '#1f5441', dark: '#7fc2a5' },
  tools: { field: '#e9a58c', on: '#16140f', light: '#8f4327', dark: '#e9a58c' },
  'case-studies': { field: '#43304d', on: '#f3efe7', light: '#5b4168', dark: '#c4a6d3' },
};

export const chapter = (id, theme) => {
  const c = CHAPTERS[id] || CHAPTERS.ai;
  return { field: c.field, on: c.on, spot: theme && theme.name !== 'light' ? c.dark : c.light };
};
