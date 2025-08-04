import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { CameraIcon, UserCircleIcon, CheckIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    gender: user?.profile?.gender || '',
    age: user?.profile?.age || '',
    bodyType: user?.profile?.bodyType || '',
    skinTone: user?.profile?.skinTone || '',
    stylePreferences: user?.profile?.stylePreferences || []
  });
  const [loading, setLoading] = useState(false);

  const bodyTypes = ['slim', 'athletic', 'curvy', 'plus-size', 'petite', 'tall'];
  const skinTones = ['fair', 'light', 'medium', 'olive', 'dark', 'deep'];
  const styleOptions = ['casual', 'formal', 'party', 'streetwear', 'bohemian', 'minimalist', 'vintage', 'sporty'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleStylePreferenceChange = (style) => {
    setFormData(prev => ({
      ...prev,
      stylePreferences: prev.stylePreferences.includes(style)
        ? prev.stylePreferences.filter(s => s !== style)
        : [...prev.stylePreferences, style]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const result = await updateProfile(formData);
    
    if (result.success) {
      toast.success('Profile updated successfully!');
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
          <p className="text-gray-600 mt-2">
            Update your profile information for better AI recommendations
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Picture */}
          <div className="lg:col-span-1">
            <div className="card text-center">
              <div className="mb-6">
                {user?.profile?.avatar ? (
                  <img
                    src={user.profile.avatar}
                    alt={user.name}
                    className="w-32 h-32 rounded-full mx-auto object-cover"
                  />
                ) : (
                  <UserCircleIcon className="w-32 h-32 text-gray-300 mx-auto" />
                )}
              </div>
              
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {user?.name}
              </h3>
              <p className="text-gray-600 mb-4">{user?.email}</p>
              
              <button className="btn-outline w-full">
                <CameraIcon className="h-5 w-5 inline mr-2" />
                Change Photo
              </button>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  <p className="mb-2">
                    <span className="font-medium">Subscription:</span>{' '}
                    <span className={`capitalize ${user?.subscription?.type === 'premium' ? 'text-primary-600' : 'text-gray-500'}`}>
                      {user?.subscription?.type || 'Free'}
                    </span>
                  </p>
                  <p>
                    <span className="font-medium">Member since:</span>{' '}
                    {new Date(user?.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Basic Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="input-field"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Age
                    </label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      className="input-field"
                      min="13"
                      max="100"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className="input-field"
                      required
                    >
                      <option value="">Select your gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Physical Attributes
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Body Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {bodyTypes.map((type) => (
                        <label key={type} className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-primary-300">
                          <input
                            type="radio"
                            name="bodyType"
                            value={type}
                            checked={formData.bodyType === type}
                            onChange={handleChange}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                          />
                          <span className="ml-2 text-sm text-gray-700 capitalize">{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Skin Tone
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {skinTones.map((tone) => (
                        <label key={tone} className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-primary-300">
                          <input
                            type="radio"
                            name="skinTone"
                            value={tone}
                            checked={formData.skinTone === tone}
                            onChange={handleChange}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                          />
                          <span className="ml-2 text-sm text-gray-700 capitalize">{tone}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Style Preferences
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Select your preferred fashion styles (you can choose multiple)
                </p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {styleOptions.map((style) => (
                    <label key={style} className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-primary-300">
                      <input
                        type="checkbox"
                        checked={formData.stylePreferences.includes(style)}
                        onChange={() => handleStylePreferenceChange(style)}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700 capitalize">{style}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="loading-spinner mr-2"></div>
                  ) : (
                    <CheckIcon className="h-5 w-5 mr-2" />
                  )}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
