import React from 'react';
import Link from 'next/link';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  className?: string;
}

export function BrandLogo({ size = 'md', href = '/', className = '' }: BrandLogoProps) {
  const content = (
    <div className={`inline-flex flex-col select-none group ${className}`}>
      <div className="flex items-center relative">
        <span
          className={`font-black tracking-tight text-neutral-900 transition-colors group-hover:text-neutral-800 ${
            size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-3xl' : 'text-2xl'
          }`}
          style={{ letterSpacing: '-0.04em' }}
        >
          svech
          <span className="relative inline-block">
            o
            {/* The 3 iconic lime-green radiant burst strokes from the mockup */}
            <svg
              className={`absolute -top-2.5 -right-2.5 text-lime-500 fill-current pointer-events-none ${
                size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'
              }`}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              {/* Stroke 1 */}
              <path
                d="M12 2C12.6 2 13 2.4 13 3V7C13 7.6 12.6 8 12 8C11.4 8 11 7.6 11 7V3C11 2.4 11.4 2 12 2Z"
                transform="rotate(35 12 12)"
              />
              {/* Stroke 2 */}
              <path
                d="M12 2C12.6 2 13 2.4 13 3V7C13 7.6 12.6 8 12 8C11.4 8 11 7.6 11 7V3C11 2.4 11.4 2 12 2Z"
                transform="rotate(70 12 12)"
              />
              {/* Stroke 3 */}
              <path
                d="M12 2C12.6 2 13 2.4 13 3V6C13 6.6 12.6 7 12 7C11.4 7 11 6.6 11 6V3C11 2.4 11.4 2 12 2Z"
                transform="rotate(5 12 12)"
              />
            </svg>
          </span>
        </span>
      </div>
      <span
        className={`font-medium text-neutral-500 -mt-1 tracking-tight ${
          size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-xs' : 'text-[11px]'
        }`}
      >
        by Svest
      </span>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-block focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 rounded-lg">
        {content}
      </Link>
    );
  }

  return content;
}
