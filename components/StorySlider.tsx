import React, { useState, useCallback, useEffect } from 'react';
import type { Motivation } from '../types';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';

interface StorySliderProps {
  motivations: Motivation[];
  storyTitle: string | null;
  onClose: () => void;
}

export const StorySlider: React.FC<StorySliderProps> = ({ motivations, storyTitle, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prevIndex) => Math.max(0, prevIndex - 1));
  }, []);

  const goToNext = useCallback(() => {
    setCurrentIndex((prevIndex) => Math.min(motivations.length - 1, prevIndex + 1));
  }, [motivations.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        goToPrevious();
      } else if (e.key === 'ArrowRight') {
        goToNext();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [goToPrevious, goToNext, onClose]);

  const currentMotivation = motivations[currentIndex];

  if (!currentMotivation) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-title"
    >
      <div className="relative w-full h-full max-w-5xl max-h-[95vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <header className="text-center p-4 border-b border-gray-200 shrink-0">
          <h2 id="story-title" className="text-xl sm:text-2xl font-bold text-gray-800">{storyTitle || "Your Hero's Journey"}</h2>
          <p className="text-sm text-gray-500 mt-1">
            Chapter {currentMotivation.doseNumber} of {motivations.length}
          </p>
        </header>

        {/* Image Display */}
        <div className="flex-grow relative flex items-center justify-center bg-gray-100 p-4 overflow-hidden">
           <div key={currentIndex} className="w-full h-full flex items-center justify-center animate-fade-in duration-300">
               <img
                src={currentMotivation.imageUrl}
                alt={`Motivation for dose ${currentMotivation.doseNumber}`}
                className="max-w-full max-h-full object-contain"
              />
           </div>
        </div>

        {/* Story Text */}
        <footer className="p-4 sm:p-6 border-t border-gray-200 shrink-0 bg-gray-50">
          <p className="text-base sm:text-lg text-gray-700 text-center italic leading-relaxed">"{currentMotivation.text}"</p>
        </footer>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 p-2 bg-white/70 text-gray-700 rounded-full hover:bg-white hover:text-black focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all"
          aria-label="Close story viewer"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Navigation Buttons */}
        {motivations.length > 1 && (
          <>
            <button
              onClick={goToPrevious}
              disabled={currentIndex === 0}
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-3 bg-white/70 text-gray-800 rounded-full shadow-md hover:bg-white hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100"
              aria-label="Previous chapter"
            >
              <ArrowLeft className="w-6 h-6 sm:w-8 sm:h-8" />
            </button>
            <button
              onClick={goToNext}
              disabled={currentIndex === motivations.length - 1}
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-3 bg-white/70 text-gray-800 rounded-full shadow-md hover:bg-white hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100"
              aria-label="Next chapter"
            >
              <ArrowRight className="w-6 h-6 sm:w-8 sm:h-8" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};