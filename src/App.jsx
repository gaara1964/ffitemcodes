import { useEffect, useMemo, useState } from 'react';
import { Search, RefreshCw, Copy, X, ExternalLink, Database, ChevronLeft, ChevronRight, Check, SlidersHorizontal } from 'lucide-react';

const ICON_CDN='https://cdn.jsdelivr.net/gh/ShahGCreator/icon@main/PNG/';
const RARITIES=[
  ['WHITE','Common','#c9bfe0'],['GREEN','Uncommon','#38c991'],['BLUE','Rare','#4b91ff'],
  ['PURPLE','Epic','#a879ff'],['PURPLE_PLUS','Epic++','#bb80ed'],['ORANGE','Mythic','#ff8a42'],
  ['ORANGE_PLUS','Mythic++','#ff6948'],['RED','Artifact','#f05272']
];
const TYPES=['Bundles','Top','Bottom','Shoe','Head','Mask','Facepaint','Weapon Skins','Gloo Walls','Fist Skins','Grenade Skin','Final Shot','Finishing Move','Posture','Weapon Crates','Emote','Super Emote','Arrival Animation','Look Changer','Vehicle Skins','Loot Box','Bag Skins','Parachute','Skyboard','Skywings','Hyper Book','Banners','Avatars','Profile Pin','Battle Card','Skill Skins','Music','Voice Packs','Photo Frame','Avatar Frame','Photo Pose','Sticker','Titles','Pyro Pet','Characters','Pets','Pet Skill','Pet Skin','Pet Emote','Bundle Create','Exchange Tokens','Loot Crates','Choice Crates','Vouchers'];
const PAGE_SIZE=72;
const readFilters=()=>{const p=new URLSearchParams(location.search);return {tag:(p.get('o')||'').toUpperCase(),type:p.get('t')||'',rare:(p.get('r')||'').toUpperCase(),q:p.get('q')||'',sort:p.get('sort')||'source'};};
const rarity=(value)=>RARITIES.find(x=>x[0]===value)||['NONE','Unclassified','#7c8491'];
const fmt=(n)=>new Intl.NumberFormat('en-US').format(n);

