import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { handleSportsRequest } from './worker/sportsApi';

function meridianSportsProxyPlugin(): Plugin {
  const attachMiddleware = (middlewares: {
    use: (path: string, fn: (req: any, res: any, next: () => void) => void) => void;
  }) => {
    middlewares.use('/api/sports', async (req, res) => {
      try {
        const origin = `http://${req.headers.host || 'localhost'}`;
        const fullUrl = new URL(req.originalUrl || req.url || '/api/sports', origin).toString();
        const webRes = await handleSportsRequest(new Request(fullUrl, { method: req.method || 'GET' }));
        res.statusCode = webRes.status;
        webRes.headers.forEach((value, key) => {
          res.setHeader(key, value);
        });
        const body = await webRes.text();
        res.end(body);
      } catch (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: (err as Error).message }));
      }
    });
  };

  return {
    name: 'meridian-sports-proxy',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), meridianSportsProxyPlugin()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1200,
  },
});
