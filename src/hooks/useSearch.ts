import { useState, useEffect, useMemo } from 'react';
import type { ComponentMetadata } from '../types/component';

interface UseSearchResult {
  query: string;
  setQuery: (query: string) => void;
  debouncedQuery: string;
  results: ComponentMetadata[];
  isSearching: boolean;
}

interface SearchOptions {
  debounceMs?: number;
  minQueryLength?: number;
  searchFields?: Array<'name' | 'description' | 'tags' | 'author'>;
}

const DEFAULT_DEBOUNCE_MS = 300;
const DEFAULT_MIN_QUERY_LENGTH = 0;
const DEFAULT_SEARCH_FIELDS: Array<'name' | 'description' | 'tags' | 'author'> = [
  'name',
  'description',
  'tags',
];

export function useSearch(
  components: ComponentMetadata[],
  options: SearchOptions = {}
): UseSearchResult {
  const {
    debounceMs = DEFAULT_DEBOUNCE_MS,
    minQueryLength = DEFAULT_MIN_QUERY_LENGTH,
    searchFields = DEFAULT_SEARCH_FIELDS,
  } = options;

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (query.length < minQueryLength) {
      setDebouncedQuery('');
      setIsSearching(false);
      return;
    }

    setIsSearching(true);

    const timeoutId = setTimeout(() => {
      setDebouncedQuery(query);
      setIsSearching(false);
    }, debounceMs);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [query, debounceMs, minQueryLength]);

  const results = useMemo(() => {
    if (!debouncedQuery || debouncedQuery.length < minQueryLength) {
      return components;
    }

    const lowerQuery = debouncedQuery.toLowerCase();

    return components.filter((component) => {
      for (const field of searchFields) {
        if (field === 'name' && component.name.toLowerCase().includes(lowerQuery)) {
          return true;
        }
        if (field === 'description' && component.description.toLowerCase().includes(lowerQuery)) {
          return true;
        }
        if (field === 'author' && component.author.toLowerCase().includes(lowerQuery)) {
          return true;
        }
        if (
          field === 'tags' &&
          component.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
        ) {
          return true;
        }
      }
      return false;
    });
  }, [components, debouncedQuery, minQueryLength, searchFields]);

  return {
    query,
    setQuery,
    debouncedQuery,
    results,
    isSearching,
  };
}

export function useSearchWithHistory(
  components: ComponentMetadata[],
  options: SearchOptions = {}
): UseSearchResult & {
  history: string[];
  clearHistory: () => void;
  addToHistory: (query: string) => void;
} {
  const searchResult = useSearch(components, options);
  const [history, setHistory] = useState<string[]>([]);

  const addToHistory = (query: string) => {
    if (!query.trim()) return;

    setHistory((prev) => {
      const filtered = prev.filter((q) => q !== query);
      return [query, ...filtered].slice(0, 10);
    });
  };

  const clearHistory = () => {
    setHistory([]);
  };

  useEffect(() => {
    if (searchResult.debouncedQuery && !searchResult.isSearching) {
      addToHistory(searchResult.debouncedQuery);
    }
  }, [searchResult.debouncedQuery, searchResult.isSearching]);

  return {
    ...searchResult,
    history,
    clearHistory,
    addToHistory,
  };
}

export function highlightMatch(text: string, query: string): string {
  if (!query) return text;

  const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
