import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-sm">
      <div className="container mx-auto px-4 md:px-8 py-4 flex items-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 100"
          className="h-10 w-10"
          aria-hidden="true"
        >
          <path
            d="M30 90 C 10 70, 20 30, 50 20 C 80 10, 90 40, 70 60 C 90 80, 70 100, 50 90 Z"
            fill="#FBBF24" // Tailwind amber-400
          />
          <path
            d="M50 20 C 45 15, 40 10, 40 5"
            stroke="#A16207" // Tailwind yellow-700
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
          <g transform="translate(32 40)">
            <path
              d="M 0 5 H 36"
              stroke="black"
              strokeWidth="3"
              fill="none"
            />
            <rect x="3" y="0" width="15" height="10" rx="4" fill="black" />
            <rect x="22" y="0" width="15" height="10" rx="4" fill="black" />
            <path d="M 6 3 L 10 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 25 3 L 29 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        </svg>
        <h1 className="ml-3 text-3xl font-bold text-gray-800 tracking-tight">
          Banana<span className="text-indigo-600">Heroes</span>
        </h1>
      </div>
    </header>
  );
};