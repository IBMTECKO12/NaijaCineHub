import React, { useState, useContext, useEffect, useCallback } from 'react';
import { AuthContext } from '../AuthContext';
import SearchBar from '../components/SearchBar';
import MovieCard from '../components/MovieCard';
import API from '../api';

const Home = () => {
  const { user } = useContext(AuthContext);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPopular = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await API.get('/api/movies/popular');
      setMovies(res.data.results || []);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || 'Failed to load movies');
    } finally {
      setLoading(false);
    }
  }, []);

  // fetch initial popular movies
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!mounted) return;
      await fetchPopular();
    })();
    return () => {
      mounted = false;
    };
  }, [fetchPopular]);

  const handleSearch = useCallback(
    (results) => {
      // If search produced results, show them.
      // If results is empty (search cleared or no matches), restore popular list.
      if (Array.isArray(results) && results.length > 0) {
        setMovies(results);
      } else {
        fetchPopular();
      }
    },
    [fetchPopular]
  );

  // Accepts (movieId, isFavorited) from MovieCard
  const addFavorite = useCallback(
    async (movieId, isFavorited) => {
      if (!user) {
        alert('Login required');
        return;
      }

      // optimistic update
      setMovies((prev) =>
        prev.map((m) => (m.id === movieId ? { ...m, is_favorite: !!isFavorited } : m))
      );

      try {
        // endpoint expects favorite state; adjust if your API differs
        await API.post(`/api/movies/${movieId}/favorite`, { favorite: !!isFavorited });
      } catch (err) {
        // rollback on failure
        console.error('Failed to update favorite', err);
        setMovies((prev) =>
          prev.map((m) => (m.id === movieId ? { ...m, is_favorite: !isFavorited } : m))
        );
        alert('Failed to update favorite. Please try again.');
      }
    },
    [user]
  );

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src="./NaijaCineHub.png" alt="NaijaCineHub Logo" className="h-12 w-12 rounded" style={{ background: 'var(--text)' }} />
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text)' }}>NaijaCineHub</h1>
        </div>

        <div className="w-full md:w-1/2">
          <SearchBar onSearch={handleSearch} autoSearch={true} debounce={400} />
        </div>
      </header>

      {loading && (
        <div className="text-center py-10" style={{ color: 'rgba(255,255,252,0.9)' }}>Loading movies…</div>
      )}

      {error && (
        <div className="text-center py-4" style={{ color: '#FFB3B3' }}>{error}</div>
      )}

      {!loading && !error && movies.length === 0 && (
        <div className="text-center py-10" style={{ color: 'rgba(255,255,252,0.9)' }}>No movies to show.</div>
      )}

      <main className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} onFavorite={addFavorite} />
        ))}
      </main>
    </div>
  );
};

export default Home;