import React from 'react';
import ReactMarkdown from 'react-markdown';

interface ExplanationProps {
  content: string;
  isCorrect: boolean;
  topic: string;
}

export const Explanation: React.FC<ExplanationProps> = ({ content, isCorrect, topic }) => {
  return (
    <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl border border-slate-100 p-6 md:p-10 math-fade-in mt-6">
      <div className={`flex items-center gap-3 mb-6 pb-6 border-b border-slate-100`}>
        <div className={`p-3 rounded-full ${isCorrect ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
          {isCorrect ? (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
          ) : (
             <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          )}
        </div>
        <div>
          <h3 className={`text-2xl font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
            {isCorrect ? 'Correct!' : 'Not quite right'}
          </h3>
          <p className="text-slate-500 text-sm">
            {isCorrect 
              ? "Great job! Here's how it works:" 
              : `Let's break down "${topic}" together.`}
          </p>
        </div>
      </div>

      <div className="prose prose-indigo prose-lg text-slate-700 max-w-none">
        {/* Simple markdown rendering for the API response */}
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
    </div>
  );
};