import React from 'react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { YouTubeVideoMetric, ExamEvent } from '../types';

interface AnalyticsPageProps {
  metrics: YouTubeVideoMetric[];
  exams: ExamEvent[];
  region: string;
  subject: string;
  category: string;
  dateRange: { start: string; end: string };
}

export default function AnalyticsPage({ metrics, exams, region, subject, category, dateRange }: AnalyticsPageProps) {
  if (metrics.length === 0) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Analytics Dashboard</h2>
        <div className="flex items-center justify-center h-64 text-gray-500">
          No data available. Try adjusting your filters.
        </div>
      </div>
    );
  }

  // Prepare data for charts
  const chartData = metrics.map(metric => ({
    date: metric.date,
    views: metric.viewCount,
    likes: metric.likeCount,
    comments: metric.commentCount,
  }));

  // Calculate engagement rate
  const engagementData = metrics.map(metric => ({
    date: metric.date,
    engagementRate: ((metric.likeCount + metric.commentCount) / metric.viewCount * 100).toFixed(2),
  }));

  // Aggregate data by week
  const weeklyData = chartData.reduce((acc: any[], curr, idx) => {
    const weekIndex = Math.floor(idx / 7);
    if (!acc[weekIndex]) {
      acc[weekIndex] = { week: `Week ${weekIndex + 1}`, views: 0, likes: 0, comments: 0, count: 0 };
    }
    acc[weekIndex].views += curr.views;
    acc[weekIndex].likes += curr.likes;
    acc[weekIndex].comments += curr.comments;
    acc[weekIndex].count += 1;
    return acc;
  }, []).map(week => ({
    ...week,
    avgViews: Math.floor(week.views / week.count),
    avgLikes: Math.floor(week.likes / week.count),
    avgComments: Math.floor(week.comments / week.count),
  }));

  // Pie chart data for engagement distribution
  const totalViews = metrics.reduce((sum, m) => sum + m.viewCount, 0);
  const totalLikes = metrics.reduce((sum, m) => sum + m.likeCount, 0);
  const totalComments = metrics.reduce((sum, m) => sum + m.commentCount, 0);
  
  const pieData = [
    { name: 'Views', value: totalViews, color: '#0ea5e9' },
    { name: 'Likes', value: totalLikes * 10, color: '#a855f7' },
    { name: 'Comments', value: totalComments * 50, color: '#ec4899' },
  ];

  // Download functions
  const downloadJSON = () => {
    const data = {
      region,
      subject,
      category,
      dateRange,
      metrics: chartData,
      summary: {
        totalViews,
        totalLikes,
        totalComments,
        avgEngagementRate: (engagementData.reduce((sum, d) => sum + parseFloat(d.engagementRate), 0) / engagementData.length).toFixed(2),
      }
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `youtube-analytics-${Date.now()}.json`;
    a.click();
  };

  const downloadCSV = () => {
    const headers = ['Date', 'Views', 'Likes', 'Comments', 'Engagement Rate'];
    const rows = metrics.map((m, idx) => [
      m.date,
      m.viewCount,
      m.likeCount,
      m.commentCount,
      engagementData[idx]?.engagementRate || '0'
    ]);
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `youtube-analytics-${Date.now()}.csv`;
    a.click();
  };

  const downloadPNG = () => {
    alert('PNG export will capture the visible charts. Use your browser\'s screenshot tool or print to PDF for now.');
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border-2 border-blue-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-900 text-sm mb-2">{payload[0].payload.date || payload[0].payload.week}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-xs" style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header with Download Buttons */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 shadow-xl rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">📊 Analytics Dashboard</h1>
            <p className="text-blue-100">
              Comprehensive insights for {subject} • {category} • {region}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={downloadJSON}
              className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-blue-50 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              JSON
            </button>
            <button
              onClick={downloadCSV}
              className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:bg-purple-50 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              CSV
            </button>
            <button
              onClick={downloadPNG}
              className="bg-white text-pink-600 px-4 py-2 rounded-lg font-semibold hover:bg-pink-50 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              PNG
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <p className="text-blue-100 text-sm font-medium mb-1">Total Views</p>
          <p className="text-3xl font-bold">{(totalViews / 1000000).toFixed(2)}M</p>
          <p className="text-blue-100 text-xs mt-2">↑ Trending content</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <p className="text-purple-100 text-sm font-medium mb-1">Total Likes</p>
          <p className="text-3xl font-bold">{(totalLikes / 1000).toFixed(1)}K</p>
          <p className="text-purple-100 text-xs mt-2">↑ High engagement</p>
        </div>
        <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl p-6 text-white shadow-lg">
          <p className="text-pink-100 text-sm font-medium mb-1">Total Comments</p>
          <p className="text-3xl font-bold">{totalComments.toLocaleString()}</p>
          <p className="text-pink-100 text-xs mt-2">↑ Active discussions</p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white shadow-lg">
          <p className="text-orange-100 text-sm font-medium mb-1">Avg Engagement</p>
          <p className="text-3xl font-bold">
            {(engagementData.reduce((sum, d) => sum + parseFloat(d.engagementRate), 0) / engagementData.length).toFixed(2)}%
          </p>
          <p className="text-orange-100 text-xs mt-2">↑ Strong interaction</p>
        </div>
      </div>

      {/* Chart 1: Trend Analysis (Area Chart) */}
      <div className="bg-white shadow-xl rounded-2xl p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">📈 Trend Analysis Over Time</h3>
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorViews2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.1}/>
                </linearGradient>
                <linearGradient id="colorLikes2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} angle={-45} textAnchor="end" height={80} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area type="monotone" dataKey="views" stroke="#0ea5e9" fillOpacity={1} fill="url(#colorViews2)" name="Views" />
              <Area type="monotone" dataKey="likes" stroke="#a855f7" fillOpacity={1} fill="url(#colorLikes2)" name="Likes" />
              {exams.map((exam, idx) => (
                <ReferenceLine
                  key={idx}
                  x={exam.examDate || exam.date}
                  stroke="#ef4444"
                  strokeWidth={2}
                  label={{ value: exam.examName || exam.name, position: 'top', fill: '#ef4444', fontSize: 10 }}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2 & 3: Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 2: Weekly Comparison (Bar Chart) */}
        <div className="bg-white shadow-xl rounded-2xl p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">📊 Weekly Performance</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="avgViews" fill="#0ea5e9" name="Avg Views" radius={[8, 8, 0, 0]} />
                <Bar dataKey="avgLikes" fill="#a855f7" name="Avg Likes" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Engagement Distribution (Pie Chart) */}
        <div className="bg-white shadow-xl rounded-2xl p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">🎯 Engagement Distribution</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
