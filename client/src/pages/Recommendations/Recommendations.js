import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import API_BASE_URL from '../../config/api';
import { 
  SparklesIcon, 
  PlusIcon, 
  EyeIcon, 
  HeartIcon,
  CameraIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';

const Recommendations = () => {
  const [selectedOccasion, setSelectedOccasion] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Fetch recommendations history
  const { data: recommendations, isLoading } = useQuery(
    'recommendations',
    () => axios.get(`${API_BASE_URL}/api/recommendations/history`).then(res => res.data),
    {
      refetchOnWindowFocus: false,
    }
  );

  const occasions = [
    { value: 'casual', label: 'Casual', icon: '👕', color: 'bg-blue-100 text-blue-800' },
    { value: 'work', label: 'Work', icon: '💼', color: 'bg-gray-100 text-gray-800' },
    { value: 'party', label: 'Party', icon: '🎉', color: 'bg-purple-100 text-purple-800' },
    { value: 'date', label: 'Date', icon: '💕', color: 'bg-pink-100 text-pink-800' },
    { value: 'formal', label: 'Formal', icon: '🤵', color: 'bg-indigo-100 text-indigo-800' },
    { value: 'wedding', label: 'Wedding', icon: '💒', color: 'bg-rose-100 text-rose-800' },
    { value: 'travel', label: 'Travel', icon: '✈️', color: 'bg-green-100 text-green-800' },
    { value: 'gym', label: 'Gym', icon: '💪', color: 'bg-orange-100 text-orange-800' }
  ];

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  const handleGenerateRecommendation = async () => {
    if (!selectedOccasion) {
      alert('Please select an occasion');
      return;
    }

    setIsGenerating(true);
    try {
      const formData = new FormData();
      formData.append('occasion', selectedOccasion);
      
      if (selectedImage) {
        formData.append('photo', selectedImage);
      }
      
      const response = await axios.post(`${API_BASE_URL}/api/recommendations/generate`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        withCredentials: true,
      });
      
      // Redirect to the new recommendation
      window.location.href = `/recommendations/${response.data.recommendation._id}`;
    } catch (error) {
      console.error('Error generating recommendation:', error);
      alert('Failed to generate recommendation');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">AI Recommendations</h1>
          <p className="text-gray-600 mt-2">
            Generate personalized outfit recommendations for any occasion
          </p>
        </div>

        {/* Generate New Recommendation */}
        <div className="card mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Generate New Recommendation
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {occasions.map((occasion) => (
              <button
                key={occasion.value}
                onClick={() => setSelectedOccasion(occasion.value)}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                  selectedOccasion === occasion.value
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-primary-300'
                }`}
              >
                <div className="text-2xl mb-2">{occasion.icon}</div>
                <div className="text-sm font-medium text-gray-900">{occasion.label}</div>
              </button>
            ))}
          </div>

          {/* Image Upload Section */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-3">
              Upload Your Photo (Optional)
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Upload a photo of yourself for more personalized AI recommendations based on your body type, style, and preferences.
            </p>
            
            {!imagePreview ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />
                <label htmlFor="image-upload" className="cursor-pointer">
                  <CameraIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <div className="text-sm text-gray-600">
                    <span className="font-medium text-primary-600 hover:text-primary-500">
                      Click to upload
                    </span>
                    {' '}or drag and drop
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    PNG, JPG, GIF up to 10MB
                  </p>
                </label>
              </div>
            ) : (
              <div className="relative inline-block">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="h-32 w-32 object-cover rounded-lg border border-gray-200"
                />
                <button
                  onClick={removeImage}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleGenerateRecommendation}
              disabled={!selectedOccasion || isGenerating}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex-1"
            >
              {isGenerating ? (
                <div className="loading-spinner mr-2"></div>
              ) : (
                <SparklesIcon className="h-5 w-5 mr-2" />
              )}
              {selectedImage ? 'Generate AI Recommendation with Photo' : 'Generate AI Recommendation'}
            </button>
            
            <button className="btn-outline">
              <CameraIcon className="h-5 w-5 mr-2" />
              Upload Photo
            </button>
          </div>
        </div>

        {/* Recommendations History */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Your Recommendations
            </h2>
            <span className="text-sm text-gray-500">
              {recommendations?.total || 0} total recommendations
            </span>
          </div>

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
              {recommendations.recommendations.map((rec) => {
                const occasion = occasions.find(o => o.value === rec.occasion);
                return (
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
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${occasion?.color || 'bg-gray-100 text-gray-800'}`}>
                          {occasion?.icon} {occasion?.label || rec.occasion}
                        </span>
                        <div className="flex items-center text-gray-500">
                          <CalendarIcon className="h-4 w-4 mr-1" />
                          <span className="text-xs">
                            {new Date(rec.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      <h3 className="font-medium text-gray-900 mb-1 group-hover:text-primary-600 transition-colors">
                        {rec.outfits?.[0]?.title || 'Style Recommendation'}
                      </h3>
                      
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {rec.outfits?.[0]?.description || 'AI-generated outfit recommendation'}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 text-xs text-gray-500">
                          <span>{rec.outfits?.length || 0} outfits</span>
                          {rec.isPublic && (
                            <span className="inline-flex items-center">
                              <HeartIcon className="h-3 w-3 mr-1" />
                              {rec.likes?.length || 0}
                            </span>
                          )}
                        </div>
                        
                        <EyeIcon className="h-4 w-4 text-gray-400 group-hover:text-primary-600 transition-colors" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <SparklesIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No recommendations yet
              </h3>
              <p className="text-gray-600 mb-6">
                Generate your first AI-powered outfit recommendation above
              </p>
              <button
                onClick={() => setSelectedOccasion('casual')}
                className="btn-primary"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Create Your First Recommendation
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Recommendations;
