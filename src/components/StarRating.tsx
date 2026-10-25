import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number | null;
  onChange: (rating: number) => void;
  readOnly?: boolean;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Needs improvement',
  2: 'Fair',
  3: 'Average',
  4: 'Good',
  5: 'Excellent'
};

export function StarRating({ value, onChange, readOnly = false }: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const displayRating = hoverRating !== null ? hoverRating : value;

  return (
    <div className="flex flex-col items-center justify-center py-2 select-none">
      <div
        className="flex items-center gap-2.5 sm:gap-3"
        role="radiogroup"
        aria-label="Rate your experience from 1 to 5 stars"
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const isFilled = displayRating !== null && star <= displayRating;

          return (
            <button
              key={star}
              type="button"
              disabled={readOnly}
              onClick={() => onChange(star)}
              onMouseEnter={() => !readOnly && setHoverRating(star)}
              onMouseLeave={() => !readOnly && setHoverRating(null)}
              className={`p-1.5 transition-transform duration-150 focus:outline-none focus-visible:scale-110 active:scale-95 ${
                readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110'
              }`}
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} star${star > 1 ? 's' : ''} - ${RATING_LABELS[star]}`}
            >
              <Star
                className={`w-9 h-9 sm:w-11 sm:h-11 transition-colors duration-150 stroke-[1.5] ${
                  isFilled
                    ? 'fill-lime-500 stroke-lime-600 text-lime-500'
                    : 'fill-transparent stroke-neutral-400 hover:stroke-neutral-600'
                }`}
              />
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 min-h-[22px] text-center">
        {displayRating ? (
          <span className="text-sm font-semibold text-neutral-800 tracking-tight transition-opacity animate-in fade-in">
            <span className="font-bold text-lime-700">{displayRating}</span>
            <span className="text-neutral-400 mx-1.5">·</span>
            <span>{RATING_LABELS[displayRating]}</span>
          </span>
        ) : (
          <span className="text-xs text-neutral-400 italic">
            Tap a star to rate
          </span>
        )}
      </div>
    </div>
  );
}
