import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { 
  HeartIcon, 
  ShareIcon, 
  ArrowLeftIcon,
  SparklesIcon,
  EyeIcon,
  BookmarkIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

const RecommendationDetail = () => {
  const { id } = useParams();
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Fetch recommendation details
  const { data: recommendation, isLoading } = useQuery(
    ['recommendation', id],
    () => axios.get(`/api/recommendations/${id}`).then(res => res.data),
    {
      enabled: !!id,
      refetchOnWindowFocus: false,
    }
  );

  const handleLike = async () => {
    try {
      await axios.post(`/api/explore/${id}/like`);
      setIsLiked(!isLiked);
    } catch (error) {
      console.error('Error liking recommendation:', error);
    }
  };

  const handleSave = async () => {
    try {
      if (isSaved) {
        await axios.delete(`/api/users/save-outfit/${id}`);
      } else {
        await axios.post(`/api/users/save-outfit/${id}`);
      }
      setIsSaved(!isSaved);
    } catch (error) {
      console.error('Error saving recommendation:', error);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'AI Fashion Recommendation',
        text: 'Check out this amazing outfit recommendation!',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="bg-white rounded-lg p-6">
              <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="space-y-4">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!recommendation) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Recommendation not found
            </h1>
            <Link to="/recommendations" className="btn-primary">
              Back to Recommendations
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Link
            to="/recommendations"
            className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-4"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to Recommendations
          </Link>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 capitalize">
                {recommendation.occasion} Outfit Recommendations
              </h1>
              <p className="text-gray-600 mt-1">
                Generated on {new Date(recommendation.createdAt).toLocaleDateString()}
              </p>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={handleLike}
                className="flex items-center space-x-1 px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
              >
                {isLiked ? (
                  <HeartSolidIcon className="h-5 w-5 text-red-500" />
                ) : (
                  <HeartIcon className="h-5 w-5 text-gray-500" />
                )}
                <span className="text-sm">{recommendation.likes?.length || 0}</span>
              </button>
              
              <button
                onClick={handleSave}
                className="flex items-center space-x-1 px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
              >
                <BookmarkIcon className={`h-5 w-5 ${isSaved ? 'text-primary-600' : 'text-gray-500'}`} />
                <span className="text-sm">Save</span>
              </button>
              
              <button
                onClick={handleShare}
                className="flex items-center space-x-1 px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
              >
                <ShareIcon className="h-5 w-5 text-gray-500" />
                <span className="text-sm">Share</span>
              </button>
            </div>
          </div>
        </div>

        {/* Recommendation Details */}
        <div className="space-y-6">
          {recommendation.outfits?.map((outfit, index) => (
            <div key={index} className="card">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    {outfit.title}
                  </h2>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span className="capitalize">Style: {recommendation.stylePreference}</span>
                    <span className="capitalize">Body Type: {recommendation.bodyType}</span>
                    <span className="capitalize">Skin Tone: {recommendation.skinTone}</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <SparklesIcon className="h-5 w-5 text-primary-600" />
                  <span className="text-sm font-medium text-primary-600">
                    {outfit.confidence}% Match
                  </span>
                </div>
              </div>

              <p className="text-gray-700 mb-6">
                {outfit.description}
              </p>

              {/* Outfit Items */}
              {outfit.items && outfit.items.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-3">
                    Outfit Items
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {outfit.items.map((item, itemIndex) => (
                      <div key={itemIndex} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-2 h-2 bg-primary-600 rounded-full mt-2"></div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-900 capitalize">
                              {item.category}
                            </span>
                            {item.color && (
                              <span className="text-xs text-gray-500 capitalize">
                                {item.color}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-700">{item.item}</p>
                          {item.description && (
                            <p className="text-xs text-gray-600 mt-1">{item.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Style Notes */}
              {outfit.styleNotes && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-blue-900 mb-2">
                    💡 Styling Tips
                  </h4>
                  <p className="text-sm text-blue-800">{outfit.styleNotes}</p>
                </div>
              )}
            </div>
          ))}

          {/* AI Generation Info */}
          <div className="card bg-gray-50">
            <h3 className="text-lg font-medium text-gray-900 mb-3">
              AI Generation Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Model Used:</span>
                <p className="text-gray-600">{recommendation.metadata?.modelUsed || 'GPT-4'}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Generation Time:</span>
                <p className="text-gray-600">
                  {recommendation.metadata?.generationTime ? 
                    `${(recommendation.metadata.generationTime / 1000).toFixed(1)}s` : 
                    'N/A'
                  }
                </p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Version:</span>
                <p className="text-gray-600">{recommendation.metadata?.version || '1.0'}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button className="btn-primary flex-1">
              <SparklesIcon className="h-5 w-5 mr-2" />
              Regenerate Similar
            </button>
            
            <button className="btn-outline flex-1">
              <EyeIcon className="h-5 w-5 mr-2" />
              Make Public
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecommendationDetail;
