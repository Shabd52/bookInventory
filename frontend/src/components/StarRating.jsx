import { Star } from 'lucide-react';

/**
 * StarRating — reusable component that shows a 5-star row.
 *
 * Props
 * -----
 * value        {number}   current average / selected rating  (0-5, supports decimals for display)
 * count        {number}   number of ratings to show alongside
 * interactive  {boolean}  when true the user can click stars to pick a value
 * onRate       {Function} called with the chosen integer (1-5) when interactive
 * size         {number}   icon size in px (default 18)
 */
function StarRating({ value = 0, count = 0, interactive = false, onRate, size = 18 }) {
  const stars = [1, 2, 3, 4, 5];

  const handleClick = (star) => {
    if (interactive && onRate) onRate(star);
  };

  return (
    <div className="star-rating" aria-label={`Rating: ${value} out of 5`}>
      <div className={`star-row${interactive ? ' star-interactive' : ''}`}>
        {stars.map((star) => {
          // full, half, or empty
          const filled = value >= star;
          const half   = !filled && value >= star - 0.5;

          return (
            <span
              key={star}
              className={`star-icon ${filled ? 'star-filled' : half ? 'star-half' : 'star-empty'}`}
              onClick={() => handleClick(star)}
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : undefined}
              onKeyDown={(e) => { if (interactive && (e.key === 'Enter' || e.key === ' ')) handleClick(star); }}
              aria-label={interactive ? `Rate ${star} star${star > 1 ? 's' : ''}` : undefined}
            >
              <Star
                size={size}
                fill={filled || half ? (half ? 'url(#half-grad)' : 'currentColor') : 'none'}
                strokeWidth={1.5}
              />
            </span>
          );
        })}
      </div>

      {/* SVG gradient for half-stars */}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="half-grad">
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="50%" stopColor="#d1d5db" />
          </linearGradient>
        </defs>
      </svg>

      <span className="star-label">
        {value > 0 ? (
          <>
            <strong>{Number(value).toFixed(1)}</strong>
            <span className="star-count"> ({count} {count === 1 ? 'rating' : 'ratings'})</span>
          </>
        ) : (
          <span className="star-count">No ratings yet</span>
        )}
      </span>
    </div>
  );
}

export default StarRating;
