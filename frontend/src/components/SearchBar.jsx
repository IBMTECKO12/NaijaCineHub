import React, { useState, useEffect, useRef, useCallback } from 'react';
import API from '../api';
import PropTypes from 'prop-types';

const SearchBar = ({ onSearch, placeholder = 'Search movies...', autoSearch = false, debounce = 500 }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const debounceRef = useRef(null);
  const requestCounterRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const performSearch = useCallback(
    async (q) => {
      const trimmed = (q || '').trim();
      if (!trimmed) {
        // return empty results when no query
        onSearch([]);
        return;
      }

      setLoading(true);
      setError(null);
      const id = ++requestCounterRef.current;
      try {
        const res = await API.get('/api/movies/search', { params: { query: trimmed } });
        // ignore stale responses
        if (!mountedRef.current || id !== requestCounterRef.current) return;
        onSearch(res.data.results || []);
      } catch (err) {
        if (!mountedRef.current || id !== requestCounterRef.current) return;
        console.error(err);
        setError(err?.response?.data?.message || 'Search failed');
      } finally {
        if (mountedRef.current && id === requestCounterRef.current) setLoading(false);
      }
    },
    [onSearch]
  );

  const handleSearch = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    await performSearch(query);
  };

  // autoSearch with debounce while typing
  useEffect(() => {
    if (!autoSearch) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      performSearch(query);
      debounceRef.current = null;
    }, debounce);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, autoSearch, debounce, performSearch]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch(e);
    }
  };

  const handleClear = () => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    requestCounterRef.current++; // invalidate pending requests
    setQuery('');
    setError(null);
    setLoading(false);
    onSearch([]); // clear results
  };

  return (
    <form onSubmit={handleSearch} className="flex items-center gap-2" role="search" aria-label="Movie search">
      <div className="relative flex-1">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full md:w-80 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300"
          aria-label="Search movies"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700"
          >
            {/* simple X icon */}
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <button
        type="submit"
        disabled={loading || !query.trim()}
        className={`px-4 py-2 rounded-md text-white ${loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`}
      >
        {loading ? 'Searching…' : 'Search'}
      </button>

      <div className="ml-2">
        <div aria-live="polite" className="text-sm text-red-600">
          {error}
        </div>
      </div>
    </form>
  );
};

SearchBar.propTypes = {
  onSearch: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  autoSearch: PropTypes.bool,
  debounce: PropTypes.number,
};

export default SearchBar;