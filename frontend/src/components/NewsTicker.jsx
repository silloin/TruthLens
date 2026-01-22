import React, { useState, useEffect } from 'react';
import { newsAPI } from '../services/api';
import { ChevronRight } from 'lucide-react';

const NewsTicker = () => {
  const [news, setNews] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNews();
    // Refresh every 24 hours
    const interval = setInterval(fetchNews, 24 * 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto-rotate news every 5 seconds
  useEffect(() => {
    if (news.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % news.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [news]);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const response = await newsAPI.getDailyNews({ limit: 10 });
      if (response.success) {
        setNews(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch news:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || news.length === 0) {
    return null;
  }

  const currentNews = news[currentIndex];

  const getClassificationColor = (classification) => {
    switch (classification) {
      case 'real':
        return 'text-green-600';
      case 'fake':
        return 'text-red-600';
      default:
        return 'text-yellow-600';
    }
  };

  return (
    <div className="bg-primary-600 text-white py-2 sticky top-16 z-40 shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex items-center space-x-4">
          <span className="font-semibold text-sm whitespace-nowrap">LIVE NEWS:</span>
          <div className="flex-1 overflow-hidden">
            <div className="flex items-center space-x-2 animate-slide">
              <span className={`font-medium ${getClassificationColor(currentNews?.aiAnalysis?.classification)}`}>
                {currentNews?.aiAnalysis?.classification?.toUpperCase()}
              </span>
              <span className="truncate">{currentNews?.title}</span>
            </div>
          </div>
          <ChevronRight className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
};

export default NewsTicker;
