import React from 'react';
import { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../AuthContext';
import API from '../api';
import Watchlist from '../components/Watchlist';
import PropTypes from 'prop-types';

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [watchlists, setWatchlists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Replace inline effect fetch with useCallback so we can call it to refresh
  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await API.get('/api/users/profile');
      setProfile(res.data);
      setWatchlists(res.data.watchlists || []);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, []);

  // call fetchProfile on mount / when user changes
  useEffect(() => {
    if (user) fetchProfile();
    else {
      setProfile(null);
      setWatchlists([]);
      setLoading(false);
    }
  }, [user, fetchProfile]);

  const handleCreateList = async (name) => {
    try {
      const res = await API.post('/api/users/watchlists', { name });
      const newList = res.data;
      setWatchlists((prev) => [newList, ...prev]);
    } catch (err) {
      console.error('Create watchlist failed', err);
      alert(err?.response?.data?.message || 'Failed to create watchlist');
    }
  };

  const handleRemoveList = async (listId) => {
    try {
      await API.delete(`/api/users/watchlists/${listId}`);
      setWatchlists((prev) => prev.filter((l) => l.id !== listId));
    } catch (err) {
      console.error('Remove watchlist failed', err);
      alert(err?.response?.data?.message || 'Failed to remove watchlist');
    }
  };

  const handleAddMovie = async (listId, movieOrId) => {
    // movieOrId may be an object (from Watchlist fallback) or an id string/number
    let movieId = typeof movieOrId === 'object' ? movieOrId.id : movieOrId;
    try {
      const res = await API.post(`/api/users/watchlists/${listId}/movies`, { movieId });
      // server should return the added movie object or the updated list
      const addedMovie = res.data.movie || res.data;
      setWatchlists((prev) =>
        prev.map((l) => (l.id === listId ? { ...l, movies: [addedMovie, ...(l.movies || [])] } : l))
      );
    } catch (err) {
      console.error('Add movie failed', err);
      alert(err?.response?.data?.message || 'Failed to add movie to list');
    }
  };

  const handleRemoveMovie = async (listId, movieId) => {
    try {
      await API.delete(`/api/users/watchlists/${listId}/movies/${movieId}`);
      setWatchlists((prev) =>
        prev.map((l) => (l.id === listId ? { ...l, movies: (l.movies || []).filter((m) => m.id !== movieId) } : l))
      );
    } catch (err) {
      console.error('Remove movie failed', err);
      alert(err?.response?.data?.message || 'Failed to remove movie from list');
    }
  };

  const toggleFavorite = async (movieId, nextState) => {
    try {
      await API.post(`/api/movies/${movieId}/favorite`, { favorite: nextState });
      // update local profile favorites if available
      setProfile((p) => {
        if (!p) return p;
        const favs = p.favorites || [];
        const has = favs.find((f) => (typeof f === 'object' ? f.id === movieId : f === movieId));
        let nextFavs;
        if (nextState && !has) nextFavs = [...favs, movieId];
        else if (!nextState) nextFavs = favs.filter((f) => (typeof f === 'object' ? f.id !== movieId : f !== movieId));
        else nextFavs = favs;
        return { ...p, favorites: nextFavs };
      });
    } catch (err) {
      console.error('Toggle favorite failed', err);
      alert(err?.response?.data?.message || 'Failed to update favorite');
    }
  };

  // Add logout confirmation and refresh helper used by the UI
  const handleLogout = () => {
    const ok = window.confirm('Logout now?');
    if (ok) logout();
  };

  const handleRefresh = () => {
    fetchProfile();
  };

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-6 bg-gray-200 rounded w-1/4" />
          <div className="h-48 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-4xl mx-auto text-center">
        <div className="text-red-600 mb-3">{error}</div>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={fetchProfile}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            className="px-4 py-2 bg-gray-100 text-gray-800 rounded hover:bg-gray-200"
          >
            Refresh
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-6 max-w-4xl mx-auto text-center text-gray-600">
        You must be logged in to view your profile.
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto card">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--text)' }}>{profile.name || 'Your profile'}</h1>
          <p className="text-sm" style={{ color: 'rgba(255,255,252,0.9)' }}>Email: {profile.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleRefresh}
            className="btn-secondary"
            aria-label="Refresh profile"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-primary"
          >
            Logout
          </button>
        </div>
      </div>

      <section className="mb-6">
        <h2 className="text-lg font-medium mb-2">Favorites</h2>
        {Array.isArray(profile.favorites) && profile.favorites.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {profile.favorites.map((f) => {
              const id = typeof f === 'object' ? f.id : f;
              const title = typeof f === 'object' ? f.title : undefined;
              return (
                <div key={id} className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded">
                  <div className="text-sm font-medium">{title || `#${id}`}</div>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(id, false)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-sm text-gray-500">No favorites yet.</div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-medium mb-4">Watchlists</h2>
        <Watchlist
          watchlists={watchlists}
          onCreateList={handleCreateList}
          onRemoveList={handleRemoveList}
          onAddMovie={handleAddMovie}
          onRemoveMovie={handleRemoveMovie}
        />
      </section>
    </div>
  );
};

Profile.propTypes = {
  // no props expected; this is a route page using AuthContext
};

export default Profile;