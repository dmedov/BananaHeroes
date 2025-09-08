import React from 'react';
import type { MotivationMode } from '../types';
import { Feather, Shield, Flame, Smile, PartyPopper } from 'lucide-react';

interface ModeSelectorProps {
  selectedMode: MotivationMode;
  onModeChange: (mode: MotivationMode) => void;
}

const modes: { id: MotivationMode; name: string; description: string; icon: React.ElementType }[] = [
  { id: 'gentle', name: 'Gentle', description: 'Soft and reassuring encouragement.', icon: Feather },
  { id: 'middle', name: 'Heroic', description: 'Empowering and motivational messages.', icon: Shield },
  { id: 'hard', name: 'Tough Love', description: 'Direct, intense, coach-like motivation.', icon: Flame },
  { id: 'comedy', name: 'Comedy', description: 'Lighthearted, witty, and funny support.', icon: Smile },
  { id: 'random_fun', name: 'Random FUN', description: 'Absurd, surreal, and unexpected scenarios.', icon: PartyPopper },
];

export const ModeSelector: React.FC<ModeSelectorProps> = ({ selectedMode, onModeChange }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {modes.map((mode) => {
        const isSelected = selectedMode === mode.id;
        const Icon = mode.icon;
        return (
          <button
            key={mode.id}
            onClick={() => onModeChange(mode.id)}
            className={`p-4 border-2 rounded-lg text-center cursor-pointer transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
              isSelected
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg transform -translate-y-1'
                : 'bg-white border-gray-200 text-gray-700 hover:border-indigo-400 hover:shadow-md'
            }`}
            aria-pressed={isSelected}
          >
            <Icon className={`mx-auto h-8 w-8 mb-2 ${isSelected ? 'text-white' : 'text-indigo-500'}`} />
            <span className="font-semibold block text-sm">{mode.name}</span>
            <span className="text-xs hidden md:block">{mode.description}</span>
          </button>
        );
      })}
    </div>
  );
};