import React from 'react';
import { Pill, Repeat } from 'lucide-react';

interface MedicationFormProps {
  drugName: string;
  setDrugName: (name: string) => void;
  doses: number;
  setDoses: (doses: number) => void;
}

export const MedicationForm: React.FC<MedicationFormProps> = ({ drugName, setDrugName, doses, setDoses }) => {
  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="drug-name" className="block text-sm font-semibold text-gray-700 mb-2">
          Medication Name
        </label>
        <div className="relative">
            <Pill className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              id="drug-name"
              value={drugName}
              onChange={(e) => setDrugName(e.target.value)}
              placeholder="e.g., Omega-3, Vitamin D"
              className="w-full pl-10 pr-4 py-4 text-lg bg-gray-50 text-gray-900 placeholder:text-gray-600 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            />
        </div>
      </div>
      <div>
        <label htmlFor="doses" className="block text-sm font-semibold text-gray-700 mb-2">
          Doses Per Day
        </label>
        <div className="relative">
            <Repeat className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="number"
              id="doses"
              value={doses}
              onChange={(e) => setDoses(Math.max(1, parseInt(e.target.value) || 1))}
              min="1"
              max="10"
              className="w-full pl-10 pr-4 py-4 text-lg bg-gray-50 text-gray-900 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            />
        </div>
      </div>
    </div>
  );
};