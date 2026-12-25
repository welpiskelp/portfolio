import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // The CSS minifier folds `font-stretch: 80%` into the `font` shorthand, where
  // percentages are invalid, and browsers then drop the whole declaration.
  build: { chunkSizeWarningLimit: 900, cssMinify: false, rolldownOptions: { input: ['index.html', 'blog.html'] } },
});
