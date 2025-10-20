import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { quizQuestions } from '../utils/detectPhishing';
import { Shield, CheckCircle, XCircle, Trophy, RotateCcw, Menu, LogOut, X } from 'lucide-react';

type Answer = {
  questionId: number;
  userAnswer: boolean;
  correctAnswer: boolean;
  isCorrect: boolean;
};

export default function Quiz({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, profile, signOut, isAdmin } = useAuth();

  const question = quizQuestions[currentQuestion];
  const progress = ((currentQuestion + 1) / quizQuestions.length) * 100;

  async function handleAnswer(userAnswer: boolean) {
    const isCorrect = userAnswer === question.isPhishing;
    const newAnswer: Answer = {
      questionId: question.id,
      userAnswer,
      correctAnswer: question.isPhishing,
      isCorrect,
    };

    const newAnswers = [...answers, newAnswer];
    setAnswers(newAnswers);

    if (currentQuestion < quizQuestions.length - 1) {
      setTimeout(() => setCurrentQuestion(currentQuestion + 1), 500);
    } else {
      const score = newAnswers.filter((a) => a.isCorrect).length;

      if (user) {
        await supabase.from('quiz_results').insert({
          user_id: user.id,
          score,
          total_questions: quizQuestions.length,
          answers: newAnswers,
        });
      }

      setTimeout(() => setShowResults(true), 500);
    }
  }

  function handleRestart() {
    setCurrentQuestion(0);
    setAnswers([]);
    setShowResults(false);
  }

  async function handleSignOut() {
    await signOut();
    onNavigate('login');
  }

  if (showResults) {
    const score = answers.filter((a) => a.isCorrect).length;
    const percentage = (score / quizQuestions.length) * 100;

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
        <nav className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-blue-600 p-2 rounded-lg">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900">PhishEye</h1>
              </div>

              <div className="hidden md:flex items-center gap-4">
                <button
                  onClick={() => onNavigate('scan')}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 transition"
                >
                  Scan
                </button>
                <button
                  onClick={() => onNavigate('quiz')}
                  className="px-4 py-2 text-blue-600 font-medium border-b-2 border-blue-600"
                >
                  Quiz
                </button>
                <button
                  onClick={() => onNavigate('report')}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 transition"
                >
                  Reports
                </button>
                {isAdmin && (
                  <button
                    onClick={() => onNavigate('admin')}
                    className="px-4 py-2 text-gray-600 hover:text-gray-900 transition"
                  >
                    Admin
                  </button>
                )}
                <div className="h-6 w-px bg-gray-300"></div>
                <span className="text-sm text-gray-600">{profile?.email}</span>
                <button
                  onClick={handleSignOut}
                  className="p-2 text-gray-600 hover:text-gray-900 transition"
                  title="Sign out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>

              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="md:hidden p-2 text-gray-600 hover:text-gray-900"
              >
                {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

            {menuOpen && (
              <div className="md:hidden mt-4 pt-4 border-t border-gray-200 space-y-2">
                <button
                  onClick={() => {
                    onNavigate('scan');
                    setMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-gray-600"
                >
                  Scan
                </button>
                <button
                  onClick={() => {
                    onNavigate('quiz');
                    setMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-blue-600 font-medium"
                >
                  Quiz
                </button>
                <button
                  onClick={() => {
                    onNavigate('report');
                    setMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-gray-600"
                >
                  Reports
                </button>
                {isAdmin && (
                  <button
                    onClick={() => {
                      onNavigate('admin');
                      setMenuOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-gray-600"
                  >
                    Admin
                  </button>
                )}
                <div className="pt-2 border-t border-gray-200">
                  <p className="px-4 py-2 text-sm text-gray-600">{profile?.email}</p>
                  <button
                    onClick={handleSignOut}
                    className="block w-full text-left px-4 py-2 text-red-600"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>

        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-yellow-100 p-4 rounded-full">
                <Trophy className="w-16 h-16 text-yellow-600" />
              </div>
            </div>

            <h2 className="text-4xl font-bold text-gray-900 mb-4">Quiz Complete!</h2>
            <p className="text-xl text-gray-600 mb-8">
              You scored {score} out of {quizQuestions.length}
            </p>

            <div className="bg-gray-50 rounded-lg p-6 mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-medium text-gray-700">Your Score</span>
                <span className="text-3xl font-bold text-blue-600">{percentage.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-1000"
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              {quizQuestions.map((q, index) => {
                const answer = answers[index];
                return (
                  <div
                    key={q.id}
                    className={`p-4 rounded-lg border-2 ${
                      answer.isCorrect
                        ? 'border-green-200 bg-green-50'
                        : 'border-red-200 bg-red-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {answer.isCorrect ? (
                        <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                      )}
                      <div className="flex-1 text-left">
                        <p className="font-medium text-gray-900 mb-2 break-all">{q.url}</p>
                        <p className="text-sm text-gray-700">{q.explanation}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={handleRestart}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition flex items-center gap-2 mx-auto"
            >
              <RotateCcw className="w-5 h-5" />
              Take Quiz Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">PhishEye</h1>
            </div>

            <div className="hidden md:flex items-center gap-4">
              <button
                onClick={() => onNavigate('scan')}
                className="px-4 py-2 text-gray-600 hover:text-gray-900 transition"
              >
                Scan
              </button>
              <button
                onClick={() => onNavigate('quiz')}
                className="px-4 py-2 text-blue-600 font-medium border-b-2 border-blue-600"
              >
                Quiz
              </button>
              <button
                onClick={() => onNavigate('report')}
                className="px-4 py-2 text-gray-600 hover:text-gray-900 transition"
              >
                Reports
              </button>
              {isAdmin && (
                <button
                  onClick={() => onNavigate('admin')}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 transition"
                >
                  Admin
                </button>
              )}
              <div className="h-6 w-px bg-gray-300"></div>
              <span className="text-sm text-gray-600">{profile?.email}</span>
              <button
                onClick={handleSignOut}
                className="p-2 text-gray-600 hover:text-gray-900 transition"
                title="Sign out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-gray-900"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {menuOpen && (
            <div className="md:hidden mt-4 pt-4 border-t border-gray-200 space-y-2">
              <button
                onClick={() => {
                  onNavigate('scan');
                  setMenuOpen(false);
                }}
                className="block w-full text-left px-4 py-2 text-gray-600"
              >
                Scan
              </button>
              <button
                onClick={() => {
                  onNavigate('quiz');
                  setMenuOpen(false);
                }}
                className="block w-full text-left px-4 py-2 text-blue-600 font-medium"
              >
                Quiz
              </button>
              <button
                onClick={() => {
                  onNavigate('report');
                  setMenuOpen(false);
                }}
                className="block w-full text-left px-4 py-2 text-gray-600"
              >
                Reports
              </button>
              {isAdmin && (
                <button
                  onClick={() => {
                    onNavigate('admin');
                    setMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-gray-600"
                >
                  Admin
                </button>
              )}
              <div className="pt-2 border-t border-gray-200">
                <p className="px-4 py-2 text-sm text-gray-600">{profile?.email}</p>
                <button
                  onClick={handleSignOut}
                  className="block w-full text-left px-4 py-2 text-red-600"
                >
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">
              Question {currentQuestion + 1} of {quizQuestions.length}
            </h2>
            <span className="text-lg font-medium text-gray-600">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Is this URL safe or phishing?
          </h3>

          <div className="bg-gray-50 rounded-lg p-6 mb-8">
            <p className="text-lg font-mono text-gray-800 break-all">{question.url}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => handleAnswer(false)}
              className="p-6 bg-green-50 border-2 border-green-200 rounded-xl hover:bg-green-100 hover:border-green-300 transition group"
            >
              <div className="flex items-center justify-center gap-3 mb-3">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <span className="text-2xl font-bold text-green-700">Safe</span>
              </div>
              <p className="text-sm text-gray-600">This URL appears legitimate</p>
            </button>

            <button
              onClick={() => handleAnswer(true)}
              className="p-6 bg-red-50 border-2 border-red-200 rounded-xl hover:bg-red-100 hover:border-red-300 transition group"
            >
              <div className="flex items-center justify-center gap-3 mb-3">
                <XCircle className="w-8 h-8 text-red-600" />
                <span className="text-2xl font-bold text-red-700">Phishing</span>
              </div>
              <p className="text-sm text-gray-600">This URL is suspicious</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
