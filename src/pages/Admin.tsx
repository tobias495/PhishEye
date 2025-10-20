import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Profile, Scan, ReportedUrl } from '../lib/supabaseClient';
import { Shield, Users, Activity, Flag, Menu, LogOut, X, CheckCircle, XCircle } from 'lucide-react';

export default function Admin({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [users, setUsers] = useState<Profile[]>([]);
  const [scans, setScans] = useState<Scan[]>([]);
  const [reports, setReports] = useState<ReportedUrl[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const { profile, signOut, isAdmin } = useAuth();

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin]);

  async function loadAdminData() {
    try {
      const [usersResponse, scansResponse, reportsResponse] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('scans').select('*').order('created_at', { ascending: false }).limit(20),
        supabase.from('reported_urls').select('*').order('created_at', { ascending: false }),
      ]);

      if (usersResponse.data) setUsers(usersResponse.data);
      if (scansResponse.data) setScans(scansResponse.data);
      if (reportsResponse.data) setReports(reportsResponse.data);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateReportStatus(reportId: string, status: string) {
    try {
      await supabase
        .from('reported_urls')
        .update({ status, reviewed_at: new Date().toISOString() })
        .eq('id', reportId);

      setReports(reports.map((r) => (r.id === reportId ? { ...r, status, reviewed_at: new Date().toISOString() } : r)));
    } catch (error) {
      console.error('Error updating report status:', error);
    }
  }

  async function handleSignOut() {
    await signOut();
    onNavigate('login');
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md">
          <div className="bg-red-100 p-4 rounded-full inline-block mb-4">
            <XCircle className="w-12 h-12 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-6">You need admin privileges to access this page.</p>
          <button
            onClick={() => onNavigate('scan')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const totalUsers = users.length;
  const totalScans = scans.length;
  const pendingReports = reports.filter((r) => r.status === 'pending').length;
  const phishingDetected = scans.filter((s) => s.is_phishing).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">PhishEye Admin</h1>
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
                className="px-4 py-2 text-gray-600 hover:text-gray-900 transition"
              >
                Reports
              </button>
              <button
                onClick={() => onNavigate('admin')}
                className="px-4 py-2 text-blue-600 font-medium border-b-2 border-blue-600"
              >
                Admin
              </button>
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
                className="block w-full text-left px-4 py-2 text-gray-600"
              >
                Reports
              </button>
              <button
                onClick={() => {
                  onNavigate('admin');
                  setMenuOpen(false);
                }}
                className="block w-full text-left px-4 py-2 text-blue-600 font-medium"
              >
                Admin
              </button>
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

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h2>
          <p className="text-lg text-gray-600">Manage users, scans, and reports</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">Loading admin data...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-100 p-3 rounded-lg">
                    <Users className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total Users</p>
                    <p className="text-3xl font-bold text-gray-900">{totalUsers}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-4">
                  <div className="bg-green-100 p-3 rounded-lg">
                    <Activity className="w-8 h-8 text-green-600" />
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
                    <p className="text-sm text-gray-600 mb-1">Threats Found</p>
                    <p className="text-3xl font-bold text-gray-900">{phishingDetected}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-4">
                  <div className="bg-orange-100 p-3 rounded-lg">
                    <Flag className="w-8 h-8 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Pending Reports</p>
                    <p className="text-3xl font-bold text-gray-900">{pendingReports}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Users</h3>
                <div className="space-y-3">
                  {users.slice(0, 10).map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-gray-900">{user.email}</p>
                        <p className="text-sm text-gray-500">
                          Joined {new Date(user.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          user.role === 'admin'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {user.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Reported URLs</h3>
                {reports.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No reports yet</div>
                ) : (
                  <div className="space-y-3">
                    {reports.map((report) => (
                      <div key={report.id} className="p-4 border border-gray-200 rounded-lg">
                        <div className="mb-3">
                          <p className="text-sm font-mono text-gray-800 break-all mb-2">
                            {report.url}
                          </p>
                          <p className="text-sm text-gray-600">{report.report_reason}</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            {new Date(report.created_at).toLocaleDateString()}
                          </span>
                          {report.status === 'pending' ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleUpdateReportStatus(report.id, 'reviewed')}
                                className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-lg hover:bg-green-200 transition flex items-center gap-1"
                              >
                                <CheckCircle className="w-3 h-3" />
                                Approve
                              </button>
                              <button
                                onClick={() => handleUpdateReportStatus(report.id, 'rejected')}
                                className="px-3 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-lg hover:bg-red-200 transition flex items-center gap-1"
                              >
                                <XCircle className="w-3 h-3" />
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${
                                report.status === 'reviewed'
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {report.status}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Scans</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        URL
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Risk Score
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {scans.map((scan) => (
                      <tr key={scan.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900 font-mono truncate max-w-xs">
                          {scan.url}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              scan.is_phishing
                                ? 'bg-red-100 text-red-700'
                                : 'bg-green-100 text-green-700'
                            }`}
                          >
                            {scan.is_phishing ? 'Phishing' : 'Safe'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {scan.confidence_score}%
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {new Date(scan.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
