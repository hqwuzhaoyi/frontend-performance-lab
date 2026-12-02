export const colors = {
  green: '#66a48a',
  blue: '#7b98b9',
  amber: '#d3a15c',
  purple: '#a392c1',
  gray: '#a5b4ac',
};

export const formatMs = (value) => Math.round(value).toLocaleString('en-US') + ' ms';
export const clamp = (value) => Math.min(1, Math.max(0, value));
