// Shared TypeScript type definitions for the frontend

export interface YouTubeVideoMetric {
  id: string;
  region: string;
  subject: string;
  date: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  topVideos: VideoSummary[];
  ttl: number;
}

export interface VideoSummary {
  videoId: string;
  title: string;
  channelTitle: string;
  viewCount: number;
  publishedAt: string;
}

export interface ExamEvent {
  id: string;
  name: string;
  examName?: string;
  region: string;
  subject: string;
  level: string;
  date: string;
  examDate?: string;
  registrationDeadline?: string;
  source: string;
}

export interface CorrelationResult {
  id: string;
  region: string;
  subject: string;
  examId: string;
  examDate: string;
  spikes: PopularitySpike[];
  correlationScore: number;
  averageLeadTime: number;
  pattern: string;
  confidence: number;
  createdAt: string;
}

export interface PopularitySpike {
  date: string;
  magnitude: number;
  daysBeforeExam: number;
  topVideos: VideoSummary[];
}

export interface Insight {
  id: string;
  region: string;
  subject: string;
  type: 'spike' | 'prediction' | 'pattern';
  title: string;
  description: string;
  relevanceScore: number;
  relatedExam?: string;
  createdAt: string;
}
