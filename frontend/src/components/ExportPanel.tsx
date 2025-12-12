import React from 'react';
import { YouTubeVideoMetric, ExamEvent, Insight } from '../types';

interface ExportPanelProps {
  metrics: YouTubeVideoMetric[];
  exams: ExamEvent[];
  insights: Insight[];
  region: string;
  subject: string;
  dateRange: { start: string; end: string };
}

export default function ExportPanel({ metrics, exams, insights, region, subject, dateRange }: ExportPanelProps) {
  const exportToJSON = () => {
    const data = {
      metadata: {
        region,
        subject,
        dateRange,
        exportedAt: new Date().toISOString(),
      },
      metrics,
      exams,
      insights,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `edu-insights-${region}-${subject}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Region', 'Subject', 'View Count', 'Like Count', 'Comment Count'];
    const rows = metrics.map(m => [
      m.date,
      m.region,
      m.subject,
      m.viewCount,
      m.likeCount,
      m.commentCount,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `edu-insights-${region}-${subject}-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateShareableLink = () => {
    const params = new URLSearchParams({
      region,
      subject,
      start: dateRange.start,
      end: dateRange.end,
    });

    const shareUrl = `${window.location.origin}?${params.toString()}`;
    
    navigator.clipboard.writeText(shareUrl).then(() => {
      alert('Shareable link copied to clipboard!');
    });
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Export & Share</h2>
      
      <div className="flex flex-wrap gap-3">
        <button
          onClick={exportToJSON}
          className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          aria-label="Export data as JSON"
        >
          📄 Export JSON
        </button>

        <button
          onClick={exportToCSV}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
          aria-label="Export data as CSV"
        >
          📊 Export CSV
        </button>

        <button
          onClick={generateShareableLink}
          className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
          aria-label="Generate shareable link"
        >
          🔗 Share Link
        </button>
      </div>

      <p className="mt-4 text-sm text-gray-600">
        Export your data for presentations or share insights with stakeholders.
      </p>
    </div>
  );
}
