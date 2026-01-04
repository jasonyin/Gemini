import React from 'react';
import { Button } from './Button';

interface LeaderboardProps {
  onBack: () => void;
  currentScore: number;
}

// Mock data for leaderboard
const MOCK_LEADERS = [
  { name: "MathWizard_88", score: 2450, badge: "uD83DuDC8E" },
  { name: "GeometryPro", score: 2100, badge: "uD83DuDCD0" },
  { name: "Alex_The_Great", score: 1850, badge: "uD83EuDDEE" },
  { name: "Pi_Lover", score: 1200, badge: "uD83CuDF55" },
  { name: "EulerFan", score: 950, badge: "uD83DuDD22" },
];

export const Leaderboard: React.FC<LeaderboardProps> = ({ onBack, currentScore }) => {
  return (
    <div className="w-full max-w-2xl mx-auto p-6 math-fade-in bg-white rounded-3xl shadow-xl border border-indigo-100">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
          <span>uD83CuDFC6</span> Leaderboard
        </h2>
        <Button onClick={onBack} variant="secondary" size="sm">Close</Button>
      </div>

      <div className="space-y-2">
        <div className="bg-indigo-600 text-white p-4 rounded-xl flex justify-between items-center mb-6 shadow-lg shadow-indigo-200 transform scale-105">
          <div className="flex items-center gap-4">
            <span className="font-bold text-xl">#?</span>
            <div className="font-bold">
              <div className="text-sm opacity-80 uppercase tracking-wider">You</div>
              <div className="text-lg">Current Player</div>
            </div>
          </div>
          <div className="font-mono text-xl font-bold">{currentScore} pts</div>
        </div>

        {MOCK_LEADERS.map((leader, index) => (
          <div key={index} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
             <div className="flex items-center gap-4">
              <span className={`
                w-8 h-8 flex items-center justify-center rounded-full font-bold
                ${index === 0 ? 'bg-amber-100 text-amber-600' : 
                  index === 1 ? 'bg-slate-200 text-slate-600' :
                  index === 2 ? 'bg-orange-100 text-orange-600' : 'text-slate-400'}
              `}>
                {index + 1}
              </span>
              <div>
                <div className="font-bold text-slate-700 flex items-center gap-2">
                  {leader.name} <span className="text-sm">{leader.badge}</span>
                </div>
              </div>
            </div>
            <div className="font-mono font-bold text-indigo-600">{leader.score}</div>
          </div>
        ))}
      </div>
    </div>
  );
};