import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

const MovieCard = ({ movie, onFavorite }) => {
  const [favorited, setFavorited] = useState(!!movie.is_favorite);

  const handleFavoriteToggle = () => {
    const newState = !favorited;
    setFavorited(newState);
    if (typeof onFavorite === 'function') {
      onFavorite(movie.id, newState);
    }
  };

  const posterUrl = movie?.poster_path
    ? `https://image.tmdb.org/t/p/w200${movie.poster_path}`
    : 'https://via.placeholder.com/400x600?text=No+Image';

  return (
    <div className="card fade-in flex flex-col w-full max-w-xs">
      <Link to={`/movies/${movie.id}`} className="block">
        <img
          src={posterUrl}
          alt={movie?.title || 'Movie poster'}
          className="w-full h-64 object-cover"
        />
      </Link>

      <div className="p-4 flex-1">
        <Link to={`/movies/${movie.id}`} className="block">
          <h3 className="text-lg font-semibold truncate" style={{ color: 'var(--text)' }}>
            {movie?.title || 'Untitled'}
          </h3>
        </Link>
        {movie?.release_date && (
          <p className="text-sm mt-1" style={{ color: 'rgba(255,255,252,0.9)' }}>{movie.release_date}</p>
        )}
      </div>

      <div className="p-3 border-t flex items-center justify-end" style={{ borderColor: 'rgba(255,255,252,0.06)' }}>
        <button
          type="button"
          onClick={handleFavoriteToggle}
          aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={favorited}
          className="p-2 rounded-full focus:outline-none transition"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            className={`heart ${favorited ? 'favorited' : ''}`}
            strokeWidth="1.5"
          >
            <path d="M20.8 7.6c0 5.6-8.8 11-8.8 11S3.2 13.2 3.2 7.6A4.4 4.4 0 017.6 3.2c1.6 0 3.2.9 4.2 2.3 1-1.4 2.6-2.3 4.2-2.3a4.4 4.4 0 014.6 4.4z" />
          </svg>
        </button>
      </div>
    </div>
  );
};

MovieCard.propTypes = {
  movie: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string,
    poster_path: PropTypes.string,
    is_favorite: PropTypes.bool,
    release_date: PropTypes.string,
  }).isRequired,
  onFavorite: PropTypes.func,
};

MovieCard.defaultProps = {
  onFavorite: null,
};

export default MovieCard;