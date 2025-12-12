// Shared TypeScript type definitions for the backend

export interface YouTubeVideoMetric {
  id: string;                    // Composite key: region#subject#date
  region: string;                // "India", "US", "US-CA"
  subject: string;               // "Mathematics", "Science", etc.
  date: string;                  // ISO 8601 date
  viewCount: number;             // Aggregated views
  likeCount: number;             // Aggregated likes
  commentCount: number;          // Aggregated comments
  topVideos: VideoSummary[];     // Top 5 videos for that day
  ttl: number;                   // DynamoDB TTL (30 days)
}

export interface VideoSummary {
  videoId: string;
  title: string;
  channelTitle: string;
  viewCount: number;
  publishedAt: string;
}

export interface ExamEvent {
  id: string;                    // Unique exam identifier
  name: string;                  // "JEE Main 2024", "SAT March"
  region: string;                // "India", "US"
  subject: string;               // "Mathematics", "Science", "General"
  level: string;                 // "High School", "Undergraduate"
  date: string;                  // ISO 8601 date
  registrationDeadline?: string; // Optional
  source: string;                // URL to official announcement
}

export interface CorrelationResult {
  id: string;                    // region#subject#examId
  region: string;
  subject: string;
  examId: string;
  examDate: string;
  spikes: PopularitySpike[];
  correlationScore: number;      // -1 to 1
  averageLeadTime: number;       // Days before exam
  pattern: string;               // Description of pattern
  confidence: number;            // 0 to 1
  createdAt: string;
}

export interface PopularitySpike {
  date: string;
  magnitude: number;             // Percentage increase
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
  relevanceScore: number;        // 0 to 1
  relatedExam?: string;
  createdAt: string;
}
