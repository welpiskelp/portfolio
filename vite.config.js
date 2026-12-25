import { defineConfig } from 'vite';
import { publishing } from './build/plugin.js';

export default defineConfig({
  // The site's address after the domain name. Use '/' for a custom domain.
  base: '/portfolio/',
  plugins: [publishing()],
  // The CSS minifier folds `font-stretch: 80%` into the `font` shorthand, where
  // percentages are invalid, and browsers then drop the whole declaration.
  build: { chunkSizeWarningLimit: 900, cssMinify: false },
});
