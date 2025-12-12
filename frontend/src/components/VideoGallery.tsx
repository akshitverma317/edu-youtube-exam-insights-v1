import React, { useState } from 'react';
import { YouTubeVideoMetric } from '../types';

interface VideoGalleryProps {
  metrics: YouTubeVideoMetric[];
  onSelectionChange: (selectedVideos: YouTubeVideoMetric[]) => void;
  onViewAnalytics?: () => void;
}

export default function VideoGallery({ metrics, onSelectionChange, onViewAnalytics }: VideoGalleryProps) {
  const [selectedVideoIds, setSelectedVideoIds] = useState<Set<string>>(new Set());

  if (metrics.length === 0) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Video Gallery</h2>
        <div className="flex items-center justify-center h-64 text-gray-500">
          No videos available. Try adjusting your filters.
        </div>
      </div>
    );
  }

  // Get unique videos
  const uniqueVideos = metrics.filter((metric, index, self) => 
    index === self.findIndex((m) => (m as any).videoId === (metric as any).videoId)
  );

  const toggleVideoSelection = (video: YouTubeVideoMetric) => {
    const videoId = (video as any).videoId;
    const newSelected = new Set(selectedVideoIds);
    
    if (newSelected.has(videoId)) {
      newSelected.delete(videoId);
    } else {
      newSelected.add(videoId);
    }
    
    setSelectedVideoIds(newSelected);
    
    // Get all selected video objects
    const selectedVideos = uniqueVideos.filter(v => newSelected.has((v as any).videoId));
    onSelectionChange(selectedVideos);
  };

  const selectAll = () => {
    const allIds = new Set(uniqueVideos.map(v => (v as any).videoId));
    setSelectedVideoIds(allIds);
    onSelectionChange(uniqueVideos);
  };

  const clearAll = () => {
    setSelectedVideoIds(new Set());
    onSelectionChange([]);
  };

  return (
    <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl border border-purple-500 border-opacity-20 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
            <svg className="w-7 h-7 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
            </svg>
            Trending Videos
          </h2>
          <p className="text-sm text-gray-400">
            {selectedVideoIds.size} of {uniqueVideos.length} selected • Click to select videos for comparison
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={selectAll}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all text-sm font-medium shadow-lg"
          >
            Select All
          </button>
          <button
            onClick={clearAll}
            className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors text-sm font-medium"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {uniqueVideos.map((video, idx) => {
          const videoId = (video as any).videoId;
          const isSelected = selectedVideoIds.has(videoId);
          
          return (
            <div
              key={idx}
              className={`relative rounded-xl overflow-hidden transition-all duration-200 ${
                isSelected 
                  ? 'ring-2 ring-purple-500 shadow-2xl shadow-purple-500/50' 
                  : 'ring-1 ring-purple-500 ring-opacity-20 hover:ring-2 hover:ring-purple-400 hover:shadow-xl'
              }`}
            >
              {/* Selection Checkbox */}
              <div 
                className="absolute top-3 right-3 z-10 cursor-pointer"
                onClick={() => toggleVideoSelection(video)}
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                  isSelected ? 'bg-gradient-to-r from-purple-600 to-pink-600 scale-110' : 'bg-gray-900 bg-opacity-80'
                } border-2 border-purple-400 shadow-lg`}>
                  {isSelected && (
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              </div>

              {/* Thumbnail */}
              <div className="relative h-48 bg-gray-900">
                {(video as any).thumbnail && (
                  <img 
                    src={(video as any).thumbnail.replace('default', 'hqdefault')} 
                    alt="Video thumbnail"
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                
                {/* YouTube Icon Overlay */}
                <div className="absolute bottom-3 right-3">
                  <svg className="w-8 h-8 text-red-600 drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </div>
              </div>

              {/* Video Info */}
              <div className="p-4 bg-gray-900 bg-opacity-80">
                <h3 className="font-semibold text-white text-sm line-clamp-2 mb-2 min-h-[40px]">
                  {(video as any).videoTitle}
                </h3>
                <p className="text-xs text-gray-400 mb-3">
                  {(video as any).channelTitle}
                </p>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="bg-blue-900 bg-opacity-50 rounded-lg p-2 text-center border border-blue-500 border-opacity-30">
                    <p className="text-xs text-blue-300 font-medium">Views</p>
                    <p className="text-sm font-bold text-blue-100">
                      {(video.viewCount / 1000).toFixed(0)}K
                    </p>
                  </div>
                  <div className="bg-purple-900 bg-opacity-50 rounded-lg p-2 text-center border border-purple-500 border-opacity-30">
                    <p className="text-xs text-purple-300 font-medium">Likes</p>
                    <p className="text-sm font-bold text-purple-100">
                      {(video.likeCount / 1000).toFixed(1)}K
                    </p>
                  </div>
                  <div className="bg-pink-900 bg-opacity-50 rounded-lg p-2 text-center border border-pink-500 border-opacity-30">
                    <p className="text-xs text-pink-300 font-medium">Comments</p>
                    <p className="text-sm font-bold text-pink-100">
                      {video.commentCount}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  <a
                    href={`https://www.youtube.com/watch?v=${videoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="w-full flex items-center justify-center gap-2 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                    </svg>
                    Watch on YouTube
                  </a>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleVideoSelection(video);
                      if (onViewAnalytics) {
                        setTimeout(() => onViewAnalytics(), 150);
                      }
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all text-sm font-medium shadow-lg"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    View Analytics
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
