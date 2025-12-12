import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { YouTubeVideoMetric, ExamEvent, CorrelationResult } from '../types';

interface TimelineVisualizationProps {
  metrics: YouTubeVideoMetric[];
  exams: ExamEvent[];
  correlations: CorrelationResult[];
}

export default function TimelineVisualization({ metrics, exams, correlations }: TimelineVisualizationProps) {
  const [hoveredPoint, setHoveredPoint] = useState<any>(null);

  if (metrics.length === 0) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h2>
        <div className="flex items-center justify-center h-64 text-gray-500">
          No data available. Try adjusting your filters.
        </div>
      </div>
    );
  }

  // Prepare data for chart
  const chartData = metrics.map(metric => ({
    date: metric.date,
    views: metric.viewCount,
    likes: metric.likeCount,
    comments: metric.commentCount,
  }));

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const metric = metrics.find(m => m.date === data.date);
      const nearbyExam = exams.find(e => {
        const daysDiff = Math.abs(
          (new Date(e.examDate || e.date).getTime() - new Date(data.date).getTime()) / (1000 * 60 * 60 * 24)
        );
        return daysDiff <= 7;
      });

      return (
        <div className="bg-gradient-to-br from-white to-gray-50 p-5 border-2 border-blue-200 rounded-xl shadow-2xl max-w-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="font-bold text-gray-900 text-base">📅 {data.date}</p>
            <div className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-1 rounded-full">
              Trending
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-2 mb-3">
            <div className="bg-blue-50 p-2 rounded-lg text-center">
              <p className="text-xs text-blue-600 font-medium">Views</p>
              <p className="text-sm font-bold text-blue-900">{(data.views / 1000).toFixed(1)}K</p>
            </div>
            <div className="bg-purple-50 p-2 rounded-lg text-center">
              <p className="text-xs text-purple-600 font-medium">Likes</p>
              <p className="text-sm font-bold text-purple-900">{(data.likes / 1000).toFixed(1)}K</p>
            </div>
            <div className="bg-pink-50 p-2 rounded-lg text-center">
              <p className="text-xs text-pink-600 font-medium">Comments</p>
              <p className="text-sm font-bold text-pink-900">{data.comments}</p>
            </div>
          </div>
          
          {metric && (
            <div className="mt-3 pt-3 border-t-2 border-gray-200">
              <p className="text-xs font-semibold text-gray-500 mb-2">🎥 FEATURED VIDEO</p>
              <p className="text-sm font-semibold text-gray-900 line-clamp-2 mb-1">
                {(metric as any).videoTitle || 'N/A'}
              </p>
              <p className="text-xs text-gray-500 mb-2">
                by {(metric as any).channelTitle || ''}
              </p>
            </div>
          )}

          {nearbyExam && (
            <div className="mt-3 pt-3 border-t-2 border-red-200 bg-red-50 -mx-5 -mb-5 px-5 py-3 rounded-b-xl">
              <p className="text-xs font-semibold text-red-700 flex items-center gap-1">
                <span className="animate-pulse">🎯</span> UPCOMING EXAM
              </p>
              <p className="text-sm font-bold text-red-900 mt-1">
                {nearbyExam.examName || nearbyExam.name}
              </p>
              <p className="text-xs text-red-600">
                {nearbyExam.examDate || nearbyExam.date}
              </p>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 shadow-xl rounded-2xl p-8 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">
            📊 YouTube Trends & Exam Timeline
          </h2>
          <p className="text-sm text-gray-500">
            Discover how video engagement correlates with upcoming exams
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-lg">
            <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"></div>
            <span className="font-medium text-blue-900">Views</span>
          </div>
          <div className="flex items-center gap-2 bg-purple-50 px-3 py-2 rounded-lg">
            <div className="w-3 h-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
            <span className="font-medium text-purple-900">Engagement</span>
          </div>
          <div className="flex items-center gap-2 bg-red-50 px-3 py-2 rounded-lg">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <span className="font-medium text-red-900">Exams</span>
          </div>
        </div>
      </div>
      
      <div className="h-[500px] bg-white rounded-xl p-4 shadow-inner">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <defs>
              <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="colorLikes" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#a855f7" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#a855f7" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 11, fill: '#6b7280' }}
              angle={-45}
              textAnchor="end"
              height={80}
              stroke="#9ca3af"
            />
            <YAxis 
              tick={{ fontSize: 11, fill: '#6b7280' }}
              stroke="#9ca3af"
              label={{ value: 'Engagement Metrics', angle: -90, position: 'insideLeft', style: { fill: '#6b7280', fontSize: 12 } }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="circle"
            />
            
            <Line 
              type="monotone" 
              dataKey="views" 
              stroke="url(#colorViews)" 
              strokeWidth={3}
              dot={{ r: 4, fill: '#0ea5e9', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 7, fill: '#0ea5e9', strokeWidth: 3, stroke: '#fff' }}
              name="View Count"
            />
            
            <Line 
              type="monotone" 
              dataKey="likes" 
              stroke="url(#colorLikes)" 
              strokeWidth={2}
              dot={{ r: 3, fill: '#a855f7', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6, fill: '#a855f7', strokeWidth: 3, stroke: '#fff' }}
              name="Likes"
              strokeDasharray="5 5"
            />

            {/* Add reference lines for exam dates */}
            {exams.map((exam, idx) => (
              <ReferenceLine
                key={idx}
                x={exam.examDate || exam.date}
                stroke="#ef4444"
                strokeWidth={2}
                strokeDasharray="3 3"
                label={{ 
                  value: `🎯 ${exam.examName || exam.name}`, 
                  position: 'top',
                  fontSize: 11,
                  fill: '#ef4444',
                  fontWeight: 'bold'
                }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Video List with Links */}
      <div className="mt-6 border-t border-gray-200 pt-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Trending Videos</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
          {metrics
            .filter((metric, index, self) => 
              // Remove duplicates by videoId
              index === self.findIndex((m) => (m as any).videoId === (metric as any).videoId)
            )
            .slice(0, 10)
            .map((metric, idx) => (
              <a
                key={idx}
                href={`https://www.youtube.com/watch?v=${(metric as any).videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg hover:border-red-500 hover:bg-red-50 transition-colors group"
              >
                {(metric as any).thumbnail && (
                  <img 
                    src={(metric as any).thumbnail} 
                    alt="Video thumbnail"
                    className="w-20 h-14 object-cover rounded flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 group-hover:text-red-600 line-clamp-2">
                    {(metric as any).videoTitle}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {(metric as any).channelTitle}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {metric.viewCount.toLocaleString()} views
                  </p>
                </div>
                <svg className="w-5 h-5 text-red-600 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
            ))}
        </div>
      </div>
    </div>
  );
}
