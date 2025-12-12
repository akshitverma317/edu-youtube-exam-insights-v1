import { YouTubeVideoMetric, VideoSummary } from '../types';
import { YouTubeVideoDetails } from './youtube-client';

/**
 * Aggregate video metrics by date
 */
export function aggregateByDate(
  videos: YouTubeVideoDetails[],
  region: string,
  subject: string
): Map<string, YouTubeVideoMetric> {
  const aggregated = new Map<string, YouTubeVideoMetric>();

  for (const video of videos) {
    const date = video.publishedAt.split('T')[0]; // Extract date part
    const key = date;

    if (!aggregated.has(key)) {
      aggregated.set(key, {
        id: `${region}#${subject}#${date}`,
        region,
        subject,
        date,
        viewCount: 0,
        likeCount: 0,
        commentCount: 0,
        topVideos: [],
        ttl: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60, // 30 days TTL
      });
    }

    const metric = aggregated.get(key)!;
    metric.viewCount += video.viewCount;
    metric.likeCount += video.likeCount;
    metric.commentCount += video.commentCount;
  }

  // Add top videos to each metric
  for (const [date, metric] of aggregated.entries()) {
    const videosForDate = videos.filter(
      v => v.publishedAt.split('T')[0] === date
    );
    
    // Sort by view count and take top 5
    const topVideos = videosForDate
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, 5)
      .map(v => ({
        videoId: v.videoId,
        title: v.title,
        channelTitle: v.channelTitle,
        viewCount: v.viewCount,
        publishedAt: v.publishedAt,
      }));

    metric.topVideos = topVideos;
  }

  return aggregated;
}

/**
 * Aggregate video metrics by week
 */
export function aggregateByWeek(
  videos: YouTubeVideoDetails[],
  region: string,
  subject: string
): Map<string, YouTubeVideoMetric> {
  const aggregated = new Map<string, YouTubeVideoMetric>();

  for (const video of videos) {
    const date = new Date(video.publishedAt);
    const weekStart = getWeekStart(date);
    const weekKey = weekStart.toISOString().split('T')[0];

    if (!aggregated.has(weekKey)) {
      aggregated.set(weekKey, {
        id: `${region}#${subject}#${weekKey}`,
        region,
        subject,
        date: weekKey,
        viewCount: 0,
        likeCount: 0,
        commentCount: 0,
        topVideos: [],
        ttl: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60,
      });
    }

    const metric = aggregated.get(weekKey)!;
    metric.viewCount += video.viewCount;
    metric.likeCount += video.likeCount;
    metric.commentCount += video.commentCount;
  }

  // Add top videos to each metric
  for (const [weekKey, metric] of aggregated.entries()) {
    const weekStart = new Date(weekKey);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const videosForWeek = videos.filter(v => {
      const videoDate = new Date(v.publishedAt);
      return videoDate >= weekStart && videoDate < weekEnd;
    });

    const topVideos = videosForWeek
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, 5)
      .map(v => ({
        videoId: v.videoId,
        title: v.title,
        channelTitle: v.channelTitle,
        viewCount: v.viewCount,
        publishedAt: v.publishedAt,
      }));

    metric.topVideos = topVideos;
  }

  return aggregated;
}

/**
 * Get the start of the week (Monday) for a given date
 */
function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  return new Date(d.setDate(diff));
}

/**
 * Filter videos by date range
 */
export function filterByDateRange(
  videos: YouTubeVideoDetails[],
  startDate: string,
  endDate: string
): YouTubeVideoDetails[] {
  const start = new Date(startDate);
  const end = new Date(endDate);

  return videos.filter(video => {
    const videoDate = new Date(video.publishedAt);
    return videoDate >= start && videoDate <= end;
  });
}

/**
 * Calculate total metrics from aggregated data
 */
export function calculateTotals(metrics: YouTubeVideoMetric[]): {
  totalViews: number;
  totalLikes: number;
  totalComments: number;
} {
  return metrics.reduce(
    (acc, metric) => ({
      totalViews: acc.totalViews + metric.viewCount,
      totalLikes: acc.totalLikes + metric.likeCount,
      totalComments: acc.totalComments + metric.commentCount,
    }),
    { totalViews: 0, totalLikes: 0, totalComments: 0 }
  );
}
