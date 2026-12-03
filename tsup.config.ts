import { defineConfig } from 'tsup';
import { copyFile } from 'node:fs/promises';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    collection: 'src/components/collection/index.ts',
    button: 'src/components/button/index.ts',
    dialog: 'src/components/dialog/index.ts',
    toast: 'src/components/toast/index.ts',
    ui: 'src/components/ui/index.ts',
    accordion: 'src/components/accordion/index.ts',
    'drawer': 'src/components/drawer/index.ts',
    'dropdown-menu': 'src/components/dropdown-menu/index.ts',
    'popover': 'src/components/popover/index.ts',
    'tooltip': 'src/components/tooltip/index.ts',
    'combobox': 'src/components/combobox/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  onSuccess: async () => { await copyFile('src/components/collection/styles.css', 'dist/styles.css'); },
  minify: true,
  treeshake: true,
  splitting: false,
  target: 'es2019',
  external: ['react', 'react-dom', 'react/jsx-runtime'],
});
