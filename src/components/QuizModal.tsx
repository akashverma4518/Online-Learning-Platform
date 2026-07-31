import React, { useState, useEffect } from 'react';
import { Quiz } from '../types';
import { Timer, CheckCircle2, XCircle, HelpCircle, Trophy, ArrowRight, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';

interface QuizModalProps {
  quiz: Quiz;
  onClose: () => void;
  onSubmitResult: (score: number, total: number, answers: number[]) => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({ quiz, onClose, onSubmitResult }) => {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>(
    new Array(quiz.questions.length).fill(-1)
  );
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(quiz.timeLimitMinutes * 60);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState<{ score: number; percentage: number; passed: boolean } | null>(
    null
  );

  // Timer Countdown
  useEffect(() => {
    if (isSubmitted) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isSubmitted]);

  const handleSelectOption = (optionIdx: number) => {
    if (isSubmitted) return;
    const updated = [...selectedAnswers];
    updated[currentQuestionIdx] = optionIdx;
    setSelectedAnswers(updated);
  };

  const handleSubmitQuiz = () => {
    if (isSubmitted) return;
    let correctCount = 0;
    quiz.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswer) {
        correctCount++;
      }
    });

    const percentage = Math.round((correctCount / quiz.questions.length) * 100);
    const passed = percentage >= quiz.passingScore;

    setResult({ score: correctCount, percentage, passed });
    setIsSubmitted(true);

    if (passed) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }

    onSubmitResult(correctCount, quiz.questions.length, selectedAnswers);
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  const currentQ = quiz.questions[currentQuestionIdx];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="glass-panel rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl animate-in fade-in zoom-in-95">
        {!isSubmitted ? (
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10 dark:border-white/5">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{quiz.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Question {currentQuestionIdx + 1} of {quiz.questions.length}
                </p>
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-indigo-600 dark:text-indigo-400 font-mono text-xs font-semibold">
                <Timer className="w-4 h-4 animate-spin" />
                <span>{formatTimer(timeLeftSeconds)}</span>
              </div>
            </div>

            {/* Question Box */}
            <div className="my-6">
              <h4 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4 leading-relaxed">
                {currentQ.question}
              </h4>

              <div className="space-y-3">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = selectedAnswers[currentQuestionIdx] === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left p-4 rounded-xl text-sm transition-all border flex items-center justify-between ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-500/20 text-indigo-900 dark:text-indigo-200 font-semibold shadow-md backdrop-blur-md'
                          : 'glass-card border-white/10 dark:border-white/5 text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold ${
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'glass-button text-slate-500'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Nav Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10 dark:border-white/5">
              <button
                disabled={currentQuestionIdx === 0}
                onClick={() => setCurrentQuestionIdx((prev) => prev - 1)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 disabled:opacity-40"
              >
                Previous
              </button>

              {currentQuestionIdx < quiz.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestionIdx((prev) => prev + 1)}
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
                >
                  Next Question
                </button>
              ) : (
                <button
                  onClick={handleSubmitQuiz}
                  className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20"
                >
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Result Summary Screen */
          <div className="text-center py-4">
            <div
              className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center mb-4 ${
                result?.passed
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
              }`}
            >
              {result?.passed ? <Trophy className="w-10 h-10" /> : <XCircle className="w-10 h-10" />}
            </div>

            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
              {result?.passed ? 'Congratulations! Quiz Passed' : 'Quiz Failed'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              You scored {result?.score} out of {quiz.questions.length} ({result?.percentage}%)
            </p>

            {/* Detailed Answers Review */}
            <div className="mt-6 text-left max-h-64 overflow-y-auto space-y-4 pr-2">
              {quiz.questions.map((q, idx) => {
                const userAns = selectedAnswers[idx];
                const isCorrect = userAns === q.correctAnswer;
                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border text-xs ${
                      isCorrect
                        ? 'border-emerald-500/30 bg-emerald-500/10'
                        : 'border-rose-500/30 bg-rose-500/10'
                    }`}
                  >
                    <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                      {idx + 1}. {q.question}
                    </div>
                    <div className="text-slate-600 dark:text-slate-400">
                      Your answer:{' '}
                      <span className={isCorrect ? 'text-emerald-500 font-bold' : 'text-rose-500 font-bold'}>
                        {userAns >= 0 ? q.options[userAns] : 'No Answer'}
                      </span>
                    </div>
                    {!isCorrect && (
                      <div className="text-emerald-500 dark:text-emerald-400 font-semibold mt-1">
                        Correct answer: {q.options[q.correctAnswer]}
                      </div>
                    )}
                    {q.explanation && (
                      <div className="text-slate-500 dark:text-slate-400 mt-1 italic">
                        Explanation: {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md"
              >
                Close Window
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
