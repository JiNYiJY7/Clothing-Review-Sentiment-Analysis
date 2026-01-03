
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Star, Info } from 'lucide-react';
import { dataStore } from '../services/dataStore';
import { Sentiment, Review } from '../types';

const Reviews: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);

  const currentSentiment = (searchParams.get('sentiment') as Sentiment) || Sentiment.ALL;
  const currentQuery = searchParams.get('q') || '';

  useEffect(() => {
    if (dataStore.getIsLoaded()) {
      setLoading(true);
      // Small timeout to simulate search
      setTimeout(() => {
        const results = dataStore.getReviews(currentSentiment, currentQuery, 50);
        setReviews(results);
        setLoading(false);
      }, 300);
    }
  }, [currentSentiment, currentQuery]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSearchParams({ sentiment: e.target.value, q: currentQuery });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchParams({ sentiment: currentSentiment, q: e.target.value });
  };

  if (!dataStore.getIsLoaded()) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-bold">Please Upload Data First</h2>
        <p className="text-slate-500 mt-2">Go to the upload page to import your reviews CSV.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search/Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search reviews by keyword (e.g. 'size', 'fabric', 'delivery')..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            value={currentQuery}
            onChange={handleSearchChange}
          />
        </div>
        <div className="flex items-center space-x-2 w-full md:w-auto">
          <Filter size={18} className="text-slate-400" />
          <select
            className="bg-slate-50 border border-slate-100 px-4 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 w-full"
            value={currentSentiment}
            onChange={handleFilterChange}
          >
            <option value={Sentiment.ALL}>All Sentiments</option>
            <option value={Sentiment.POSITIVE}>Positive Only</option>
            <option value={Sentiment.NEUTRAL}>Neutral Only</option>
            <option value={Sentiment.NEGATIVE}>Negative Only</option>
          </select>
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 py-12 text-center text-slate-400">Loading results...</div>
        ) : reviews.length > 0 ? (
          reviews.map((rev) => (
            <div key={rev.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      size={14} 
                      className={i < rev.rating ? "text-yellow-400 fill-yellow-400" : "text-slate-200"} 
                    />
                  ))}
                  <span className="text-xs font-bold text-slate-400 ml-2">({rev.rating}/5)</span>
                </div>
                <div className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  rev.sentiment === Sentiment.POSITIVE ? 'bg-green-100 text-green-700' :
                  rev.sentiment === Sentiment.NEGATIVE ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {rev.sentiment}
                </div>
              </div>
              <h4 className="font-bold text-slate-800 mb-2 truncate">{rev.title}</h4>
              <p className="text-slate-600 text-sm line-clamp-3 mb-4 leading-relaxed italic">
                "{rev.text}"
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <div className="text-[10px] text-slate-400 space-x-3">
                  <span>Age: {rev.age}</span>
                  <span>•</span>
                  <span>Dept: {rev.department}</span>
                  <span>•</span>
                  <span>Class: {rev.className}</span>
                </div>
                <div className="flex items-center text-[10px] text-slate-400">
                  <Info size={12} className="mr-1" />
                  {rev.positiveFeedbackCount} Likes
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-2 py-12 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
            No reviews match your filter.
          </div>
        )}
      </div>
      
      {reviews.length > 0 && (
        <p className="text-center text-slate-400 text-xs py-4">
          Showing top {reviews.length} relevant results.
        </p>
      )}
    </div>
  );
};

export default Reviews;
