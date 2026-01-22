import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { BarChart3, TrendingUp, AlertCircle, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      window.location.href = '/';
      return;
    }
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getDashboardStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      toast.error('Failed to fetch admin stats. You may not have admin access.');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return null;
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="card text-center py-12">
        <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">Unable to load admin dashboard</p>
      </div>
    );
  }

  const { overview, mostReported, sourceStats, trends } = stats;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="card">
        <div className="flex items-center space-x-4 mb-6">
          <BarChart3 className="h-8 w-8 text-primary-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
            <p className="text-gray-600">Platform analytics and insights</p>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{overview.totalArticles}</div>
            <div className="text-sm text-gray-600">Total Articles</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{overview.realCount}</div>
            <div className="text-sm text-gray-600">Real News</div>
          </div>
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{overview.fakeCount}</div>
            <div className="text-sm text-gray-600">Fake News</div>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">{overview.uncertainCount}</div>
            <div className="text-sm text-gray-600">Uncertain</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{Math.round(overview.avgTrustScore)}</div>
            <div className="text-sm text-gray-600">Average Trust Score</div>
          </div>
          <div className="bg-indigo-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-indigo-600">{overview.recentArticles}</div>
            <div className="text-sm text-gray-600">Articles (Last 24h)</div>
          </div>
        </div>
      </div>

      {/* Most Reported News */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Most Reported News</h2>
        <div className="space-y-3">
          {mostReported.length === 0 ? (
            <p className="text-gray-600">No reported news yet</p>
          ) : (
            mostReported.map((news, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{news.title}</p>
                  <p className="text-sm text-gray-600">
                    {news.aiAnalysis?.classification} • {news.trustScore} trust score
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-red-600">{news.reportCount}</div>
                  <div className="text-xs text-gray-600">reports</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Source Statistics */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Source Statistics</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Source</th>
                <th className="text-left py-2">Credibility</th>
                <th className="text-left py-2">Articles</th>
                <th className="text-left py-2">Real</th>
                <th className="text-left py-2">Fake</th>
                <th className="text-left py-2">Avg Trust</th>
              </tr>
            </thead>
            <tbody>
              {sourceStats.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-gray-600">
                    No source data available
                  </td>
                </tr>
              ) : (
                sourceStats.map((source, index) => (
                  <tr key={index} className="border-b">
                    <td className="py-2 font-medium">{source.name}</td>
                    <td className="py-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        source.credibility === 'trusted' ? 'bg-green-100 text-green-800' :
                        source.credibility === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {source.credibility}
                      </span>
                    </td>
                    <td className="py-2">{source.totalArticles}</td>
                    <td className="py-2 text-green-600">{source.realCount}</td>
                    <td className="py-2 text-red-600">{source.fakeCount}</td>
                    <td className="py-2">{Math.round(source.averageTrustScore)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Trends */}
      {trends.dailyStats && trends.dailyStats.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-800 mb-4">7-Day Trends</h2>
          <div className="space-y-2">
            {trends.dailyStats.map((day, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-800">{day._id}</p>
                  <p className="text-sm text-gray-600">{day.count} articles</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">
                    Avg Confidence: {Math.round(day.avgConfidence)}%
                  </p>
                  <p className="text-sm text-gray-600">
                    Avg Trust: {Math.round(day.avgTrustScore)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
