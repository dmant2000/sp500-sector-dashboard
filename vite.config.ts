import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/finance': {
        target: 'https://query1.finance.yahoo.com',
        changeOrigin: true,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko)',
        },
        rewrite: (path) => {
          // /api/finance/XLK?period1=...&period2=... -> /v8/finance/chart/XLK?period1=...&period2=...&interval=1wk&includePrePost=false
          const match = path.match(/\/api\/finance\/([^?]+)(.*)/);
          if (match) {
            const symbol = match[1];
            const queryString = match[2];
            return `/v8/finance/chart/${symbol}${queryString}&interval=1wk&includePrePost=false`;
          }
          return path;
        },
      },
    },
  },
})
