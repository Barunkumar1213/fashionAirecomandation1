import React, { useState } from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
  MagnifyingGlassIcon, 
  HeartIcon, 
  EyeIcon,
  FunnelIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

const Explore = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    gender: '',
    occasion: '',
    style: '',
    bodyType: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  // Fetch public recommendations
  const { data: recommendations, isLoading } = useQuery(
    ['explore', filters],
    () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      return axios.get(`/api/explore?${params.toString()}`).then(res => res.data);
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  // Fetch trending recommendations
  const { data: trending } = useQuery(
    'trending',
    () => axios.get('/api/explore/trending?limit=6').then(res => res.data),
    {
      refetchOnWindowFocus: false,
    }
  );

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    try {
      const response = await axios.get(`/api/explore/search?q=${encodeURIComponent(searchQuery)}`);
      // Handle search results
      console.log('Search results:', response.data);
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: prev[filterType] === value ? '' : value
    }));
  };

  const filterOptions = {
    gender: ['male', 'female', 'unisex'],
    occasion: ['casual', 'work', 'party', 'date', 'formal', 'wedding', 'travel', 'gym'],
    style: ['casual', 'formal', 'party', 'streetwear', 'bohemian', 'minimalist', 'vintage', 'sporty'],
    bodyType: ['slim', 'athletic', 'curvy', 'plus-size', 'petite', 'tall']
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Explore Fashion Styles
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover trending outfit recommendations from our fashion community. 
            Get inspired by styles that match your preferences.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="card mb-8">
          <form onSubmit={handleSearch} className="flex gap-4 mb-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search styles, occasions, or trends..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <button type="submit" className="btn-primary">
              Search
            </button>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="btn-outline"
            >
              <FunnelIcon className="h-5 w-5 mr-2" />
              Filters
            </button>
          </form>

          {/* Filter Options */}
          {showFilters && (
            <div className="border-t pt-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {Object.entries(filterOptions).map(([filterType, options]) => (
                  <div key={filterType}>
                    <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
                      {filterType}
                    </label>
                    <div className="space-y-1">
                      {options.map((option) => (
                        <label key={option} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={filters[filterType] === option}
                            onChange={() => handleFilterChange(filterType, option)}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700 capitalize">{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Trending Section */}
        {trending && trending.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              🔥 Trending This Week
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trending.map((rec) => (
                <Link
                  key={rec._id}
                  to={`/recommendations/${rec._id}`}
                  className="group bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-200"
                >
                  <div className="aspect-w-16 aspect-h-9 bg-gradient-to-br from-yellow-100 to-orange-100 flex items-center justify-center">
                    <SparklesIcon className="h-12 w-12 text-orange-600" />
                  </div>
                  
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 capitalize">
                        {rec.occasion}
                      </span>
                      <div className="flex items-center text-red-500">
                        <HeartIcon className="h-4 w-4 mr-1" />
                        <span className="text-xs">{rec.likeCount}</span>
                      </div>
                    </div>
                    
                    <h3 className="font-medium text-gray-900 mb-1 group-hover:text-primary-600 transition-colors">
                      {rec.outfits?.[0]?.title || 'Trending Style'}
                    </h3>
                    
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      By {rec.user?.name}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500 capitalize">
                        {rec.stylePreference} style
                      </span>
                      <EyeIcon className="h-4 w-4 text-gray-400 group-hover:text-primary-600 transition-colors" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* All Recommendations */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Community Styles
          </h2>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 rounded-lg h-48 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : recommendations?.recommendations?.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.recommendations.map((rec) => (
                <Link
                  key={rec._id}
                  to={`/recommendations/${rec._id}`}
                  className="group bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-200"
                >
                  <div className="aspect-w-16 aspect-h-9 bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
                    <SparklesIcon className="h-12 w-12 text-primary-600" />
                  </div>
                  
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800 capitalize">
                        {rec.occasion}
                      </span>
                      <div className="flex items-center space-x-3 text-gray-500">
                        <div className="flex items-center">
                          <HeartIcon className="h-4 w-4 mr-1" />
                          <span className="text-xs">{rec.likes?.length || 0}</span>
                        </div>
                        <div className="flex items-center">
                          <EyeIcon className="h-4 w-4 mr-1" />
                          <span className="text-xs">{rec.saves?.length || 0}</span>
                        </div>
                      </div>
                    </div>
                    
                    <h3 className="font-medium text-gray-900 mb-1 group-hover:text-primary-600 transition-colors">
                      {rec.outfits?.[0]?.title || 'Style Recommendation'}
                    </h3>
                    
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      By {rec.user?.name}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500 capitalize">
                        {rec.stylePreference} • {rec.bodyType}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(rec.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <SparklesIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No styles found
              </h3>
              <p className="text-gray-600 mb-6">
                Try adjusting your filters or search terms
              </p>
              <button
                onClick={() => {
                  setFilters({ gender: '', occasion: '', style: '', bodyType: '' });
                  setSearchQuery('');
                }}
                className="btn-primary"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Explore;
