import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { detectPhishing } from '../utils/detectPhishing';
import { Shield, Search, AlertTriangle, CheckCircle, X, Menu, LogOut } from 'lucide-react';

type ScanResult = {
  url: string;
  isPhishing: boolean;
  confidenceScore: number;
  riskFactors: Array<{
    type: string;
    description: string;
    severity: 'low' | 'medium' | 'high';
  }>;
};

export default function Scan({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, profile, signOut, isAdmin } = useAuth();

  async function handleScan(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setResult(null);

    const detection = detectPhishing(url);

    if (user) {
      await supabase.from('scans').insert({
        user_id: user.id,
        url: url,
        is_phishing: detection.isPhishing,
        confidence_score: detection.confidenceScore,
        risk_factors: detection.riskFactors,
      });
    }

    setResult({
      url,
      isPhishing: detection.isPhishing,
      confidenceScore: detection.confidenceScore,
      riskFactors: detection.riskFactors,
    });

    setLoading(false);
  }

  async function handleSignOut() {
    await signOut();
    onNavigate('login');
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'low':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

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
                className="px-4 py-2 text-blue-600 font-medium border-b-2 border-blue-600"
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
                className="block w-full text-left px-4 py-2 text-blue-600 font-medium"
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
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Scan URL for Phishing</h2>
          <p className="text-lg text-gray-600">
            Enter a URL to check if it's safe or potentially dangerous
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <form onSubmit={handleScan} className="space-y-4">
            <div>
              <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                Website URL
              </label>
              <div className="flex gap-3">
                <input
                  id="url"
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  required
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loading ? (
                    <>Scanning...</>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      Scan
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {result && (
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-in fade-in duration-300">
            <div className="flex items-start gap-4 mb-6">
              <div
                className={`p-3 rounded-xl ${
                  result.isPhishing ? 'bg-red-100' : 'bg-green-100'
                }`}
              >
                {result.isPhishing ? (
                  <AlertTriangle className="w-8 h-8 text-red-600" />
                ) : (
                  <CheckCircle className="w-8 h-8 text-green-600" />
                )}
              </div>
              <div className="flex-1">
                <h3
                  className={`text-2xl font-bold mb-2 ${
                    result.isPhishing ? 'text-red-600' : 'text-green-600'
                  }`}
                >
                  {result.isPhishing ? 'Warning: Potential Phishing' : 'Safe URL'}
                </h3>
                <p className="text-gray-600 break-all">{result.url}</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Risk Score</span>
                <span className="text-2xl font-bold text-gray-900">
                  {result.confidenceScore.toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    result.confidenceScore >= 70
                      ? 'bg-red-500'
                      : result.confidenceScore >= 40
                      ? 'bg-orange-500'
                      : 'bg-green-500'
                  }`}
                  style={{ width: `${result.confidenceScore}%` }}
                ></div>
              </div>
            </div>

            {result.riskFactors.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Risk Factors</h4>
                <div className="space-y-3">
                  {result.riskFactors.map((factor, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${getSeverityColor(factor.severity)}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium capitalize">
                          {factor.type.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs uppercase font-bold">{factor.severity}</span>
                      </div>
                      <p className="text-sm">{factor.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