export default function App(){
  const [items,setItems]=useState([]);
  const [filters,setFilters]=useState(readFilters);
  const [page,setPage]=useState(1);
  const [selected,setSelected]=useState(null);
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState('');
  const [synced,setSynced]=useState(null);
  const [toast,setToast]=useState('');

  async function load(){
    setBusy(true);setError('');
    try{
      const r=await fetch('/api/items?sync='+Date.now(),{cache:'no-store'});
      if(!r.ok)throw new Error('Catalogue request failed ('+r.status+')');
      const data=await r.json();
      if(!Array.isArray(data)||!data.length)throw new Error('The source returned no item records.');
      setItems(data);setSynced(new Date());setError('');
    }catch(e){setError(e.message||'Could not load the live catalogue.');}
    finally{setBusy(false);}
  }
  useEffect(()=>{load();const t=setInterval(()=>{if(document.visibilityState==='visible')load();},300000);return()=>clearInterval(t);},[]);
  useEffect(()=>{const id=new URLSearchParams(location.search).get('item');if(id&&items.length)setSelected(items.find(x=>String(x.itemID)===id)||null);},[items]);
  useEffect(()=>{
    const p=new URLSearchParams();
    if(filters.tag)p.set('o',filters.tag.toLowerCase());
    if(filters.type)p.set('t',filters.type.toLowerCase());
    if(filters.rare)p.set('r',filters.rare);
    if(filters.q)p.set('q',filters.q);
    if(filters.sort!=='source')p.set('sort',filters.sort);
    if(selected)p.set('item',String(selected.itemID));
    history.replaceState({},'',location.pathname+(p.size?'?'+p.toString():''));
  },[filters,selected]);

  const tags=useMemo(()=>[...new Set(items.map(x=>x.tag).filter(Boolean))].sort((a,b)=>(Number(b.replace(/\D/g,''))||0)-(Number(a.replace(/\D/g,''))||0)),[items]);
  const types=useMemo(()=>[...new Set(items.map(x=>x.type).filter(Boolean))].sort((a,b)=>a.localeCompare(b)),[items]);
  const filtered=useMemo(()=>{
    let a=items.filter(x=>{
      if(filters.tag&&String(x.tag||'').toUpperCase()!==filters.tag)return false;
      if(filters.type&&String(x.type||'').toLowerCase()!==filters.type.toLowerCase())return false;
      if(filters.rare&&String(x.Rare||'NONE').toUpperCase()!==filters.rare)return false;
      const q=filters.q.trim().toLowerCase();
      return !q||[x.name,x.itemID,x.icon,x.description,x.tag,x.type,x.Rare].join(' ').toLowerCase().includes(q);
    });
    if(filters.sort==='name')a.sort((x,y)=>(x.name||'').localeCompare(y.name||''));
    if(filters.sort==='id')a.sort((x,y)=>Number(x.itemID)-Number(y.itemID));
    return a;
  },[items,filters]);
  const pages=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));
  const current=Math.min(page,pages);
  const visible=filtered.slice((current-1)*PAGE_SIZE,current*PAGE_SIZE);

  function change(key,value){setFilters(f=>({...f,[key]:value}));setPage(1);}
  function reset(){setFilters({tag:'',type:'',rare:'',q:'',sort:'source'});setPage(1);}
  async function copy(value,label){
    try{await navigator.clipboard.writeText(String(value));}
    catch{const el=document.createElement('textarea');el.value=String(value);document.body.appendChild(el);el.select();document.execCommand('copy');el.remove();}
    setToast(label||'Copied to clipboard');setTimeout(()=>setToast(''),1800);
  }
  function share(item){const u=new URL(location.href);u.searchParams.set('item',String(item.itemID));copy(u.toString(),'Item link copied');}
  const active=[filters.tag,filters.type,filters.rare,filters.q].filter(Boolean).length;

  return <div className="app">
    <header className="topbar">
      <a href="/" className="brand" onClick={e=>{e.preventDefault();reset();setSelected(null);}}>
        <span className="logo">FF<span>◆</span></span><span><b>FF ITEM CODES</b><small>THE ITEM ARCHIVE</small></span>
      </a>
      <div className="top-actions"><span className="live"><i/> LIVE CATALOGUE</span><a href="https://ff-item.netlify.app/" target="_blank" rel="noreferrer">SOURCE <ExternalLink size={12}/></a></div>
    </header>
    <main>
      <section className="hero">
        <div><div className="kicker">✦ FREE FIRE COSMETIC DATABASE</div><h1>Find your next<br/><em>loadout.</em></h1><p>Explore item codes, inspect cosmetics, and copy IDs in seconds.</p></div>
        <div className="stats"><Database size={20}/><div><strong>{busy?'—':fmt(items.length)}</strong><small>ITEM RECORDS</small></div><span/><div><strong>{tags.length||'—'}</strong><small>OB UPDATES</small></div></div>
      </section>
      <section className="controls">
        <div className="searchrow">
          <div className="search"><Search size={18}/><input value={filters.q} onChange={e=>change('q',e.target.value)} placeholder="Search item name, icon name or item ID…"/>{filters.q&&<button onClick={()=>change('q','')} aria-label="Clear search"><X size={16}/></button>}</div>
          <button className="sync" onClick={load} disabled={busy}><RefreshCw size={15} className={busy?'spin':''}/>{busy?'Syncing':'Sync'}</button>
        </div>
        <div className="filters">
          <label><small>OB UPDATE</small><select value={filters.tag} onChange={e=>change('tag',e.target.value)}><option value="">All updates</option>{tags.map(t=><option key={t} value={t}>{t}</option>)}</select></label>
          <label><small>ITEM TYPE</small><select value={types.find(t=>t.toLowerCase()===filters.type.toLowerCase())||filters.type} onChange={e=>change('type',e.target.value)}><option value="">All types</option>{TYPES.filter(t=>types.includes(t)).map(t=><option key={t} value={t}>{t}</option>)}{types.filter(t=>!TYPES.includes(t)).map(t=><option key={t} value={t}>{t}</option>)}</select></label>
          <label><small>RARITY</small><select value={filters.rare} onChange={e=>change('rare',e.target.value)}><option value="">All rarities</option>{RARITIES.filter(r=>items.some(x=>x.Rare===r[0])).map(r=><option key={r[0]} value={r[0]}>{r[1]}</option>)}</select></label>
          <label><small>SORT BY</small><select value={filters.sort} onChange={e=>change('sort',e.target.value)}><option value="source">Source order</option><option value="name">Name · A to Z</option><option value="id">Item ID · low to high</option></select></label>
        </div>
        <div className="filterfoot"><span><SlidersHorizontal size={13}/> {active?active+' FILTERS ACTIVE':'ALL ITEMS'}</span>{active>0&&<button onClick={reset}>Reset filters</button>}</div>
      </section>
      <section className="catalogue">
        <div className="heading"><div><small>BROWSE THE ARCHIVE</small><h2>Item collection <span>{busy?'…':fmt(filtered.length)}</span></h2></div><div className="range">{busy?'Loading records…':visible.length+' OF '+fmt(filtered.length)}</div><button className="copyall" disabled={!visible.length} onClick={()=>copy(visible.map(x=>x.itemID).join('\n'),'Copied '+visible.length+' item IDs')}><Copy size={14}/> Copy visible IDs</button></div>
        {error&&!items.length?<div className="empty"><h3>Catalogue could not be loaded</h3><p>{error}</p><button className="sync" onClick={load}>Try again</button></div>:busy&&!items.length?<div className="empty">Loading the live item archive…</div>:filtered.length===0?<div className="empty"><div className="emptyglass">⌕</div><h3>No matching items</h3><p>Nothing matches your search or filters.</p><button className="copyall" onClick={reset}>Clear filters</button></div>:<>
          <div className="grid">{visible.map(item=>{const r=rarity(String(item.Rare||'NONE').toUpperCase());return <article className="card" key={item.itemID}>
            <button className="art" onClick={()=>setSelected(item)} aria-label={'View '+(item.name||item.itemID)}>
              <img src={ICON_CDN+encodeURIComponent(item.itemID)+'.png'} alt={item.name||'Free Fire item'} loading="lazy" onError={e=>{if(!e.currentTarget.dataset.fallback){e.currentTarget.dataset.fallback='1';e.currentTarget.src='https://raw.githubusercontent.com/ShahGCreator/icon/main/PNG/'+encodeURIComponent(item.itemID)+'.png';}else e.currentTarget.style.display='none';}}/>
              <span className="type">{item.type||'Item'}</span>
            </button>
            <div className="cardbody"><b title={item.name}>{item.name||'Name not listed'}</b><div className="meta"><i style={{background:r[2]}}/>{r[1]}{item.tag&&<span>{item.tag}</span>}</div><div className="idline"><small>ID</small><strong>{item.itemID}</strong><button onClick={()=>copy(item.itemID,'Item ID copied')} aria-label="Copy item ID"><Copy size={14}/></button></div></div>
          </article>;})}</div>
          {pages>1&&<nav className="pagination"><button disabled={current===1} onClick={()=>setPage(p=>Math.max(1,p-1))}><ChevronLeft size={17}/></button><span>PAGE <b>{current}</b> OF <b>{pages}</b></span><button disabled={current===pages} onClick={()=>setPage(p=>Math.min(pages,p+1))}><ChevronRight size={17}/></button></nav>}
        </>}
      </section>
      <aside className="source-note"><b>Always linked to the source</b><span>Item records refresh every five minutes while this page is open. Last sync: {synced?synced.toLocaleTimeString():'waiting'}.</span></aside>
    </main>
    <footer><b>FF ITEM CODES</b><span>Fan-made item explorer. Not affiliated with Garena or Free Fire.</span><a href="https://github.com/ShahGCreator/icon" target="_blank" rel="noreferrer">Source icon repository <ExternalLink size={12}/></a></footer>
    {selected&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null);}}><section className="modal">
      <button className="close" onClick={()=>setSelected(null)} aria-label="Close"><X size={18}/></button>
      <div className="modalart"><img src={ICON_CDN+encodeURIComponent(selected.itemID)+'.png'} alt={selected.name||'Item'}/></div>
      <div className="modinfo"><small>ITEM RECORD / {selected.tag||'UNTAGGED'}</small><h2>{selected.name||'Name not listed'}</h2><p>{selected.description||'No description provided in the source catalogue.'}</p>
        <div className="detail"><span>ITEM ID</span><b>{selected.itemID}</b><button onClick={()=>copy(selected.itemID)}> <Copy size={14}/></button></div>
        <div className="detail"><span>ICON ID</span><b>{selected.icon||'—'}</b><button onClick={()=>copy(selected.icon||'')}> <Copy size={14}/></button></div>
        <div className="detail"><span>ITEM TYPE</span><b>{selected.type||'—'}</b></div><div className="detail"><span>RARITY</span><b>{rarity(selected.Rare)[1]}</b></div>
        <div className="modalactions"><button className="sync" onClick={()=>copy(selected.itemID,'Item ID copied')}><Copy size={14}/> Copy item ID</button><button className="copyall" onClick={()=>share(selected)}>Share item</button><a className="copyall" href={'https://ff-item.netlify.app/?item='+selected.itemID} target="_blank" rel="noreferrer">Source <ExternalLink size={12}/></a></div>
      </div>
    </section></div>}
    {toast&&<div className="toast"><Check size={15}/>{toast}</div>}
  </div>;
}