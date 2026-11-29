import { useEffect, useState } from 'react';
import { X, Copy, Share2, ExternalLink, Check, Package, Tag, Hash, Gem } from 'lucide-react';
import { imageUrl, rarityLabel } from '../lib/catalogue';

function DetailRow({ icon: Icon, label, value, copyable = false, onCopy }) {
  return (
    <div className="detail-row">
      <div className="detail-row-label"><Icon size={15} /><span>{label}</span></div>
      <div className="detail-row-value"><span title={value}>{value || 'â€”'}</span>{copyable && <button className="inline-copy" onClick={() => onCopy(value)} aria-label={`Copy ${label}`}><Copy size={14} /></button>}</div>
    </div>
  );
}

export default function ItemModal({ item, onClose, onCopy, onShare }) {
  const [imageSource, setImageSource] = useState(() => imageUrl(item.itemId));
  const [imageFailed, setImageFailed] = useState(false);
  const rarity = rarityLabel(item.rare);

  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  function handleImageError() {
    if (imageSource.startsWith('https://cdn.jsdelivr.net/')) setImageSource(imageUrl(item.itemId, true));
    else setImageFailed(true);
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { ¶»§q«^