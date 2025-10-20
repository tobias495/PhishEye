import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Scan, QuizResult } from '../lib/supabaseClient';
import { Shield, Calendar, Target, Trophy, Menu, LogOut, X, TrendingUp } from 'lucide-react';

export default function Report({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [scans, setScans] = useState<Scan[]>([]);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, profile, signOut, isAdmin } = useAuth();

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  async function loadData() {
    try {
      const [scansResponse, quizResponse] = await Promise.all([
        supabase
          .from('scans')
          .select('*')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false })
          .limit(10),
        supabase
          .from('quiz_results')
          .select('*')
          .eq('user_id', user!.id)
          .order('completed_at', { ascending: false })
          .limit(5),
      ]);

      if (scansResponse.data) setScans(scansResponse.data);
      if (quizResponse.data) setQuizResults(quizResponse.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    onNavigate('login');
  }

  const totalScans = scans.length;
  const phishingDetected = scans.filter((s) => s.is_phishing).length;
  const averageQuizScore =
    quizResults.length > 0
      ? quizResults.reduce((acc, qr) => acc + (qr.score / qr.total_questions) * 100, 0) /
        quizResults.length
      : 0;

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
                className="px-4 py-2 text-gray-600 hover:text-gray-900 transition"
              >
                Quiz
              </button>
              <button
                onClick={() => onNavigate('report')}
                className="px-4 py-2 text-blue-600 font-medium border-b-2 border-blue-600"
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
                className="block w-full text-left px-4 py-2 text-gray-600"
              >
                Quiz
              </button>
              <button
                onClick={() => {
                  onNavigate('report');
                  setMenuOpen(false);
                }}
                className="block w-full text-left px-4 py-2 text-blue-600 font-medium"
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

      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">Your Activity Report</h2>
          <p className="text-lg text-gray-600">Track your scans and quiz performance</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">Loading your data...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-100 p-3 rounded-lg">
                    <Target className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total Scans</p>
                    <p className="text-3xl font-bold text-gray-900">{totalScans}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-4">
                  <div className="bg-red-100 p-3 rounded-lg">
                    <Shield className="w-8 h-8 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Threats Detected</p>
                    <p className="text-3xl font-bold text-gray-900">{phishingDetected}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-4">
                  <div className="bg-green-100 p-3 rounded-lg">
                    <Trophy className="w-8 h-8 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Avg Quiz Score</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {averageQuizScore.toFixed(0)}%
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-blue-600" />
                  Recent Scans
                </h3>

                {scans.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No scans yet</p>
                    <button
                      onClick={() => onNavigate('scan')}
                      className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Scan your first URL
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {scans.map((scan) => (
                      <div
                        key={scan.id}
                        className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition"
                      >
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <p className="text-sm font-mono text-gray-800 break-all flex-1">
                            {scan.url}
                          </p>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                              scan.is_phishing
                                ? 'bg-red-100 text-red-700'
                                : 'bg-green-100 text-green-700'
                            }`}
                          >
                            {scan.is_phishing ? 'Phishing' : 'Safe'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>Risk: {scan.confidence_score}%</span>
                          <span>{new Date(scan.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                  Quiz History
                </h3>

                {quizResults.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No quiz attempts yet</p>
                    <button
                      onClick={() => onNavigate('quiz')}
                      className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Take your first quiz
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {quizResults.map((result) => {
                      const percentage = (result.score / result.total_questions) * 100;
                      return (
                        <div
                          key={result.id}
                          className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-sm text-gray-600">
                              {new Date(result.completed_at).toLocaleDateString()}
                            </span>
                            <span className="text-lg font-bold text-blue-600">
                              {percentage.toFixed(0)}%
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                              <div
                                className="h-full bg-blue-600 transition-all"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600 whitespace-nowrap">
                              {result.score}/{result.total_questions}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
