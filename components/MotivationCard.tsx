import React from 'react';

interface MotivationCardProps {
  imageUrl: string;
  text: string;
  doseNumber: number;
}

export const MotivationCard: React.FC<MotivationCardProps> = ({ imageUrl, text, doseNumber }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden h-full flex flex-col transition-transform transform hover:scale-105 duration-300">
      <div className="relative bg-gray-100">
        <img src={imageUrl} alt={`Motivation for dose ${doseNumber}`} className="w-full h-64 object-contain" />
        <div className="absolute top-0 right-0 bg-indigo-600 text-white font-bold py-1 px-3 m-2 rounded-full text-sm">
          Chapter {doseNumber}
        </div>
      </div>
      <div className="p-5 flex-grow">
        <p className="text-gray-700 text-center italic">"{text}"</p>
      </div>
    </div>
  );
};