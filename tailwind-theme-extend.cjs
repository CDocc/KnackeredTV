/* Tailwind theme additions for the new look (see DESIGN.md).
 * Merge into `theme.extend` in tailwind.config.cjs, e.g.
 *
 *   const tv = require('./tailwind-theme-extend.cjs');
 *   module.exports = { ..., theme: { extend: { ...existingExtend, ...tv } } };
 *
 * (If the config already has colors/borderRadius/etc. in extend, merge those keys
 * by hand so nothing existing is overwritten.)
 *
 * Everything is namespaced "tv" so it cannot clash with existing classes:
 *   bg-tv-bg, text-tv-muted, border-tv-surface-border, rounded-tv-panel, bg-tv-primary ...
 */
module.exports = {
  colors: {
    tv: {
      bg: '#000000',
      'surface-top': '#120e1b',
      'surface-bottom': '#06040b',
      'surface-border': '#15131c',
      tile: '#0b0910',
      'tile-border': '#191919',
      pill: '#232129',
      'pill-dark': '#1b1820',
      'btn-secondary': '#27242b',
      'btn-secondary-border': '#6b6970',
      text: '#f4f4f4',
      muted: '#a8a6ad',
      accent: '#a839d0',
      from: '#8539f3',
      to: '#a438d0',
      star: '#f4b82c',
      'icon-blue': '#228afe',
      'progress-from': '#a13ce8',
      'progress-to': '#6630d5',
    },
  },
  fontFamily: {
    // Roboto bundled locally (npm i @fontsource/roboto) so the desktop app works offline
    tv: ['Roboto', 'system-ui', 'Segoe UI', 'sans-serif'],
  },
  borderRadius: {
    'tv-hero': '12px',
    'tv-panel': '20px',
    'tv-tile': '8px',
    'tv-btn': '6px',
    'tv-poster': '6px',
  },
  backgroundImage: {
    'tv-primary': 'linear-gradient(90deg, #8539f3, #a438d0)',
    'tv-panel': 'linear-gradient(180deg, #120e1b, #06040b)',
    'tv-progress': 'linear-gradient(90deg, #a13ce8, #6630d5)',
    'tv-icon': 'linear-gradient(135deg, #228afe, #a839d0)',
    'tv-hero-fade':
      'linear-gradient(90deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.55) 40%, rgba(0,0,0,0) 75%), linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(0,0,0,.9) 100%)',
  },
  boxShadow: {
    'tv-glow': '0 0 24px rgba(168, 57, 208, 0.45)',
  },
};
