import React, { useState } from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import { 
  ChartBarIcon, 
  UsersIcon, 
  SparklesIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';

const AdminAnalytics = () => {
  const [dateRange, setDateRange] = useState('7d');

  // Fetch analytics data
  const { data: analytics, isLoading } = useQuery(
    ['adminAnalytics', dateRange],
    () => axios.get(`/api/admin/analytics?range=${dateRange}`).then(res => res.data),
    {
      refetchOnWindowFocus: false,
    }
  );

  const dateRangeOptions = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 3 months' },
    { value: '1y', label: 'Last year' }
  ];

  const metricCards = [
    {
      title: 'Total Revenue',
      value: `$${analytics?.revenue?.total || 0}`,
      change: analytics?.revenue?.change || '+0%',
      changeType: 'increase',
      icon: CurrencyDollarIcon,
      color: 'text-green-600'
    },
    {
      title: 'Active Users',
      value: analytics?.users?.active || 0,
      change: analytics?.users?.change || '+0%',
      changeType: 'increase',
      icon: UsersIcon,
      color: 'text-blue-600'
    },
    {
      title: 'Recommendations Generated',
      value: analytics?.recommendations?.total || 0,
      change: analytics?.recommendations?.change || '+0%',
      changeType: 'increase',
      icon: SparklesIcon,
      color: 'text-purple-600'
    },
    {
      title: 'Conversion Rate',
      value: `${analytics?.conversion?.rate || 0}%`,
      change: analytics?.conversion?.change || '+0%',
      changeType: 'increase',
      icon: ArrowTrendingUpIcon,
      color: 'text-orange-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-gray-600 mt-2">
              Track platform performance and user engagement
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <CalendarIcon className="h-5 w-5 text-gray-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {dateRangeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metricCards.map((metric, index) => (
            <div key={index} className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                  <p className="text-3xl font-bold text-gray-900">{metric.value}</p>
                  <p className={`text-sm ${metric.changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
                    {metric.change} from last period
                  </p>
                </div>
                <div className={`p-3 rounded-lg bg-gray-100`}>
                  <metric.icon className={`h-6 w-6 ${metric.color}`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* User Growth Chart */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">User Growth</h2>
            {isLoading ? (
              <div className="animate-pulse">
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
            ) : (
              <div className="h-64 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <ChartBarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Chart visualization would be implemented here</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Integration with Chart.js or similar library
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Revenue Chart */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Revenue Trends</h2>
            {isLoading ? (
              <div className="animate-pulse">
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
            ) : (
              <div className="h-64 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <CurrencyDollarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Revenue chart would be implemented here</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Monthly/daily revenue breakdown
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Top Performing Content */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Top Content</h2>
            <div className="space-y-4">
              {[
                { title: 'Summer Casual Look', views: 1234, likes: 89 },
                { title: 'Business Professional', views: 987, likes: 67 },
                { title: 'Date Night Outfit', views: 756, likes: 45 },
                { title: 'Weekend Vibes', views: 654, likes: 34 }
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.title}</p>
                    <p className="text-xs text-gray-500">{item.views} views • {item.likes} likes</p>
                  </div>
                  <span className="text-sm font-medium text-primary-600">#{index + 1}</span>
                </div>
              ))}
            </div>
          </div>

          {/* User Engagement */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">User Engagement</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Daily Active Users</span>
                <span className="text-sm font-medium text-gray-900">
                  {analytics?.engagement?.dailyActive || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Avg. Session Duration</span>
                <span className="text-sm font-medium text-gray-900">
                  {analytics?.engagement?.sessionDuration || '0m'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Recommendations per User</span>
                <span className="text-sm font-medium text-gray-900">
                  {analytics?.engagement?.recsPerUser || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Return Rate</span>
                <span className="text-sm font-medium text-gray-900">
                  {analytics?.engagement?.returnRate || 0}%
                </span>
              </div>
            </div>
          </div>

          {/* Subscription Analytics */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Subscriptions</h2>
            <div className="space-y-4">
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <p className="text-2xl font-bold text-yellow-800">
                  {analytics?.subscriptions?.premium || 0}
                </p>
                <p className="text-sm text-yellow-600">Premium Subscribers</p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Monthly Signups</span>
                  <span className="text-sm font-medium text-gray-900">
                    {analytics?.subscriptions?.monthlySignups || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Churn Rate</span>
                  <span className="text-sm font-medium text-gray-900">
                    {analytics?.subscriptions?.churnRate || 0}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Avg. Revenue per User</span>
                  <span className="text-sm font-medium text-gray-900">
                    ${analytics?.subscriptions?.arpu || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
