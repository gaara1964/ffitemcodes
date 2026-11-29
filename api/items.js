import { gunzipSync, gzipSync } from 'node:zlib';
import { decode } from '@msgpack/msgpack';

const SOURCE_DATA_URL = 'https://ff-item.netlify.app/data.msgpack.gz';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const upstream = await fetch(SOURCE_DATA_URL, {
      headers: { 'User-Agent': 'FFItemCodes/1.0 (+live catalogue proxy)' },
      cache: 'no-store',
    });

    if (!upstream.ok) {
      throw new Error(`The source catalogue returned HTTP ${upstream.status}`);
    }

    const compressed = Buffer.from(await upstream.arrayBuffer());
    const records = decode(gunzipSync(compressed));
    const json = Buffer.from(JSON.stringify(records));
    const responseBody = gzipSync(json, { level: 6 });

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('X-Items-Count', String(records.length));
    res.setHeader('X-Source-Feed', 'ff-item.netlify.app/data.msgpack.gz');
    if (req.method === 'HEAD') return res.status(200).end();
    return res.status(200).send(responseBody);
  } catch (error) {
    console.error('[items-api]', error);
    return res.status(502).json({
      error: 'Could¶»§q«^