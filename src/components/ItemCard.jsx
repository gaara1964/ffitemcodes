import { useState } from 'react';
import { Copy, ArrowUpRight } from 'lucide-react';
import { imageUrl, rarityLabel } from '../lib/catalogue';

export default function ItemCard({ item, onSelect, onCopy, copied }) {
  const [imageSource, setImageSource] = useState(() => imageUrl(item.itemId));
  const [imageFailed, setImageFailed] = useState(false);
  const rarity = rarityLabel(item.rare);

  function handleImageError() {
    if (imageSource.startsWith('https://cdn.jsdelivr.net/')) {
      setImageSource(imageUrl(item.itemId, true));
    } else {
      setImageFailed(true);
    }
  }

  return (
    <article className="item-card" style={{ '--rarity-color': rarity.color }}>
      <button className="item-card-main" onClick={() => onSelect(item)} aria-label={`View ${item.name}, item ID ${item.itemId}`}>
        <div className="item-artwork">
          <span className="artwork-glow" />
          {imageFailed ? (
            <div className="image-missing"><span>IMAGE</span><small>NOT AVAILABLE</small></div>
          ) : (
            <img src={imageSource} alt={item.name} loading="lazy" decoding="async" onError={handleImageError} />
          )}
          <span className="item-type">{item.type}</span>
          <span className="item-open-icon"><ArrowUpRight size={15} /></span>
        </div>
        <div className="item-card-info">
          <div className="item-name" title={item.name}>{item.name}</div>
          <div className="item-meta-line">
            <span className="rarity¶»§q«^