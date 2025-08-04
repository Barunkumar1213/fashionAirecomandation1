import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useQuery } from 'react-query';
import axios from 'axios';
import { useDropzone } from 'react-dropzone';
import {
  SparklesIcon,
  HeartIcon,
  EyeIcon,
  PlusIcon,
  ArrowTrendingUpIcon,
  UserGroupIcon,
  ChartBarIcon,
  PhotoIcon,
  CloudArrowUpIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [selectedOccasion, setSelectedOccasion] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  // Fetch user stats
  const { data: stats, isLoading: statsLoading } = useQuery(
    'userStats',
    () => axios.get('/api/users/stats').then(res => res.data),
    {
      refetchOnWindowFocus: false,
    }
  );

  // Fetch recent recommendations
  const { data: recentRecommendations, isLoading: recommendationsLoading } = useQuery(
    'recentRecommendations',
    () => axios.get('/api/recommendations/history?limit=3').then(res => res.data),
    {
      refetchOnWindowFocus: false,
    }
  );

  // Fetch trending recommendations
  const { data: trendingRecommendations, isLoading: trendingLoading } = useQuery(
    'trendingRecommendations',
    () => axios.get('/api/explore/trending?limit=3').then(res => res.data),
    {
      refetchOnWindowFocus: false,
    }
  );

  const occasions = [
    { value: 'casual', label: 'Casual', icon: '👕' },
    { value: 'work', label: 'Work', icon: '💼' },
    { value: 'party', label: 'Party', icon: '🎉' },
    { value: 'date', label: 'Date', icon: '💕' },
    { value: 'formal', label: 'Formal', icon: '🤵' },
    { value: 'wedding', label: 'Wedding', icon: '💒' },
    { value: 'travel', label: 'Travel', icon: '✈️' },
    { value: 'gym', label: 'Gym', icon: '💪' }
  ];

  const handleQuickRecommendation = async (occasion) => {
    if (!user.profile.bodyType || !user.profile.skinTone) {
      toast.error('Please complete your profile first');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await axios.post('/api/recommendations/generate', {
        occasion,
        bodyType: user.profile.bodyType,
        skinTone: user.profile.skinTone,
        stylePreference: user.profile.stylePreferences[0] || 'casual'
      });

      toast.success('New recommendations generated!');
      // Redirect to the new recommendation
      window.location.href = `/recommendations/${response.data.recommendation._id}`;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to generate recommendations';
      toast.error(message);
    } finally {
      setIsGenerating(false);
    }
  };

  // Image upload handlers
  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target.result);
    };
    reader.readAsDataURL(file);

    // Upload to server
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await axios.post('/api/users/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setUploadedImage(response.data.avatarUrl);
      toast.success('Image uploaded successfully!');
    } catch (error) {
      console.error('Upload error:', error);
      const message = error.response?.data?.message || 'Failed to upload image';
      toast.error(message);
      setImagePreview(null);
    } finally {
      setIsUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    multiple: false,
    maxSize: 5 * 1024 * 1024 // 5MB
  });

  const handleGenerateFromImage = async () => {
    if (!uploadedImage) {
      toast.error('Please upload an image first');
      return;
    }

    if (!selectedOccasion) {
      toast.error('Please select an occasion');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await axios.post('/api/recommendations/generate-from-image', {
        imageUrl: uploadedImage,
        occasion: selectedOccasion,
        bodyType: user.profile.bodyType,
        skinTone: user.profile.skinTone,
        stylePreference: user.profile.stylePreferences[0] || 'casual'
      });

      toast.success('AI recommendations generated from your image!');
      window.location.href = `/recommendations/${response.data.recommendation._id}`;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to generate recommendations from image';
      toast.error(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const isProfileComplete = user?.profile?.bodyType && user?.profile?.skinTone && user?.profile?.stylePreferences?.length > 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-gray-600 mt-2">
            Ready to discover your perfect style for today?
          </p>
        </div>

        {/* Profile Completion Alert */}
        {!isProfileComplete && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
            <div className="flex">
              <div className="flex-shrink-0">
                <SparklesIcon className="h-5 w-5 text-yellow-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Complete your profile for better recommendations
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>
                    Add your body type, skin tone, and style preferences to get personalized outfit suggestions.
                  </p>
                </div>
                <div className="mt-4">
                  <Link
                    to="/profile"
                    className="bg-yellow-100 text-yellow-800 px-3 py-2 rounded-md text-sm font-medium hover:bg-yellow-200 transition-colors"
                  >
                    Complete Profile
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <SparklesIcon className="h-8 w-8 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Recommendations</p>
                <p className="text-2xl font-bold text-gray-900">
                  {statsLoading ? '...' : stats?.totalRecommendations || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <HeartIcon className="h-8 w-8 text-red-500" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Saved Outfits</p>
                <p className="text-2xl font-bold text-gray-900">
                  {statsLoading ? '...' : stats?.savedOutfits || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UserGroupIcon className="h-8 w-8 text-blue-500" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Public Shares</p>
                <p className="text-2xl font-bold text-gray-900">
                  {statsLoading ? '...' : stats?.publicRecommendations || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ChartBarIcon className="h-8 w-8 text-green-500" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  {user?.subscription?.type === 'premium' ? 'Premium' : 'Daily Limit'}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {user?.subscription?.type === 'premium' ? '∞' : 
                    `${Math.max(0, 1 - (stats?.usage?.dailyRecommendations || 0))}/1`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Generate Recommendation */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Quick Recommendation
            </h2>
            <p className="text-gray-600 mb-6">
              Get instant outfit suggestions for any occasion
            </p>
            
            <div className="grid grid-cols-2 gap-3 mb-6">
              {occasions.slice(0, 6).map((occasion) => (
                <button
                  key={occasion.value}
                  onClick={() => handleQuickRecommendation(occasion.value)}
                  disabled={isGenerating || !isProfileComplete}
                  className="flex items-center p-3 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="text-2xl mr-3">{occasion.icon}</span>
                  <span className="text-sm font-medium text-gray-700">{occasion.label}</span>
                </button>
              ))}
            </div>

            <Link
              to="/recommendations"
              className="w-full btn-primary text-center block"
            >
              <PlusIcon className="h-5 w-5 inline mr-2" />
              Create Custom Recommendation
            </Link>
          </div>

          {/* Upload Photo */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Photo Analysis
            </h2>
            <p className="text-gray-600 mb-6">
              Upload your photo for AI-powered style recommendations
            </p>
            
            {/* Drag and Drop Area */}
            <div 
              {...getRootProps()} 
              className={`border-2 border-dashed rounded-lg p-8 text-center mb-6 cursor-pointer transition-colors ${
                isDragActive 
                  ? 'border-primary-400 bg-primary-50' 
                  : imagePreview 
                  ? 'border-green-400 bg-green-50'
                  : 'border-gray-300 hover:border-primary-300 hover:bg-gray-50'
              }`}
            >
              <input {...getInputProps()} />
              
              {isUploading ? (
                <div className="flex flex-col items-center">
                  <div className="loading-spinner mb-4"></div>
                  <p className="text-sm text-gray-600">Uploading image...</p>
                </div>
              ) : imagePreview ? (
                <div className="flex flex-col items-center">
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    className="w-32 h-32 object-cover rounded-lg mb-4"
                  />
                  <p className="text-sm text-green-600 mb-2">✓ Image uploaded successfully!</p>
                  <p className="text-xs text-gray-500">Click or drag to replace</p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  {isDragActive ? (
                    <CloudArrowUpIcon className="h-12 w-12 text-primary-400 mx-auto mb-4" />
                  ) : (
                    <PhotoIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  )}
                  <p className="text-sm text-gray-600 mb-2">
                    {isDragActive ? 'Drop your image here' : 'Drag & drop an image, or click to select'}
                  </p>
                  <p className="text-xs text-gray-500">
                    PNG, JPG, GIF up to 5MB
                  </p>
                </div>
              )}
            </div>

            {/* Occasion Selection for Image Analysis */}
            {uploadedImage && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Select occasion for AI analysis:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'casual', label: 'Casual', icon: '👕' },
                    { value: 'work', label: 'Work', icon: '💼' },
                    { value: 'party', label: 'Party', icon: '🎉' },
                    { value: 'formal', label: 'Formal', icon: '🤵' }
                  ].map((occasion) => (
                    <button
                      key={occasion.value}
                      onClick={() => setSelectedOccasion(occasion.value)}
                      className={`p-2 text-sm rounded-lg border transition-colors ${
                        selectedOccasion === occasion.value
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-primary-300'
                      }`}
                    >
                      <span className="mr-2">{occasion.icon}</span>
                      {occasion.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Generate Button */}
            {uploadedImage ? (
              <button
                onClick={handleGenerateFromImage}
                disabled={!selectedOccasion || isGenerating}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <div className="loading-spinner mr-2"></div>
                ) : (
                  <SparklesIcon className="h-5 w-5 inline mr-2" />
                )}
                Generate AI Recommendations
              </button>
            ) : (
              <div className="text-center">
                <p className="text-sm text-gray-500">
                  Upload an image to get started with AI-powered style analysis
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Recommendations */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Recent Recommendations
              </h2>
              <Link
                to="/recommendations"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>

            {recommendationsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex space-x-4">
                      <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentRecommendations?.recommendations?.length > 0 ? (
              <div className="space-y-4">
                {recentRecommendations.recommendations.map((rec) => (
                  <Link
                    key={rec._id}
                    to={`/recommendations/${rec._id}`}
                    className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-lg flex items-center justify-center">
                      <SparklesIcon className="h-8 w-8 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 capitalize">
                        {rec.occasion} Outfit
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(rec.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <EyeIcon className="h-5 w-5 text-gray-400" />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <SparklesIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No recommendations yet</p>
                <p className="text-sm text-gray-400 mt-1">
                  Create your first outfit recommendation above
                </p>
              </div>
            )}
          </div>

          {/* Trending Styles */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Trending Styles
              </h2>
              <Link
                to="/explore"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                Explore More
              </Link>
            </div>

            {trendingLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex space-x-4">
                      <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : trendingRecommendations?.length > 0 ? (
              <div className="space-y-4">
                {trendingRecommendations.map((rec) => (
                  <Link
                    key={rec._id}
                    to={`/recommendations/${rec._id}`}
                    className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-16 h-16 bg-gradient-to-br from-yellow-100 to-orange-100 rounded-lg flex items-center justify-center">
                      <ArrowTrendingUpIcon className="h-8 w-8 text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 capitalize">
                        {rec.occasion} Style
                      </p>
                      <p className="text-sm text-gray-500">
                        {rec.likeCount} likes • by {rec.user?.name}
                      </p>
                    </div>
                    <HeartIcon className="h-5 w-5 text-red-400" />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <ArrowTrendingUpIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No trending styles yet</p>
                <p className="text-sm text-gray-400 mt-1">
                  Check back later for popular looks
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
