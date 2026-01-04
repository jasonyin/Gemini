import React from 'react';
import { AMC8_TOPICS } from '../types';

interface TopicSelectorProps {
  onSelect: (topic: string) => void;
  onBack: () => void;
}

export const TopicSelector: React.FC<TopicSelectorProps> = ({ onSelect, onBack }) => {
  const icons: Record<string, string> = {
    "Number Theory": "uD83DuDD22",
    "Algebra": "uD83EuDDEE",
    "Geometry": "uD83DuDCD0",
    "Counting & Probability": "uD83CuDFB2",
    "Logic & Puzzles": "uD83EuDDE9",
    "Arithmetic": "u2795"
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 math-fade-in">
      <div className="flex items-center mb-8">
        <button 
          onClick={onBack}
          className="mr-4 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        </button>
        <h2 className="text-3xl font-bold text-slate-800">Choose a Topic</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {AMC8_TOPICS.map((topic) => (
          <button
            key={topic}
            onClick={() => onSelect(topic)}
            className="group relative bg-white p-6 rounded-2xl shadow-sm border-2 border-slate-100 hover:border-indigo-400 hover:shadow-indigo-100 transition-all duration-300 text-left flex flex-col items-start overflow-hidden"
          >
            <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
              {icons[topic] || "uD83DuDCDA"}
            </div>
            <h3 className="text-xl font-bold text-slate-700 group-hover:text-indigo-600 mb-2">
              {topic}
            </h3>
            <p className="text-sm text-slate-500">
              Drill problems focused specifically on {topic.toLowerCase()}.
            </p>
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -mr-10 -mt-10 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>
        ))}
      </div>
    </div>
  );
};