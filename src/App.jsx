import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Search, X, SlidersHorizontal, ChevronDown, RefreshCw, Copy, Check,
  ChevronLeft, ChevronRight, Database, ShieldCheck, ExternalLink,
  Sparkles, FolderOpen, Clock3, Layers3, ArrowUpDown,
} from 'lucide-react';
import ItemCard from './components/ItemCard.jsx';
import ItemModal from './components/ItemModal.jsx';
import {
  RARITIES, TYPE_GROUPS, RARITY_BY_VALUE, normalizeItem, readFiltersFromUrl,
  writeFiltersToUrl, sortItems, formatNumber,
} from './lib/catalogue.js';

const PAGE_SIZE = 72;
const REFRESH_INTERVAL = 5 * 60 * 1000;

function SelectField({ label, icon: Icon, value, onChange, children, className = '' }) {
  return (
    <label className={`filter-field ${className}`}>
      <span className="filter-label">{label}</span>
      <span className="select-wrap">
        {Icon && <Icon size={15} className="select-leading-icon" />}
        <select value={value} onChange={(event) => onChange(event.target.value)} aria-label={label}>
          {children}
        </select>
        <ChevronDown size={15} className="select-chevron" />
      </span>
    </label>
  );
}

function EmptyState({ searching, onReset }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Search size={25} /></div>
      <h3>{searching ? 'No matching items' : 'No items in this selection'}</h3>
      <p>Try another OB update, item type, rarity, or search term.</p>
      <button className="but¶»§q«^