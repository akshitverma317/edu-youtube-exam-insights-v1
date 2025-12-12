import React from 'react';
import { Insight } from '../types';

interface InsightCardsProps {
  insights: Insight[];
}

export default function InsightCards({ insights }: InsightCardsProps) {
  if (insights.length === 0) {
    return null;
  }

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'spike':
        return '📈';
      case 'prediction':
        return '🔮';
      case 'pattern':
        return '🎯';
      default:
        return '💡';
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'spike':
        return 'bg-orange-50 border-orange-200';
      case 'prediction':
        return 'bg-purple-50 border-purple-200';
      case 'pattern':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {insights.slice(0, 6).map((insight) => (
          <div
            key={insight.id}
            className={`border rounded-lg p-4 ${getInsightColor(insight.type)}`}
            role="article"
            aria-label={`Insight: ${insight.title}`}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl" role="img" aria-label={insight.type}>
                {getInsightIcon(insight.type)}
              </span>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 text-sm mb-2">
                  {insight.title}
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {insight.description}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-gray-500 capitalize">
                    {insight.type}
                  </span>
                  <div className="flex items-center gap-1">
                    <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-500 rounded-full"
                        style={{ width: `${insight.relevanceScore * 100}%` }}
                        aria-label={`Relevance: ${Math.round(insight.relevanceScore * 100)}%`}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500">
                      {Math.round(insight.relevanceScore * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
