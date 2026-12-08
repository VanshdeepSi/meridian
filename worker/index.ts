import { handleSportsRequest } from './sportsApi';

interface WorkerEnv {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

interface WorkerCtx {
  waitUntil: (promise: Promise<unknown>) => void;
}

export default {
  async fetch(request: Request, env: WorkerEnv, ctx: WorkerCtx): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/sports') {
      const cache = (caches as unknown as { default?: Cache }).default;
      const cacheKey = new Request(url.toString(), { method: 'GET' });

      if (cache) {
        const cached = await cache.match(cacheKey);
        if (cached) return cached;
      }

      const response = await handleSportsRequest(request);
      if (cache && response.ok) {
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
      }
      return response;
    }

    return env.ASSETS.fetch(request);
  },
};
