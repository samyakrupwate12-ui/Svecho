import React from 'react';

export function DoodleBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0 hidden lg:block"
      aria-hidden="true"
    >
      {/* Left Hand Doodles */}
      <div className="absolute left-6 top-12 bottom-12 w-64 text-neutral-300 flex flex-col justify-between py-6">
        {/* Good Reviews Brighter Business */}
        <div className="space-y-1 transform -rotate-6">
          <p className="font-serif italic text-lg leading-tight text-neutral-400">
            Good Reviews
          </p>
          <p className="font-serif italic text-xl font-bold text-neutral-400">
            Brighter Business
          </p>
          <svg className="w-6 h-6 text-neutral-300 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </div>

        {/* Wavy squiggle */}
        <div className="py-4">
          <svg className="w-32 h-16 text-neutral-300 stroke-current fill-none stroke-2 stroke-linecap-round" viewBox="0 0 100 50">
            <path d="M10,25 Q30,5 50,25 T90,25" />
          </svg>
        </div>

        {/* Speech Bubbles */}
        <div className="space-y-3 transform rotate-3">
          <div className="w-14 h-11 border-2 border-dashed border-neutral-300 rounded-xl rounded-bl-none p-1.5 flex flex-col justify-around">
            <div className="h-0.5 bg-neutral-300 w-3/4 rounded"></div>
            <div className="h-0.5 bg-neutral-300 w-1/2 rounded"></div>
          </div>
          <div className="w-12 h-9 border-2 border-neutral-300 rounded-xl rounded-tr-none ml-4 p-1 flex flex-col justify-around">
            <div className="h-0.5 bg-neutral-300 w-2/3 rounded"></div>
          </div>
        </div>

        {/* Diagonal slash */}
        <div className="w-20 h-1 bg-neutral-200 rounded-full transform -rotate-12 my-2"></div>

        {/* Small Business Big Voices */}
        <div className="space-y-1 transform -rotate-3">
          <p className="font-serif italic text-base text-neutral-400">Small Business</p>
          <p className="font-serif italic text-xl font-bold text-neutral-500">Big Voices</p>
          {/* Curved upward arrow */}
          <svg className="w-10 h-14 text-neutral-400 stroke-current fill-none stroke-2 stroke-linecap-round" viewBox="0 0 50 70">
            <path d="M10,60 C25,50 35,30 20,10" />
            <path d="M15,18 L20,10 L28,15" />
          </svg>
        </div>
      </div>

      {/* Right Hand Doodles */}
      <div className="absolute right-6 top-12 bottom-12 w-64 text-neutral-300 flex flex-col justify-between items-end py-6 text-right">
        {/* Accent spark */}
        <div className="transform rotate-12 pr-4">
          <svg className="w-12 h-12 text-lime-400 stroke-current fill-none stroke-2 stroke-linecap-round opacity-80" viewBox="0 0 50 50">
            <path d="M25,5 L25,15" />
            <path d="M38,12 L30,20" />
            <path d="M45,25 L35,25" />
          </svg>
        </div>

        {/* Nashik Cursive Doodle */}
        <div className="transform rotate-12 pr-2">
          <span className="font-serif italic text-2xl tracking-wider text-neutral-400 font-semibold">
            Nashik
          </span>
          <svg className="w-24 h-6 text-neutral-300 stroke-current fill-none stroke-2 stroke-linecap-round -mt-1" viewBox="0 0 100 25">
            <path d="M5,15 Q30,5 55,18 T95,10" />
          </svg>
        </div>

        {/* Star & People Share Progress */}
        <div className="space-y-1 transform -rotate-6 pr-4">
          <svg className="w-5 h-5 ml-auto text-neutral-400 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
          <p className="font-serif italic text-base text-neutral-400">People Share</p>
          <p className="font-serif italic text-lg font-bold text-neutral-500">Progress</p>
        </div>

        {/* River squiggle */}
        <div className="py-2 pr-6">
          <svg className="w-16 h-28 text-neutral-300 stroke-current fill-none stroke-2 stroke-linecap-round" viewBox="0 0 60 100">
            <path d="M30,5 C50,25 10,45 30,65 C50,85 10,95 30,105" />
          </svg>
        </div>

        {/* Nashik Panchavati Temple / Bridge Silhouette Doodle */}
        <div className="pr-4 space-y-1">
          <svg className="w-24 h-20 text-neutral-300 stroke-current fill-none stroke-1.5" viewBox="0 0 100 80">
            {/* Temple spire */}
            <path d="M50 10 L45 25 L55 25 Z" />
            <path d="M42 25 L58 25 L60 40 L40 40 Z" />
            <path d="M50 5 L50 10" />
            {/* Base arches */}
            <path d="M20 70 L20 50 Q35 40 50 50 Q65 40 80 50 L80 70" />
            <path d="M25 70 Q35 55 45 70" />
            <path d="M55 70 Q65 55 75 70" />
            {/* Bridge rail */}
            <line x1="10" y1="70" x2="90" y2="70" strokeWidth="2" />
          </svg>
          <p className="text-[10px] uppercase font-mono tracking-widest text-neutral-400">Panchavati</p>
        </div>
      </div>
    </div>
  );
}
