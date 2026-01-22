import React from 'react';
import { ExternalLink, AlertTriangle, CheckCircle, HelpCircle } from 'lucide-react';

const NewsCard = ({ news, onReport, showDetails = false, showCacheIndicator = true }) => {
  const getClassificationIcon = (classification) => {
    switch (classification) {
      case 'real':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'fake':
        return <AlertTriangle className="h-5 w-5 text-red-600" />;
      default:
        return <HelpCircle className="h-5 w-5 text-yellow-600" />;
    }
  };

  const getClassificationBadge = (classification) => {
    const baseClasses = "classification-badge";
    switch (classification) {
      case 'real':
        return `${baseClasses} classification-real`;
      case 'fake':
        return `${baseClasses} classification-fake`;
      default:
        return `${baseClasses} classification-uncertain`;
    }
  };

  const getSourceBadge = (credibility) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-semibold";
    switch (credibility) {
      case 'trusted':
        return `${baseClasses} source-badge-trusted`;
      case 'medium':
        return `${baseClasses} source-badge-medium`;
      default:
        return `${baseClasses} source-badge-low`;
    }
  };

  const getTrustScoreColor = (score) => {
    if (score >= 70) return 'bg-green-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="card hover:shadow-lg transition-shadow duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-800 line-clamp-2 flex-1">
              {news.title}
            </h3>
            {showCacheIndicator && news.isCached && (
              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold flex items-center space-x-1 whitespace-nowrap">
                <span>⚡</span>
                <span>{news.cacheType === 'exact' ? 'Cached' : `${news.cacheSimilarity?.toFixed(0)}%`}</span>
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2 mb-2">
            {getClassificationIcon(news.aiAnalysis?.classification)}
            <span className={getClassificationBadge(news.aiAnalysis?.classification)}>
              {news.aiAnalysis?.classification?.toUpperCase() || 'UNKNOWN'}
            </span>
            <span className="text-sm text-gray-500">
              {news.aiAnalysis?.confidence}% confidence
            </span>
          </div>
        </div>
        {news.url && (
          <a
            href={news.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-600 hover:text-primary-700"
          >
            <ExternalLink className="h-5 w-5" />
          </a>
        )}
      </div>

      {showDetails && news.aiAnalysis?.explanation && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700">{news.aiAnalysis.explanation}</p>
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <span className={getSourceBadge(news.source?.credibility || 'medium')}>
            {news.source?.name || 'Unknown Source'}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">Trust Score:</span>
          <div className="flex items-center space-x-2">
            <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full ${getTrustScoreColor(news.trustScore)}`}
                style={{ width: `${news.trustScore}%` }}
              />
            </div>
            <span className="text-sm font-semibold">{news.trustScore}</span>
          </div>
        </div>
      </div>

      {showDetails && news.aiAnalysis?.suspiciousSentences?.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Suspicious Sentences:</h4>
          <ul className="space-y-2">
            {news.aiAnalysis.suspiciousSentences.map((item, index) => (
              <li key={index} className="text-sm text-gray-600 bg-yellow-50 p-2 rounded">
                <span className="font-medium">{item.sentence}</span>
                <p className="text-xs text-gray-500 mt-1">{item.reason}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {onReport && (
        <button
          onClick={() => onReport(news._id)}
          className="w-full btn-secondary text-sm"
        >
          Report as Suspicious
        </button>
      )}

      <div className="text-xs text-gray-500 mt-2">
        {new Date(news.createdAt).toLocaleDateString()}
      </div>
    </div>
  );
};

export default NewsCard;
