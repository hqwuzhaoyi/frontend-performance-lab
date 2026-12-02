export const formatMs = (value) => Math.round(value).toLocaleString('en-US') + ' ms'
export const formatSeconds = (value) => (value / 1000).toFixed(2) + ' s'
export const clampProgress = (value) => Math.max(0, Math.min(1, value))

export const colors = {
  green: '#66a48a',
  blue: '#7b98b9',
  amber: '#d3a15c',
  purple: '#a392c1',
}
