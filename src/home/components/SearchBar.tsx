import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Building2, Search, Tag, X } from 'lucide-react';
import { rememberSearch, searchSuggestions } from '../discover/search';
import { messages as m } from '../i18n/en-IN';

type SearchSuggestion =
  | { kind: 'business'; id: string; label: string; detail: string }
  | { kind: 'category'; id: string; label: string; detail: string };

export function SearchBar({
  onOpen,
  initialQuery = '',
  compact = false
}: {
  onOpen: (path: string) => void;
  initialQuery?: string;
  compact?: boolean;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [scope, setScope] = useState('All');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const matches = searchSuggestions(query);
  const results: SearchSuggestion[] = [
    ...(scope !== 'Categories' ? matches.businesses.map(business => ({
      kind: 'business' as const,
      id: business.id,
      label: business.name,
      detail: `${business.category} · ${business.location}`
    })) : []),
    ...(scope !== 'Businesses' ? matches.categories.map(category => ({
      kind: 'category' as const,
      id: category.id,
      label: category.name,
      detail: category.parentId ? 'Business subcategory' : 'Business category'
    })) : [])
  ].slice(0, 6);

  function choose(path: string) {
    setOpen(false);
    const searchQuery = new URL(path, window.location.origin).searchParams.get('q');
    if (searchQuery) rememberSearch(searchQuery);
    onOpen(path);
  }

  function submit() {
    if (active >= 0 && results[active]) {
      const selected = results[active];
      choose(selected.kind === 'business'
        ? `/search?q=${encodeURIComponent(selected.label)}&tab=businesses`
        : `/search?q=${encodeURIComponent(selected.label)}&tab=categories`);
      return;
    }

    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (scope !== 'All') params.set('tab', scope.toLowerCase());
    choose(`/search${params.size ? `?${params}` : ''}`);
  }

  return (
    <div
      className={`v-search-wrap${compact ? ' v-search-wrap-compact' : ''}`}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <form className="v-search" role="search" onSubmit={event => {
        event.preventDefault();
        submit();
      }}>
        <label className="v-sr" htmlFor={compact ? 'v-results-search-scope' : 'search-scope'}>Search type</label>
        <select
          id={compact ? 'v-results-search-scope' : 'search-scope'}
          value={scope}
          onChange={event => {
            setScope(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
        >
          <option value="All">All results</option>
          <option value="Businesses">Businesses</option>
          <option value="Categories">Categories</option>
        </select>
        <Search size={20} aria-hidden="true" />
        <label className="v-sr" htmlFor={compact ? 'v-results-search-input' : 'v-search-input'}>{m.search.label}</label>
        <input
          id={compact ? 'v-results-search-input' : 'v-search-input'}
          ref={input}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? `v-suggestions-${compact ? 'results' : 'home'}` : undefined}
          aria-activedescendant={open && active >= 0 ? `v-option-${compact ? 'results' : 'home'}-${active}` : undefined}
          autoComplete="off"
          placeholder={m.search.placeholder}
          value={query}
          maxLength={200}
          onFocus={() => setOpen(true)}
          onChange={event => {
            setQuery(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onKeyDown={event => {
            if (event.key === 'Escape') {
              event.stopPropagation();
              setOpen(false);
              setActive(-1);
            } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) && open) {
              event.preventDefault();
              setActive(index => !results.length
                ? -1
                : event.key === 'Home'
                  ? 0
                  : event.key === 'End'
                    ? results.length - 1
                    : (index + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
            }
          }}
        />
        {query && (
          <button
            type="button"
            className="v-icon-button"
            aria-label={m.search.clear}
            onClick={() => {
              setQuery('');
              setActive(-1);
              input.current?.focus();
            }}
          >
            <X size={17} />
          </button>
        )}
        <button type="submit" className="v-button" aria-label="Submit search">
          <span>{m.search.submit}</span>
          {compact ? <ArrowRight size={18} /> : <ArrowUpRight size={19} />}
        </button>
      </form>

      {open && (
        <div className="v-suggestion-panel">
          <div className="v-suggestion-caption">
            {m.search.suggestions}
            <small>Sample directory</small>
          </div>
          <div
            role="listbox"
            id={`v-suggestions-${compact ? 'results' : 'home'}`}
            aria-label="Search suggestions"
          >
            {(['business', 'category'] as const).map(kind => {
              const items = results.filter(result => result.kind === kind);
              const Icon = kind === 'business' ? Building2 : Tag;
              if (!items.length) return null;
              return (
                <div role="group" aria-label={kind === 'business' ? 'Businesses' : 'Categories'} key={kind}>
                  <div className="v-suggestion-group"><Icon size={14} />{kind === 'business' ? 'Businesses' : 'Categories'}</div>
                  {items.map(item => {
                    const index = results.indexOf(item);
                    const destination = item.kind === 'business'
                      ? `/search?q=${encodeURIComponent(item.label)}&tab=businesses`
                      : `/search?q=${encodeURIComponent(item.label)}&tab=categories`;
                    return (
                      <div
                        role="option"
                        tabIndex={-1}
                        id={`v-option-${compact ? 'results' : 'home'}-${index}`}
                        aria-selected={active === index}
                        key={`${item.kind}-${item.id}`}
                        onMouseDown={event => event.preventDefault()}
                        onClick={() => choose(destination)}
                      >
                        <span>{item.label}<small>{item.detail}</small></span>
                        <ArrowUpRight size={16} />
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
          {!results.length && <p role="status" className="v-search-empty">{m.search.empty}</p>}
          <div className="v-suggestion-foot">Use ↑ ↓ to explore · Enter to select · Esc to close</div>
        </div>
      )}

      {!compact && (
        <div className="v-popular-searches">
          <span>Try searching</span>
          {['Audio', 'Interior design', 'Bengaluru'].map(term => (
            <button
              key={term}
              type="button"
              onClick={() => {
                setQuery(term);
                setScope('All');
                setActive(-1);
                setOpen(true);
                input.current?.focus();
              }}
            >
              {term}<ArrowUpRight size={12} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
