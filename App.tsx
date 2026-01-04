import React, { useState, useEffect, useCallback } from 'react';
import { GameState, MathProblem, UserProgress, UserStats, BADGES_LIST, Badge } from './types';
import { generateProblem, getExplanation } from './services/geminiService';
import { Button } from './components/Button';
import { ProblemCard } from './components/ProblemCard';
import { Explanation } from './components/Explanation';
import { MasteryBadge } from './components/MasteryBadge';
import { TopicSelector } from './components/TopicSelector';
import { Leaderboard } from './components/Leaderboard';
import { BadgeNotification } from './components/BadgeNotification';

const MASTERY_THRESHOLD = 3;

const App: React.FC = () => {
  // Navigation State
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  
  // Game Data State
  const [currentProblem, setCurrentProblem] = useState<MathProblem | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [explanation, setExplanation] = useState<string>('');
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [pointsEarned, setPointsEarned] = useState<number>(0);
  const [newBadge, setNewBadge] = useState<Badge | null>(null);

  // User Stats & Progress (Persisted)
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('amc8_stats');
    return saved ? JSON.parse(saved) : {
      points: 0,
      problemsSolved: 0,
      topicCounts: {},
      streak: 0,
      badges: []
    };
  });

  const [progress, setProgress] = useState<UserProgress>({
    consecutiveCorrect: 0,
    totalSolved: 0,
    currentMode: 'RANDOM',
    targetTopic: null,
    returnToMode: 'RANDOM'
  });

  // Persist stats whenever they change
  useEffect(() => {
    localStorage.setItem('amc8_stats', JSON.stringify(stats));
  }, [stats]);

  const loadProblem = useCallback(async (
    mode: 'RANDOM' | 'DRILL' | 'REMEDIAL', 
    topic?: string | null, 
    prevQuestion?: string
  ) => {
    setLoading(true);
    setGameState(GameState.LOADING);
    setSelectedOption(null);
    setExplanation('');
    setPointsEarned(0);
    
    // Slight delay for better UX transition
    await new Promise(r => setTimeout(r, 600));

    const problem = await generateProblem(mode, topic, prevQuestion);
    setCurrentProblem(problem);
    setGameState(GameState.PLAYING);
    setLoading(false);
  }, []);

  const handleStartRandom = () => {
    setProgress(prev => ({
      ...prev,
      currentMode: 'RANDOM',
      targetTopic: null,
      returnToMode: 'RANDOM',
      consecutiveCorrect: 0
    }));
    loadProblem('RANDOM');
  };

  const handleTopicSelect = (topic: string) => {
    setProgress(prev => ({
      ...prev,
      currentMode: 'DRILL',
      targetTopic: topic,
      returnToMode: 'DRILL',
      consecutiveCorrect: 0
    }));
    loadProblem('DRILL', topic);
  };

  const handleOptionSelect = (index: number) => {
    setSelectedOption(index);
  };

  const checkAnswer = async () => {
    if (!currentProblem || selectedOption === null) return;

    const correct = selectedOption === currentProblem.correctIndex;
    setIsCorrect(correct);
    setLoading(true);

    const explainText = await getExplanation(currentProblem);
    setExplanation(explainText);
    setGameState(GameState.EXPLANATION);
    setLoading(false);

    if (correct) {
      // Calculate Points
      const basePoints = 100;
      const streakBonus = stats.streak * 10;
      const totalPoints = basePoints + streakBonus;
      setPointsEarned(totalPoints);

      // Update Stats
      const newStats = {
        ...stats,
        points: stats.points + totalPoints,
        problemsSolved: stats.problemsSolved + 1,
        streak: stats.streak + 1,
        topicCounts: {
          ...stats.topicCounts,
          [currentProblem.topic]: (stats.topicCounts[currentProblem.topic] || 0) + 1
        }
      };
      
      // Check Badges
      const unlockedBadges = [...stats.badges];
      BADGES_LIST.forEach(badge => {
        if (!unlockedBadges.includes(badge.id) && badge.condition(newStats)) {
          unlockedBadges.push(badge.id);
          setNewBadge(badge); // Trigger notification
        }
      });
      newStats.badges = unlockedBadges;
      setStats(newStats);

      // Handle Remedial Mastery Logic
      if (progress.currentMode === 'REMEDIAL') {
        const newStreak = progress.consecutiveCorrect + 1;
        if (newStreak >= MASTERY_THRESHOLD) {
          // Mastery Achieved!
          setProgress(prev => ({ ...prev, consecutiveCorrect: newStreak }));
          setTimeout(() => setGameState(GameState.MASTERY), 1500);
        } else {
          setProgress(prev => ({ ...prev, consecutiveCorrect: newStreak }));
        }
      } else {
        // Just increment progress for display
        setProgress(prev => ({ ...prev, totalSolved: prev.totalSolved + 1 }));
      }

    } else {
      // Wrong Answer
      setPointsEarned(0);
      setStats(prev => ({ ...prev, streak: 0 }));

      // Enter Remedial Mode if not already
      if (progress.currentMode !== 'REMEDIAL') {
        setProgress(prev => ({
          ...prev,
          returnToMode: prev.currentMode as 'RANDOM' | 'DRILL',
          currentMode: 'REMEDIAL',
          targetTopic: currentProblem.topic,
          consecutiveCorrect: 0
        }));
      } else {
        // Reset streak in remedial
        setProgress(prev => ({ ...prev, consecutiveCorrect: 0 }));
      }
    }
  };

  const handleNext = () => {
    if (gameState === GameState.MASTERY) {
      // Mastery finished, return to previous mode
      if (progress.returnToMode === 'DRILL' && progress.targetTopic) {
        setProgress(prev => ({
          ...prev,
          currentMode: 'DRILL',
          consecutiveCorrect: 0
        }));
        loadProblem('DRILL', progress.targetTopic);
      } else {
        // Return to Random
        setProgress(prev => ({
          ...prev,
          currentMode: 'RANDOM',
          targetTopic: null,
          consecutiveCorrect: 0
        }));
        loadProblem('RANDOM');
      }
    } else if (progress.currentMode === 'REMEDIAL') {
      // Continue remedial loop
      loadProblem('REMEDIAL', progress.targetTopic, currentProblem?.question);
    } else if (progress.currentMode === 'DRILL') {
      // Continue Topic Drill
      loadProblem('DRILL', progress.targetTopic);
    } else {
      // Random
      loadProblem('RANDOM');
    }
  };

  // Render Functions
  if (gameState === GameState.MENU) {
    return (
      <div className="min-h-screen bg-indigo-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-indigo-100 relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -mr-16 -mt-16 z-0"></div>

            <div className="relative z-10">
              <div className="w-20 h-20 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-lg shadow-indigo-200">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              </div>
              <h1 className="text-4xl font-extrabold text-slate-800 mb-2">MathMaster</h1>
              <p className="text-slate-500 mb-6 text-lg">Master AMC 8 one concept at a time.</p>
              
              <div className="flex items-center justify-center gap-4 mb-8 bg-slate-50 p-3 rounded-xl">
                 <div className="text-center">
                    <div className="text-xs text-slate-400 font-bold uppercase">Points</div>
                    <div className="text-xl font-bold text-indigo-600">{stats.points}</div>
                 </div>
                 <div className="w-px h-8 bg-slate-200"></div>
                 <div className="text-center">
                    <div className="text-xs text-slate-400 font-bold uppercase">Badges</div>
                    <div className="text-xl font-bold text-amber-500">{stats.badges.length}</div>
                 </div>
              </div>

              <div className="space-y-3">
                <Button onClick={handleStartRandom} size="lg" className="w-full">
                  Quick Play (Random)
                </Button>
                <Button onClick={() => setGameState(GameState.TOPIC_SELECT)} variant="secondary" size="lg" className="w-full">
                  Topic Drills
                </Button>
                <Button onClick={() => setGameState(GameState.LEADERBOARD)} variant="secondary" className="w-full">
                  Leaderboard
                </Button>
              </div>
            </div>
          </div>
          <p className="text-slate-400 text-sm">Powered by Gemini AI</p>
        </div>
      </div>
    );
  }

  if (gameState === GameState.TOPIC_SELECT) {
    return (
      <div className="min-h-screen bg-indigo-50">
        <TopicSelector onSelect={handleTopicSelect} onBack={() => setGameState(GameState.MENU)} />
      </div>
    );
  }

  if (gameState === GameState.LEADERBOARD) {
    return (
      <div className="min-h-screen bg-indigo-50 flex items-center justify-center">
        <Leaderboard onBack={() => setGameState(GameState.MENU)} currentScore={stats.points} />
      </div>
    );
  }

  if (gameState === GameState.MASTERY) {
    return (
      <div className="min-h-screen bg-emerald-50 flex flex-col items-center justify-center p-4 text-center">
        <div className="bg-white p-10 rounded-3xl shadow-2xl border border-emerald-100 max-w-lg w-full math-fade-in relative overflow-hidden">
          <div className="absolute inset-0 bg-emerald-50 opacity-50 z-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>
          
          <div className="relative z-10">
            <div className="text-7xl mb-6 animate-bounce">🏆</div>
            <h2 className="text-3xl font-bold text-slate-800 mb-4">Concept Mastered!</h2>
            <p className="text-slate-600 mb-8 text-lg">
              You've solved {MASTERY_THRESHOLD} problems in a row about <strong className="text-emerald-600">{progress.targetTopic}</strong>.
            </p>
            <Button onClick={handleNext} variant="success" size="lg" className="w-full shadow-emerald-300">
              {progress.returnToMode === 'DRILL' ? 'Continue Topic' : 'Back to Mix'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-indigo-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-indigo-100 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            onClick={() => setGameState(GameState.MENU)}
            className="flex items-center gap-2 hover:opacity-75 transition-opacity"
          >
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
               <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            </div>
            <span className="font-bold text-slate-700 text-lg hidden sm:block">MathMaster</span>
          </button>
          
          <div className="flex items-center gap-4">
             {/* Mode Indicator */}
             {progress.currentMode !== 'RANDOM' && (
               <span className="hidden md:inline-block bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wide">
                 {progress.currentMode === 'REMEDIAL' ? `Mastering ${progress.targetTopic}` : `${progress.targetTopic} Drill`}
               </span>
             )}

            <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-100">
               <span className="text-amber-500">⭐</span>
               <span className="font-bold text-amber-700">{stats.points}</span>
            </div>
            
            <div className="flex items-center gap-2 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100">
               <span className="text-indigo-500">🔥</span>
               <span className="font-bold text-indigo-700">{stats.streak}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Notifications */}
      {newBadge && <BadgeNotification badge={newBadge} onDismiss={() => setNewBadge(null)} />}

      {/* Remedial Badge */}
      <MasteryBadge 
        consecutiveCorrect={progress.consecutiveCorrect} 
        isActive={progress.currentMode === 'REMEDIAL'} 
      />

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 pt-8 md:pt-12 flex flex-col items-center">
        {gameState === GameState.LOADING ? (
           <div className="w-full max-w-2xl p-10 flex flex-col items-center justify-center min-h-[400px]">
             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
             <p className="text-slate-500 font-medium animate-pulse">
               {progress.currentMode === 'REMEDIAL' 
                 ? `Generating a similar problem about ${progress.targetTopic}...` 
                 : progress.currentMode === 'DRILL'
                 ? `Generating ${progress.targetTopic} problem...`
                 : "Finding a challenge..."}
             </p>
           </div>
        ) : (
          currentProblem && (
            <>
              <ProblemCard 
                problem={currentProblem}
                selectedOption={selectedOption}
                onSelectOption={handleOptionSelect}
                isSubmitting={gameState === GameState.EXPLANATION}
              />

              {gameState === GameState.PLAYING && (
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-md border-t border-slate-200 flex justify-center z-20">
                  <div className="max-w-2xl w-full">
                    <Button 
                      onClick={checkAnswer} 
                      disabled={selectedOption === null || loading} 
                      className="w-full shadow-lg"
                      size="lg"
                    >
                      {loading ? 'Checking...' : 'Check Answer'}
                    </Button>
                  </div>
                </div>
              )}

              {gameState === GameState.EXPLANATION && (
                <>
                  <Explanation 
                    content={explanation} 
                    isCorrect={isCorrect} 
                    topic={currentProblem.topic}
                  />
                  
                  {/* Points Earned Animation */}
                  {isCorrect && pointsEarned > 0 && (
                    <div className="w-full max-w-2xl mt-4 flex justify-center">
                      <div className="bg-amber-100 text-amber-700 px-6 py-2 rounded-full font-bold animate-bounce border border-amber-200 shadow-sm">
                        +{pointsEarned} Points!
                      </div>
                    </div>
                  )}

                  <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-md border-t border-slate-200 flex justify-center z-20">
                     <div className="max-w-2xl w-full">
                      <Button onClick={handleNext} size="lg" className="w-full shadow-lg">
                        {isCorrect && progress.currentMode === 'REMEDIAL' 
                          ? 'Continue Practice Streak' 
                          : isCorrect 
                            ? 'Next Problem' 
                            : 'Practice Similar Problem'}
                      </Button>
                    </div>
                  </div>
                  <div className="h-32"></div> 
                </>
              )}
            </>
          )
        )}
      </main>
    </div>
  );
};

export default App;