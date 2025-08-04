import React, { useState } from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import { 
  MagnifyingGlassIcon, 
  SparklesIcon, 
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  HeartIcon
} from '@heroicons/react/24/outline';

const AdminRecommendations = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('pending');

  // Fetch recommendations
  const { data: recommendations, isLoading, refetch } = useQuery(
    ['adminRecommendations', filter],
    () => axios.get(`/api/admin/recommendations?status=${filter}`).then(res => res.data),
    {
      refetchOnWindowFocus: false,
    }
  );

  const handleApproval = async (recommendationId, action) => {
    try {
      await axios.patch(`/api/admin/recommendations/${recommendationId}/approve`, { 
        approved: action === 'approve' 
      });
      refetch();
    } catch (error) {
      console.error('Error updating recommendation:', error);
    }
  };

  const filteredRecommendations = recommendations?.filter(rec => 
    rec.outfits?.[0]?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rec.user?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const getStatusBadge = (rec) => {
    if (rec.isPublic && rec.isApproved) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Approved</span>;
    } else if (rec.isPublic && !rec.isApproved) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Pending</span>;
    } else {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Private</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Content Moderation</h1>
          <p className="text-gray-600 mt-2">
            Review and approve public recommendations
          </p>
        </div>

        {/* Search and Filters */}
        <div className="card mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search recommendations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="pending">Pending Approval</option>
              <option value="approved">Approved</option>
              <option value="all">All Public</option>
            </select>
          </div>
        </div>

        {/* Recommendations Grid */}
        <div className="space-y-6">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse bg-white rounded-lg p-6">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                    </div>
                  </div>
                  <div className="h-20 bg-gray-200 rounded mb-4"></div>
                  <div className="flex space-x-2">
                    <div className="h-8 bg-gray-200 rounded w-20"></div>
                    <div className="h-8 bg-gray-200 rounded w-20"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredRecommendations.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {filteredRecommendations.map((rec) => (
                <div key={rec._id} className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <SparklesIcon className="h-6 w-6 text-primary-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {rec.outfits?.[0]?.title || 'Style Recommendation'}
                        </h3>
                        <p className="text-sm text-gray-600">
                          By {rec.user?.name} • {new Date(rec.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      {getStatusBadge(rec)}
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                        {rec.occasion}
                      </span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-gray-700 mb-2">
                      {rec.outfits?.[0]?.description || 'No description available'}
                    </p>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className="capitalize">Style: {rec.stylePreference}</span>
                      <span className="capitalize">Body Type: {rec.bodyType}</span>
                      <span className="capitalize">Skin Tone: {rec.skinTone}</span>
                    </div>
                  </div>

                  {/* Outfit Items Preview */}
                  {rec.outfits?.[0]?.items && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Outfit Items:</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {rec.outfits[0].items.slice(0, 4).map((item, index) => (
                          <div key={index} className="bg-gray-50 rounded-lg p-2">
                            <p className="text-xs font-medium text-gray-900 capitalize">{item.category}</p>
                            <p className="text-xs text-gray-600">{item.item}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center">
                        <EyeIcon className="h-4 w-4 mr-1" />
                        <span>{rec.saves?.length || 0} saves</span>
                      </div>
                      <div className="flex items-center">
                        <HeartIcon className="h-4 w-4 mr-1" />
                        <span>{rec.likes?.length || 0} likes</span>
                      </div>
                    </div>

                    {rec.isPublic && !rec.isApproved && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleApproval(rec._id, 'reject')}
                          className="inline-flex items-center px-3 py-1.5 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                          <XCircleIcon className="h-4 w-4 mr-1" />
                          Reject
                        </button>
                        <button
                          onClick={() => handleApproval(rec._id, 'approve')}
                          className="inline-flex items-center px-3 py-1.5 border border-green-300 text-sm font-medium rounded-md text-green-700 bg-white hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                        >
                          <CheckCircleIcon className="h-4 w-4 mr-1" />
                          Approve
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <SparklesIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No recommendations found
              </h3>
              <p className="text-gray-600">
                {filter === 'pending' 
                  ? 'No recommendations pending approval' 
                  : 'Try adjusting your search or filter criteria'
                }
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminRecommendations;
