import React from 'react';
import { MathProblem } from '../types';

interface ProblemCardProps {
  problem: MathProblem;
  selectedOption: number | null;
  onSelectOption: (index: number) => void;
  isSubmitting: boolean;
}

export const ProblemCard: React.FC<ProblemCardProps> = ({ 
  problem, 
  selectedOption, 
  onSelectOption,
  isSubmitting
}) => {
  return (
    <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl border border-slate-100 p-6 md:p-10 math-fade-in">
      <div className="flex justify-between items-center mb-6">
        <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-bold tracking-wide uppercase">
          {problem.topic}
        </span>
        <span className={`px-3 py-1 rounded-full text-sm font-bold ${
          problem.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
          problem.difficulty === 'Medium' ? 'bg-amber-100 text-amber-700' :
          'bg-rose-100 text-rose-700'
        }`}>
          {problem.difficulty}
        </span>
      </div>

      <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-8 leading-snug">
        {problem.question}
      </h2>

      <div className="space-y-4">
        {problem.options.map((option, index) => {
          const isSelected = selectedOption === index;
          const letter = String.fromCharCode(65 + index); // A, B, C, D, E

          return (
            <button
              key={index}
              onClick={() => onSelectOption(index)}
              disabled={isSubmitting}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center group
                ${isSelected 
                  ? 'border-indigo-500 bg-indigo-50 shadow-md ring-2 ring-indigo-200' 
                  : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                }
              `}
            >
              <span className={`
                w-10 h-10 flex items-center justify-center rounded-lg mr-4 font-bold text-lg transition-colors
                ${isSelected ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600'}
              `}>
                {letter}
              </span>
              <span className={`text-lg ${isSelected ? 'text-indigo-900 font-medium' : 'text-slate-700'}`}>
                {option}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};