import React from 'react';

interface MasteryBadgeProps {
  consecutiveCorrect: number;
  isActive: boolean;
}

export const MasteryBadge: React.FC<MasteryBadgeProps> = ({ consecutiveCorrect, isActive }) => {
  if (!isActive) return null;

  return (
    <div className="fixed top-24 right-4 md:right-8 bg-white/90 backdrop-blur-sm p-4 rounded-2xl shadow-lg border border-indigo-100 flex flex-col items-center gap-2 z-10 transition-all duration-500">
      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mastery Streak</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3].map((step) => (
          <div 
            key={step}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              step <= consecutiveCorrect 
                ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)] scale-110' 
                : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
      <p className="text-xs text-indigo-600 font-medium text-center">
        {consecutiveCorrect === 0 ? "Let's practice!" : 
         consecutiveCorrect === 1 ? "Good start!" :
         consecutiveCorrect === 2 ? "Almost there!" : "Mastered!"}
      </p>
    </div>
  );
};