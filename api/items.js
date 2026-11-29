import { gunzipSync, gzipSync } from 'node:zlib';
import { decode } from '@msgpack/msgpack';

const SOURCE='https://ff-item.netlify.app/data.msgpack.gz';

export default async function handler(req,res){
  if(req.method!=='GET'&&req.method!=='HEAD'){
    res.setHeader('Allow','GET, HEAD');
    return res.status(405).json({error:'Method not allowed'});
  }
  try{
    const upstream=await fetch(SOURCE,{headers:{'User-Agent':'FFItemCodes/1.0'},cache:'no-store'});
    if(!upstream.ok)throw new Error('Source returned HTTP '+upstream.status);
    const packed=Buffer.from(await upstream.arrayBuffer());
    const records=decode(gunzipSync(packed));
    const body=gzipSync(Buffer.from(JSON.stringify(records)));
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.setHeader('Content-Encoding','gzip');
    res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=300');
    res.setHeader('Vary','Accept-Encoding');
    res.setHeader('X-Items-Count',String(records.length));
    if(req.method==='HEAD')return res.status(200).end();
    return res.status(200).send(body);
  }catch(error){
    console.error('[items-api]',error);
    return res.status(502).json({error:'Unable to refresh the source catalogue.',message:error.message});
  }
}