import React, { useState } from 'react';
import PropTypes from 'prop-types';
import API from '../api';

const Watchlist = ({ watchlists, onCreateList, onRemoveList, onAddMovie, onRemoveMovie }) => {
  const [newListName, setNewListName] = useState('');
  const [addMovieInputs, setAddMovieInputs] = useState({}); // { [listId]: movieId }
  const [addLoading, setAddLoading] = useState({}); // { [listId]: boolean }
  const [addError, setAddError] = useState({}); // { [listId]: message }

  const handleCreate = (e) => {
    e.preventDefault();
    const name = (newListName || '').trim();
    if (!name) return;
    onCreateList(name);
    setNewListName('');
  };

  const handleAddMovie = async (listId) => {
    const raw = (addMovieInputs[listId] || '').trim();
    if (!raw) return;

    // reset previous error for this list
    setAddError((s) => ({ ...s, [listId]: null }));
    setAddLoading((s) => ({ ...s, [listId]: true }));

    // try to interpret as numeric id first
    const movieId = raw;
    try {
      // attempt to fetch full movie details (best UX)
      const res = await API.get(`/api/movies/${movieId}`);
      const movieData = res?.data;
      // pass movieData to parent; if parent expects id only it can use movieData.id
      await onAddMovie(listId, movieData);
      setAddMovieInputs((s) => ({ ...s, [listId]: '' }));
    } catch (err) {
      // if fetch failed, fallback to passing the raw id so parent can handle it
      console.warn('Fetching movie details failed, falling back to id:', err);
      try {
        await onAddMovie(listId, movieId);
        setAddMovieInputs((s) => ({ ...s, [listId]: '' }));
      } catch (innerErr) {
        setAddError((s) => ({ ...s, [listId]: innerErr?.message || 'Failed to add movie' }));
      }
    } finally {
      setAddLoading((s) => ({ ...s, [listId]: false }));
    }
  };

  // confirm delete helpers
  const handleRemoveList = (listId, name) => {
    const ok = window.confirm(`Delete watchlist "${name}"? This cannot be undone.`);
    if (ok) onRemoveList(listId);
  };

  const handleRemoveMovie = (listId, movieId, title) => {
    const ok = window.confirm(`Remove "${title}" from this list?`);
    if (ok) onRemoveMovie(listId, movieId);
  };

  const posterUrl = (poster_path) =>
    poster_path ? `https://image.tmdb.org/t/p/w200${poster_path}` : 'https://via.placeholder.com/120x180?text=No+Image';

  return (
    <div className="space-y-6">
      <div className="card p-4 flex items-center gap-4">
        <form onSubmit={handleCreate} className="flex gap-2 flex-1">
          <input
            type="text"
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            placeholder="New watchlist name"
            className="flex-1 input-theme"
            aria-label="New watchlist name"
            style={{ color: 'var(--text)' }}
          />
          <button
            type="submit"
            className="btn-secondary"
          >
            Create
          </button>
        </form>
      </div>

      {(!watchlists || watchlists.length === 0) ? (
        <div className="text-sm" style={{ color: 'rgba(255,255,252,0.9)' }}>You have no watchlists yet.</div>
      ) : (
        <div className="space-y-4">
          {watchlists.map((list) => (
            <div key={list.id} className="card p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-lg font-semibold" style={{ color: 'var(--text)' }}>{list.name}</h4>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRemoveList(list.id, list.name)}
                    className="px-2 py-1 rounded btn-ghost"
                    style={{ background: 'rgba(255,255,252,0.04)', color: 'var(--text)' }}
                    aria-label={`Delete list ${list.name}`}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mb-3 flex gap-2">
                <input
                  type="text"
                  value={addMovieInputs[list.id] || ''}
                  onChange={(e) => setAddMovieInputs((s) => ({ ...s, [list.id]: e.target.value }))}
                  placeholder="Add movie by id"
                  className="flex-1 input-theme"
                  aria-label={`Add movie to ${list.name}`}
                  style={{ color: 'var(--text)' }}
                />
                <button
                  type="button"
                  onClick={() => handleAddMovie(list.id)}
                  className="accent-blue"
                  disabled={!!addLoading[list.id]}
                >
                  {addLoading[list.id] ? 'Adding…' : 'Add'}
                </button>
              </div>

              {addError[list.id] && <div className="text-sm" style={{ color: '#FFB3B3' }}>{addError[list.id]}</div>}

              {(!list.movies || list.movies.length === 0) ? (
                <div className="text-sm" style={{ color: 'rgba(255,255,252,0.9)' }}>No movies in this list.</div>
              ) : (
                <ul className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {list.movies.map((m) => (
                    <li key={m.id} className="card overflow-hidden">
                      <div className="flex gap-2">
                        <img src={posterUrl(m.poster_path)} alt={m.title} className="w-24 h-36 object-cover" />
                        <div className="p-2 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="text-sm font-medium" style={{ color: 'var(--text)' }}>{m.title}</div>
                            {m.release_date && <div className="text-xs" style={{ color: 'rgba(255,255,252,0.8)' }}>{m.release_date}</div>}
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => handleRemoveMovie(list.id, m.id, m.title)}
                              className="px-2 py-1 rounded"
                              style={{ background: 'rgba(255,255,252,0.04)', color: 'var(--text)' }}
                            >
                              Remove
                            </button>
                            <a
                              href={`/movies/${m.id}`}
                              className="text-xs"
                              style={{ color: 'var(--primary)' }}
                            >
                              Details
                            </a>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

Watchlist.propTypes = {
  watchlists: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      name: PropTypes.string.isRequired,
      movies: PropTypes.arrayOf(
        PropTypes.shape({
          id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
          title: PropTypes.string,
          poster_path: PropTypes.string,
          release_date: PropTypes.string,
        })
      ),
    })
  ),
  onCreateList: PropTypes.func,
  onRemoveList: PropTypes.func,
  onAddMovie: PropTypes.func, // (listId, movieOrId) -> preferred movie object but id is accepted
  onRemoveMovie: PropTypes.func, // (listId, movieId)
};

Watchlist.defaultProps = {
  watchlists: [],
  onCreateList: () => {},
  onRemoveList: () => {},
  onAddMovie: () => {},
  onRemoveMovie: () => {},
};

export default Watchlist;