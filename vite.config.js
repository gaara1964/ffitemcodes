import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { gunzipSync } from 'node:zlib';
import { decode } from '@msgpack/msgpack';

const SOURCE_DATA_URL = 'https://ff-item.netlify.app/data.msgpack.gz';

function localItemsApi() {
  return {
    name: 'local-items-api',
    configureServer(server) {
      server.middlewares.use('/api/items', async (_req, res) => {
        try {
          const upstream = await fetch(SOURCE_DATA_URL, { cache: 'no-store' });
          if (!upstream.ok) throw new Error(`Source returned ${upstream.status}`);
          const compressed = Buffer.from(await upstream.arrayBuffer());
          const records = decode(gunzipSync(compressed));
          const body = JSON.stringify(records);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.setHeader('X-Items-Count', String(records.length));
          res.end(body);
        } catch (error) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Unable to load the source item catalogue.', detail: error.message }));
        }
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), localItemsApi()],
  server: { port: 5173, proxy: {} },
  build: { outDir: 'dist', sourcemap: false },
});
