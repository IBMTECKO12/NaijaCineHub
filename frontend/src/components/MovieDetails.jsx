import React from 'react';
import { useState, useEffect } from 'react';
import API from '../api';

const MovieDetails = ({ movieId }) => {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorited, setFavorited] = useState(false);

  // review form state
  const [review, setReview] = useState('');
  const [rating, setRating] = useState(8);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await API.get(`/api/movies/${movieId}`);
        if (!mounted) return;
        setMovie(res.data);
        setFavorited(!!res.data.is_favorite);
      } catch (err) {
        if (!mounted) return;
        setError(err?.response?.data?.message || err.message || 'Failed to load movie');
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    };
    fetchDetails();
    return () => {
      mounted = false;
    };
  }, [movieId]);

  const posterUrl = movie?.poster_path
    ? `https://image.tmdb.org/t/p/w342${movie.poster_path}`
    : 'https://via.placeholder.com/342x513?text=No+Image';

  const toggleFavorite = async () => {
    const next = !favorited;
    setFavorited(next); // optimistic
    try {
      await API.post(`/api/movies/${movieId}/favorite`, { favorite: next });
    } catch (err) {
      // rollback on failure
      setFavorited(!next);
      console.error('Favorite toggle failed', err);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!review.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await API.post(`/api/movies/${movieId}/reviews`, { rating, review });
      setReview('');
      setRating(8);
      // Optionally re-fetch movie details or reviews here
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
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
      <div className="p-6 max-w-4xl mx-auto text-center text-red-600">
        {error}
      </div>
    );
  }

  if (!movie) return null;

  return (
    <div className="p-6 max-w-6xl mx-auto card">
      <div className="md:flex md:gap-6">
        <img
          src={posterUrl}
          alt={movie.title}
          className="w-full md:w-1/3 h-80 object-cover rounded"
        />

        <div className="mt-4 md:mt-0 flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-semibold" style={{ color: 'var(--text)' }}>{movie.title}</h2>
              {movie.release_date && (
                <p className="text-sm mt-1" style={{ color: 'rgba(255,255,252,0.9)' }}>
                  {new Date(movie.release_date).toLocaleDateString()}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="text-sm text-right">
                <div className="font-medium" style={{ color: 'var(--bg)' }}>{movie.vote_average ?? '—'}/10</div>
                <div className="text-xs" style={{ color: 'rgba(255,255,252,0.8)' }}>Rating</div>
              </div>

              <button
                type="button"
                onClick={toggleFavorite}
                aria-pressed={favorited}
                aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
                className="p-2 rounded-full transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20"
                  className={`heart ${favorited ? 'favorited' : ''}`}>
                  <path d="M20.8 7.6c0 5.6-8.8 11-8.8 11S3.2 13.2 3.2 7.6A4.4 4.4 0 017.6 3.2c1.6 0 3.2.9 4.2 2.3 1-1.4 2.6-2.3 4.2-2.3a4.4 4.4 0 014.6 4.4z" />
                </svg>
              </button>
            </div>
          </div>

          <p className="mt-4" style={{ color: 'rgba(255,255,252,0.95)' }}>{movie.overview}</p>

          {/* Reviews / form */}
          <div className="mt-6 border-t pt-4">
            <h3 className="text-lg font-medium" style={{ color: 'var(--text)' }}>Leave a review</h3>
            <form onSubmit={handleSubmitReview} className="mt-3 space-y-3">
              <div className="flex items-center gap-3">
                <label className="text-sm" style={{ color: 'rgba(255,255,252,0.9)' }}>Rating:</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="input-theme"
                >
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>

              <div>
                <textarea
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  rows={4}
                  placeholder="Write your thoughts..."
                  className="w-full input-theme"
                />
              </div>

              <div className="flex items-center justify-between">
                <div></div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary"
                >
                  {submitting ? 'Submitting…' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;