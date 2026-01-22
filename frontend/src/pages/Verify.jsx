import React, { useState } from 'react';
import { newsAPI } from '../services/api';
import NewsCard from '../components/NewsCard';
import { Shield, Loader, FileText, Link as LinkIcon } from 'lucide-react';
import toast from 'react-hot-toast';

const Verify = () => {
  const [inputType, setInputType] = useState('text'); // 'text' or 'url'
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showExplanation, setShowExplanation] = useState(true);

  const handleVerify = async (e) => {
    e.preventDefault();
    
    if (inputType === 'text' && text.trim().length < 50) {
      toast.error('Text must be at least 50 characters');
      return;
    }
    
    if (inputType === 'url' && !url.trim()) {
      toast.error('Please enter a valid URL');
      return;
    }

    try {
      setLoading(true);
      setResult(null);
      
      const data = inputType === 'text' ? { text } : { url };
      const response = await newsAPI.verifyNews(data);
      
      if (response.success) {
        setResult(response.data);
        if (response.data.isCached) {
          toast.success(
            `Result from cache (${response.data.cacheType === 'exact' ? 'Exact match' : `${response.data.cacheSimilarity?.toFixed(1)}% similar`})`,
            { icon: '⚡' }
          );
        } else {
          toast.success('News analyzed successfully');
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to verify news');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <Shield className="h-12 w-12 text-primary-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Verify News</h1>
        <p className="text-gray-600">
          Paste news text or URL to analyze with AI-powered fake news detection
        </p>
      </div>

      {/* Input Form */}
      <div className="card">
        <div className="mb-4">
          <div className="flex space-x-2 mb-4">
            <button
              onClick={() => setInputType('text')}
              className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                inputType === 'text'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              <FileText className="h-5 w-5 inline mr-2" />
              Paste Text
            </button>
            <button
              onClick={() => setInputType('url')}
              className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                inputType === 'url'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              <LinkIcon className="h-5 w-5 inline mr-2" />
              Enter URL
            </button>
          </div>

          <form onSubmit={handleVerify}>
            {inputType === 'text' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  News Content
                </label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste the news article text here (minimum 50 characters)..."
                  className="input-field min-h-[200px]"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  {text.length} characters (minimum 50 required)
                </p>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  News URL
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/news-article"
                  className="input-field"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary mt-4 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader className="h-5 w-5 inline animate-spin mr-2" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Shield className="h-5 w-5 inline mr-2" />
                  Verify News
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <h2 className="text-2xl font-bold text-gray-800">Analysis Results</h2>
                {result.isCached && (
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold flex items-center space-x-1">
                    <span>⚡</span>
                    <span>Cached ({result.cacheType === 'exact' ? 'Exact' : `${result.cacheSimilarity?.toFixed(0)}%`})</span>
                  </span>
                )}
              </div>
              <button
                onClick={() => setShowExplanation(!showExplanation)}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                {showExplanation ? 'Hide' : 'Show'} Explanation
              </button>
            </div>

            <NewsCard
              news={{
                _id: result.newsId,
                title: result.title,
                url: result.url,
                source: result.source,
                aiAnalysis: {
                  classification: result.classification,
                  confidence: result.confidence,
                  explanation: result.explanation,
                  suspiciousSentences: result.suspiciousSentences,
                },
                trustScore: result.trustScore,
                createdAt: result.createdAt,
              }}
              showDetails={showExplanation}
            />
          </div>

          {/* Trust Score Visualization */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Trust Score Breakdown</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600">Overall Trust Score</span>
                  <span className="text-lg font-bold">{result.trustScore}/100</span>
                </div>
                <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      result.trustScore >= 70
                        ? 'bg-green-500'
                        : result.trustScore >= 40
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${result.trustScore}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary-600">
                    {result.confidence}%
                  </div>
                  <div className="text-xs text-gray-600">AI Confidence</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {result.source?.credibility === 'trusted' ? 'High' : 
                     result.source?.credibility === 'medium' ? 'Med' : 'Low'}
                  </div>
                  <div className="text-xs text-gray-600">Source Credibility</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {result.classification?.toUpperCase()}
                  </div>
                  <div className="text-xs text-gray-600">Classification</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Verify;
