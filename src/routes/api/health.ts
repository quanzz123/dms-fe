import { createFileRoute } from '@tanstack/react-router';

// Liveness check for the Docker HEALTHCHECK and the blue-green deploy
// health-check step — plain 200, no auth, independent of the dashboard
// routes and their auth redirects.
export const Route = createFileRoute('/api/health')({
  server: {
    handlers: {
      GET: async () => Response.json({ status: 'ok' })
    }
  }
});
