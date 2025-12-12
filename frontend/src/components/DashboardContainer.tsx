import { useState, useEffect, useRef } from 'react';
import FilterPanel from './FilterPanel';
import VideoGallery from './VideoGallery';
import SelectedVideoAnalytics from './SelectedVideoAnalytics';
import AnalyticsPage from './AnalyticsPage';
import { fetchYouTubeData, fetchExamCalendar, analyzeCorrelation, fetchInsights } from '../api/client';
import { YouTubeVideoMetric, ExamEvent, CorrelationResult, Insight } from '../types';

export default function DashboardContainer() {
  const analyticsRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics'>('overview');
  const [region, setRegion] = useState<string>('India');
  const [subject, setSubject] = useState<string>('Mathematics');
  const [category, setCategory] = useState<string>('High School');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });

  const [metrics, setMetrics] = useState<YouTubeVideoMetric[]>([]);
  const [exams, setExams] = useState<ExamEvent[]>([]);
  const [correlations, setCorrelations] = useState<CorrelationResult[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [selectedVideos, setSelectedVideos] = useState<YouTubeVideoMetric[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [region, subject, category, dateRange]);

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      const metricsData = await fetchYouTubeData(region, subject, dateRange.start, dateRange.end, category);
      setMetrics(metricsData);

      const examsData = await fetchExamCalendar(region, subject);
      setExams(examsData);

      if (metricsData.length > 0 && examsData.length > 0) {
        const correlationData = await analyzeCorrelation(metricsData, examsData, region, subject);
        setCorrelations(correlationData);

        const insightsData = await fetchInsights(region, subject);
        setInsights(insightsData);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newRegion: string, newSubject: string, newCategory: string, newDateRange: { start: string; end: string }) => {
    setRegion(newRegion);
    setSubject(newSubject);
    setCategory(newCategory);
    setDateRange(newDateRange);
  };

  const scrollToAnalytics = () => {
    analyticsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 bg-opacity-50 backdrop-blur-xl border-r border-purple-500 border-opacity-20 flex-shrink-0">
        <div className="p-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-8">
            Dashboard
          </h1>
          
          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeTab === 'overview'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
              <span className="font-medium">Video Gallery</span>
            </button>
            
            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeTab === 'analytics'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
              </svg>
              <span className="font-medium">Analytics</span>
            </button>
          </nav>

          <div className="mt-8 space-y-4">
            <div className="bg-gray-800 bg-opacity-50 rounded-lg p-4 border border-purple-500 border-opacity-20">
              <p className="text-xs text-gray-400 mb-1">Region</p>
              <p className="text-white font-semibold">{region}</p>
            </div>
            <div className="bg-gray-800 bg-opacity-50 rounded-lg p-4 border border-purple-500 border-opacity-20">
              <p className="text-xs text-gray-400 mb-1">Subject</p>
              <p className="text-white font-semibold text-sm">{subject}</p>
            </div>
            <div className="bg-gray-800 bg-opacity-50 rounded-lg p-4 border border-purple-500 border-opacity-20">
              <p className="text-xs text-gray-400 mb-1">Category</p>
              <p className="text-white font-semibold text-sm">{category}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="bg-gray-900 bg-opacity-50 backdrop-blur-xl border-b border-purple-500 border-opacity-20 px-8 py-6 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-white mb-1">
                {activeTab === 'overview' ? 'Video Gallery' : 'Analytics Dashboard'}
              </h2>
              <p className="text-gray-400">
                {activeTab === 'overview' 
                  ? 'Select and analyze trending educational videos' 
                  : 'Comprehensive insights and data visualization'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button className="p-2 rounded-lg bg-gray-800 text-gray-400 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </button>
              <button className="p-2 rounded-lg bg-gray-800 text-gray-400 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-6">
          <FilterPanel
            region={region}
            subject={subject}
            category={category}
            dateRange={dateRange}
            onFilterChange={handleFilterChange}
          />

          {error && (
            <div className="bg-red-900 bg-opacity-50 border border-red-500 rounded-lg p-4">
              <p className="text-red-200">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="relative">
                <div className="animate-spin rounded-full h-20 w-20 border-4 border-purple-900"></div>
                <div className="animate-spin rounded-full h-20 w-20 border-4 border-purple-500 border-t-transparent absolute top-0 left-0"></div>
              </div>
              <p className="mt-6 text-gray-300 font-medium text-lg">Loading insights...</p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' ? (
                <div className="space-y-6">
                  <VideoGallery 
                    metrics={metrics}
                    onSelectionChange={setSelectedVideos}
                    onViewAnalytics={scrollToAnalytics}
                  />
                  <div ref={analyticsRef}>
                    <SelectedVideoAnalytics selectedVideos={selectedVideos} />
                  </div>
                </div>
              ) : (
                <AnalyticsPage
                  metrics={metrics}
                  exams={exams}
                  region={region}
                  subject={subject}
                  category={category}
                  dateRange={dateRange}
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
