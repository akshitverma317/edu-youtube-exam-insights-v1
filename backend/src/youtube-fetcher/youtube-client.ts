import { google } from 'googleapis';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';

const youtube = google.youtube('v3');
const dynamoClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(dynamoClient);

const QUOTA_TABLE = 'YouTubeQuotaTracking';
const DAILY_QUOTA_LIMIT = 10000; // YouTube API free tier daily quota
const SEARCH_COST = 100; // Cost per search request
const VIDEO_DETAILS_COST = 1; // Cost per video details request

export interface QuotaTracker {
  date: string;
  quotaUsed: number;
  quotaLimit: number;
}

export interface YouTubeSearchResult {
  videoId: string;
  title: string;
  channelTitle: string;
  publishedAt: string;
  description: string;
}

export interface YouTubeVideoDetails {
  videoId: string;
  title: string;
  channelTitle: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  publishedAt: string;
}

/**
 * Get current quota usage for today
 */
export async function getQuotaUsage(): Promise<QuotaTracker> {
  const today = new Date().toISOString().split('T')[0];
  
  try {
    const result = await docClient.send(new GetCommand({
      TableName: QUOTA_TABLE,
      Key: { date: today },
    }));

    if (result.Item) {
      return result.Item as QuotaTracker;
    }
  } catch (error) {
    console.log('No existing quota record, creating new one');
  }

  return {
    date: today,
    quotaUsed: 0,
    quotaLimit: DAILY_QUOTA_LIMIT,
  };
}

/**
 * Update quota usage
 */
export async function updateQuotaUsage(cost: number): Promise<void> {
  const quota = await getQuotaUsage();
  quota.quotaUsed += cost;

  await docClient.send(new PutCommand({
    TableName: QUOTA_TABLE,
    Item: quota,
  }));
}

/**
 * Check if we have enough quota for an operation
 */
export async function checkQuota(cost: number): Promise<boolean> {
  const quota = await getQuotaUsage();
  return (quota.quotaUsed + cost) <= quota.quotaLimit;
}

/**
 * Search for educational videos by subject and region
 */
export async function searchEducationalVideos(
  subject: string,
  region: string,
  maxResults: number = 50
): Promise<YouTubeSearchResult[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error('YouTube API key not configured');
  }

  // Check quota before making request
  if (!(await checkQuota(SEARCH_COST))) {
    throw new Error('YouTube API quota exceeded for today');
  }

  const query = `${subject} tutorial education revision`;
  const regionCode = region === 'India' ? 'IN' : region === 'US' ? 'US' : undefined;

  try {
    const response = await youtube.search.list({
      key: apiKey,
      part: ['snippet'],
      q: query,
      type: ['video'],
      regionCode,
      relevanceLanguage: regionCode === 'IN' ? 'en' : 'en',
      maxResults,
      order: 'viewCount',
      videoCategoryId: '27', // Education category
    });

    // Update quota usage
    await updateQuotaUsage(SEARCH_COST);

    return (response.data.items || []).map(item => ({
      videoId: item.id?.videoId || '',
      title: item.snippet?.title || '',
      channelTitle: item.snippet?.channelTitle || '',
      publishedAt: item.snippet?.publishedAt || '',
      description: item.snippet?.description || '',
    }));
  } catch (error) {
    console.error('Error searching YouTube videos:', error);
    throw error;
  }
}

/**
 * Get detailed statistics for videos
 */
export async function getVideoDetails(
  videoIds: string[]
): Promise<YouTubeVideoDetails[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error('YouTube API key not configured');
  }

  // Check quota (1 unit per video, but batched in groups of 50)
  const cost = Math.ceil(videoIds.length / 50) * VIDEO_DETAILS_COST;
  if (!(await checkQuota(cost))) {
    throw new Error('YouTube API quota exceeded for today');
  }

  const details: YouTubeVideoDetails[] = [];

  // Process in batches of 50 (API limit)
  for (let i = 0; i < videoIds.length; i += 50) {
    const batch = videoIds.slice(i, i + 50);
    
    try {
      const response = await youtube.videos.list({
        key: apiKey,
        part: ['snippet', 'statistics'],
        id: batch,
      });

      const batchDetails = (response.data.items || []).map(item => ({
        videoId: item.id || '',
        title: item.snippet?.title || '',
        channelTitle: item.snippet?.channelTitle || '',
        viewCount: parseInt(item.statistics?.viewCount || '0'),
        likeCount: parseInt(item.statistics?.likeCount || '0'),
        commentCount: parseInt(item.statistics?.commentCount || '0'),
        publishedAt: item.snippet?.publishedAt || '',
      }));

      details.push(...batchDetails);
    } catch (error) {
      console.error('Error fetching video details:', error);
      throw error;
    }
  }

  // Update quota usage
  await updateQuotaUsage(cost);

  return details;
}
