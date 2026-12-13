import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    rollupOptions: {
      output: {
        // The domain/build module pulls in every JSON file synchronously.
        // Split it (and its api/source wrapper) into a dedicated chunk so the
        // entry bundle stays under 500 kB while data stays eager for the Layout.
        manualChunks: (id) => {
          if (id.includes('src/domain/build') || id.includes('src/api/source')) {
            return 'proxiaData';
          }
        },
      },
    },
  },
});
