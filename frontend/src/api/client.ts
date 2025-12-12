import { YouTubeVideoMetric, ExamEvent, CorrelationResult, Insight } from '../types';

// API base URL - works for both local and Vercel deployment
const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || (
  typeof window !== 'undefined' && window.location.hostname !== 'localhost'
    ? '' // Use relative URLs in production (Vercel)
    : 'http://localhost:3001' // Use localhost in development
);

/**
 * Fetch YouTube video metrics
 */
export async function fetchYouTubeData(
  region: string,
  subject: string,
  startDate: string,
  endDate: string,
  category?: string
): Promise<YouTubeVideoMetric[]> {
  const params = new URLSearchParams({
    region,
    subject,
    startDate,
    endDate,
  });
  
  if (category) {
    params.append('category', category);
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/youtube-data?${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('API Error:', errorData);
      
      if (response.status === 429) {
        throw new Error('API quota exceeded. Please try again tomorrow.');
      }
      throw new Error(`Failed to fetch YouTube data: ${errorData.message || response.statusText}`);
    }

    const data = await response.json();
    return data.metrics || [];
  } catch (error: any) {
    console.error('Fetch error:', error);
    throw new Error(`Failed to fetch YouTube data: ${error.message}`);
  }
}

/**
 * Fetch exam calendar
 */
export async function fetchExamCalendar(
  region: string,
  subject: string,
  year?: number
): Promise<ExamEvent[]> {
  const params = new URLSearchParams({
    region,
    subject,
  });

  if (year) {
    params.append('year', year.toString());
  }

  const response = await fetch(`${API_BASE_URL}/api/exam-calendar?${params}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch exam calendar: ${response.statusText}`);
  }

  const data = await response.json();
  return data.exams || [];
}

/**
 * Analyze correlation between metrics and exams
 */
export async function analyzeCorrelation(
  metrics: YouTubeVideoMetric[],
  exams: ExamEvent[],
  region: string,
  subject: string
): Promise<CorrelationResult[]> {
  const response = await fetch(`${API_BASE_URL}/api/analyze-correlation`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      metrics,
      exams,
      region,
      subject,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to analyze correlation: ${response.statusText}`);
  }

  const data = await response.json();
  return data.correlations || [];
}

/**
 * Fetch insights
 */
export async function fetchInsights(
  region: string,
  subject: string,
  currentDate?: string
): Promise<Insight[]> {
  const params = new URLSearchParams({
    region,
    subject,
  });

  if (currentDate) {
    params.append('currentDate', currentDate);
  }

  const response = await fetch(`${API_BASE_URL}/api/insights?${params}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch insights: ${response.statusText}`);
  }

  const data = await response.json();
  return data.insights || [];
}

/**
 * Retry wrapper for API calls
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: Error;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      
      // Don't retry on client errors (4xx)
      if (error.message?.includes('400') || error.message?.includes('404')) {
        throw error;
      }

      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
      }
    }
  }

  throw lastError!;
}
