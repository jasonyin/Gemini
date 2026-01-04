import React, { useEffect } from 'react';
import { Badge } from '../types';

interface BadgeNotificationProps {
  badge: Badge;
  onDismiss: () => void;
}

export const BadgeNotification: React.FC<BadgeNotificationProps> = ({ badge, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 4000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 animate-[fadeIn_0.5s_ease-out]">
      <div className="bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border-2 border-amber-400">
        <div className="text-4xl bg-white/20 p-2 rounded-xl">
          {badge.icon}
        </div>
        <div>
          <div className="text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">Badge Unlocked!</div>
          <div className="font-bold text-lg">{badge.name}</div>
          <div className="text-slate-300 text-sm">{badge.description}</div>
        </div>
      </div>
    </div>
  );
};