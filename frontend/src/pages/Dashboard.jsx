import React, { useState, useEffect } from 'react';
import { newsAPI } from '../services/api';
import NewsCard from '../components/NewsCard';
import { User, TrendingUp, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [myReports, setMyReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      window.location.href = '/';
      return;
    }
    fetchMyReports();
  }, []);

  const fetchMyReports = async () => {
    try {
      setLoading(true);
      // In a real app, you'd have an endpoint for user's reported news
      // For now, we'll show all news
      const response = await newsAPI.getDailyNews({ limit: 20 });
      if (response.success) {
        setMyReports(response.data);
      }
    } catch (error) {
      toast.error('Failed to fetch your reports');
    } finally {
      setLoading(false);
    }
  };

  const handleReport = async (newsId) => {
    try {
      await newsAPI.reportNews({ newsId });
      toast.success('News reported successfully');
      fetchMyReports();
    } catch (error) {
      toast.error('Failed to report news');
    }
  };

  if (!token) {
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="card">
        <div className="flex items-center space-x-4 mb-6">
          <User className="h-8 w-8 text-primary-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">My Dashboard</h1>
            <p className="text-gray-600">Track your news verifications and reports</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{myReports.length}</div>
            <div className="text-sm text-gray-600">Total Articles Viewed</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {myReports.filter(n => n.aiAnalysis?.classification === 'real').length}
            </div>
            <div className="text-sm text-gray-600">Verified Real</div>
          </div>
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-red-600">
              {myReports.filter(n => n.aiAnalysis?.classification === 'fake').length}
            </div>
            <div className="text-sm text-gray-600">Reported Fake</div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Verifications</h2>
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : myReports.length === 0 ? (
          <div className="card text-center py-12">
            <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No verifications yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myReports.map((item) => (
              <NewsCard
                key={item._id}
                news={item}
                onReport={handleReport}
                showDetails={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
