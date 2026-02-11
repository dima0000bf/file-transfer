import { defineConfig } from 'vite';
import { resolve } from 'path';
import { builtinModules } from 'module';

export default defineConfig({
  ssr: {
    noExternal: true,
  },
  
  build: {
    ssr: true,
    target: 'node16',
    outDir: 'dist/be',
    minify: true,
    sourcemap: false,
    emptyOutDir: false,
    
    rollupOptions: {
      input: resolve(__dirname, 'src/be/server.ts'),
      
      output: {
        format: 'esm',
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        manualChunks: undefined,
      },
      
      external: [...builtinModules],
    },
  },
});