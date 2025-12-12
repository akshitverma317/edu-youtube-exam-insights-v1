import React from 'react';
import { YouTubeVideoMetric } from '../types';

interface SelectedVideoAnalyticsProps {
  selectedVideos: YouTubeVideoMetric[];
}

export default function SelectedVideoAnalytics({ selectedVideos }: SelectedVideoAnalyticsProps) {
  if (selectedVideos.length === 0) {
    return (
      <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl border-2 border-dashed border-purple-500 border-opacity-30 rounded-2xl p-12 text-center">
        <div className="max-w-md mx-auto">
          <svg className="w-20 h-20 mx-auto text-purple-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
          </svg>
          <h3 className="text-xl font-bold text-white mb-2">No Videos Selected</h3>
          <p className="text-gray-400">
            Select one or more videos from the gallery above to view detailed analytics and metrics
          </p>
        </div>
      </div>
    );
  }

  // Calculate aggregate metrics
  const totalViews = selectedVideos.reduce((sum, v) => sum + v.viewCount, 0);
  const totalLikes = selectedVideos.reduce((sum, v) => sum + v.likeCount, 0);
  const totalComments = selectedVideos.reduce((sum, v) => sum + v.commentCount, 0);
  const avgEngagement = ((totalLikes + totalComments) / totalViews * 100).toFixed(2);
  
  const avgViews = Math.floor(totalViews / selectedVideos.length);
  const avgLikes = Math.floor(totalLikes / selectedVideos.length);
  const avgComments = Math.floor(totalComments / selectedVideos.length);

  // Find best performing video
  const bestVideo = selectedVideos.reduce((best, current) => 
    current.viewCount > best.viewCount ? current : best
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl border border-purple-500 border-opacity-20 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
          <svg className="w-7 h-7 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Selected Videos Analytics
        </h2>
        <p className="text-gray-400">
          Analyzing {selectedVideos.length} video{selectedVideos.length > 1 ? 's' : ''}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <p className="text-blue-100 text-sm font-medium">Total Views</p>
            <svg className="w-8 h-8 text-blue-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
          <p className="text-3xl font-bold mb-1">{(totalViews / 1000000).toFixed(2)}M</p>
          <p className="text-blue-100 text-xs">Avg: {(avgViews / 1000).toFixed(0)}K per video</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <p className="text-purple-100 text-sm font-medium">Total Likes</p>
            <svg className="w-8 h-8 text-purple-200" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
            </svg>
          </div>
          <p className="text-3xl font-bold mb-1">{(totalLikes / 1000).toFixed(1)}K</p>
          <p className="text-purple-100 text-xs">Avg: {avgLikes.toLocaleString()} per video</p>
        </div>

        <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <p className="text-pink-100 text-sm font-medium">Total Comments</p>
            <svg className="w-8 h-8 text-pink-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
          </div>
          <p className="text-3xl font-bold mb-1">{totalComments.toLocaleString()}</p>
          <p className="text-pink-100 text-xs">Avg: {avgComments} per video</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <p className="text-orange-100 text-sm font-medium">Engagement Rate</p>
            <svg className="w-8 h-8 text-orange-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <p className="text-3xl font-bold mb-1">{avgEngagement}%</p>
          <p className="text-orange-100 text-xs">Likes + Comments / Views</p>
        </div>
      </div>

      {/* Best Performing Video */}
      <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl border border-green-500 border-opacity-30 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full p-3">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">🏆 Best Performing Video</h3>
            <p className="text-sm text-gray-400">Highest view count in selection</p>
          </div>
        </div>
        
        <div className="bg-gray-900 bg-opacity-50 rounded-xl p-4 border border-purple-500 border-opacity-20">
          <div className="flex items-start gap-4">
            {(bestVideo as any).thumbnail && (
              <img 
                src={(bestVideo as any).thumbnail.replace('default', 'mqdefault')} 
                alt="Best video thumbnail"
                className="w-32 h-24 object-cover rounded-lg flex-shrink-0"
              />
            )}
            <div className="flex-1">
              <h4 className="font-bold text-white mb-2 line-clamp-2">
                {(bestVideo as any).videoTitle}
              </h4>
              <p className="text-sm text-gray-400 mb-3">
                by {(bestVideo as any).channelTitle}
              </p>
              <div className="flex gap-4">
                <div className="flex items-center gap-1 text-sm">
                  <span className="text-gray-400">👁️</span>
                  <span className="font-semibold text-blue-300">{(bestVideo.viewCount / 1000).toFixed(0)}K views</span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <span className="text-gray-400">👍</span>
                  <span className="font-semibold text-purple-300">{(bestVideo.likeCount / 1000).toFixed(1)}K likes</span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <span className="text-gray-400">💬</span>
                  <span className="font-semibold text-pink-300">{bestVideo.commentCount} comments</span>
                </div>
              </div>
            </div>
            <a
              href={`https://www.youtube.com/watch?v=${(bestVideo as any).videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
              </svg>
              Watch
            </a>
          </div>
        </div>
      </div>

      {/* Video Comparison Table */}
      <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl border border-purple-500 border-opacity-20 rounded-xl p-6">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          Video Comparison
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-purple-500 border-opacity-30">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Video Title</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Views</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Likes</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Comments</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Engagement</th>
              </tr>
            </thead>
            <tbody>
              {selectedVideos.map((video, idx) => {
                const engagement = ((video.likeCount + video.commentCount) / video.viewCount * 100).toFixed(2);
                return (
                  <tr key={idx} className="border-b border-purple-500 border-opacity-20 hover:bg-gray-900 hover:bg-opacity-30 transition-colors">
                    <td className="py-3 px-4">
                      <p className="text-sm font-medium text-white line-clamp-1">
                        {(video as any).videoTitle}
                      </p>
                      <p className="text-xs text-gray-400">{(video as any).channelTitle}</p>
                    </td>
                    <td className="text-right py-3 px-4 text-sm font-semibold text-blue-400">
                      {(video.viewCount / 1000).toFixed(0)}K
                    </td>
                    <td className="text-right py-3 px-4 text-sm font-semibold text-purple-400">
                      {(video.likeCount / 1000).toFixed(1)}K
                    </td>
                    <td className="text-right py-3 px-4 text-sm font-semibold text-pink-400">
                      {video.commentCount}
                    </td>
                    <td className="text-right py-3 px-4">
                      <span className="inline-block bg-gradient-to-r from-orange-500 to-pink-500 text-white px-2 py-1 rounded text-xs font-bold">
                        {engagement}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
