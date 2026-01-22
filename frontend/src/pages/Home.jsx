import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { newsAPI } from '../services/api';
import NewsCard from '../components/NewsCard';
import { Search, Shield, TrendingUp, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Home = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchNews();
  }, [filter]);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const params = { limit: 20 };
      if (filter !== 'all') {
        params.classification = filter;
      }
      const response = await newsAPI.getDailyNews(params);
      if (response.success) {
        setNews(response.data);
      }
    } catch (error) {
      toast.error('Failed to fetch news');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      fetchNews();
      return;
    }

    try {
      setLoading(true);
      const response = await newsAPI.searchNews({ q: searchQuery });
      if (response.success) {
        setNews(response.data);
      }
    } catch (error) {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReport = async (newsId) => {
    // No authentication required - anonymous reporting
    try {
      await newsAPI.reportNews({ newsId });
      toast.success('News reported successfully');
      fetchNews(); // Refresh to update report count
    } catch (error) {
      toast.error('Failed to report news');
    }
  };

  const stats = {
    total: news.length,
    real: news.filter(n => n.aiAnalysis?.classification === 'real').length,
    fake: news.filter(n => n.aiAnalysis?.classification === 'fake').length,
    uncertain: news.filter(n => n.aiAnalysis?.classification === 'uncertain').length,
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center py-12">
        <div className="flex justify-center mb-4">
          <Shield className="h-16 w-16 text-primary-600" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
          TruthLens
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          AI-Powered News Verification Platform
        </p>
        <Link to="/verify" className="btn-primary text-lg px-8 py-3">
          Verify News Now
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <div className="text-3xl font-bold text-gray-800">{stats.total}</div>
          <div className="text-sm text-gray-600">Total Articles</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-green-600">{stats.real}</div>
          <div className="text-sm text-gray-600">Verified Real</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-red-600">{stats.fake}</div>
          <div className="text-sm text-gray-600">Detected Fake</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-yellow-600">{stats.uncertain}</div>
          <div className="text-sm text-gray-600">Uncertain</div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="card">
        <form onSubmit={handleSearch} className="mb-4">
          <div className="flex space-x-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search news..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <button type="submit" className="btn-primary">
              Search
            </button>
          </div>
        </form>

        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('real')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'real' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            Real
          </button>
          <button
            onClick={() => setFilter('fake')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'fake' ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            Fake
          </button>
          <button
            onClick={() => setFilter('uncertain')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'uncertain' ? 'bg-yellow-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            Uncertain
          </button>
        </div>
      </div>

      {/* News Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading news...</p>
        </div>
      ) : news.length === 0 ? (
        <div className="card text-center py-12">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No news found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map((item) => (
            <NewsCard
              key={item._id}
              news={item}
              onReport={handleReport}
              showDetails={false}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
