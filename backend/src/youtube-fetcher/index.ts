import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { searchEducationalVideos, getVideoDetails } from './youtube-client';
import { aggregateByDate, filterByDateRange } from './aggregation';
import { YouTubeVideoMetric } from '../types';

const dynamoClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(dynamoClient);
const VIDEO_METRICS_TABLE = process.env.VIDEO_METRICS_TABLE || 'VideoMetrics';

/**
 * YouTube Data Fetcher Lambda Handler
 * Fetches YouTube video data filtered by region and subject
 */
export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const { region, subject, startDate, endDate } = event.queryStringParameters || {};

    // Validate required parameters
    if (!region || !subject) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ error: 'Missing required parameters: region and subject' }),
      };
    }

    // Set default date range if not provided (last 6 months)
    const end = endDate || new Date().toISOString().split('T')[0];
    const start = startDate || new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Check cache first
    const cachedData = await getCachedMetrics(region, subject, start, end);
    if (cachedData.length > 0) {
      console.log('Returning cached data');
      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
          metrics: cachedData,
          cached: true,
        }),
      };
    }

    // Fetch fresh data from YouTube API
    console.log(`Fetching YouTube data for ${region} - ${subject}`);
    
    try {
      // Search for educational videos
      const searchResults = await searchEducationalVideos(subject, region, 50);
      
      if (searchResults.length === 0) {
        return {
          statusCode: 200,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
          body: JSON.stringify({
            metrics: [],
            message: 'No videos found for the specified criteria',
          }),
        };
      }

      // Get detailed statistics for videos
      const videoIds = searchResults.map(v => v.videoId);
      const videoDetails = await getVideoDetails(videoIds);

      // Filter by date range
      const filteredVideos = filterByDateRange(videoDetails, start, end);

      // Aggregate by date
      const aggregated = aggregateByDate(filteredVideos, region, subject);
      const metrics = Array.from(aggregated.values());

      // Cache the results in DynamoDB
      await cacheMetrics(metrics);

      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
          metrics,
          cached: false,
        }),
      };
    } catch (apiError: any) {
      // Handle quota exceeded error
      if (apiError.message?.includes('quota')) {
        return {
          statusCode: 429,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
          body: JSON.stringify({
            error: 'YouTube API quota exceeded. Please try again tomorrow.',
          }),
        };
      }
      throw apiError;
    }
  } catch (error) {
    console.error('Error in YouTubeDataFetcher:', error);
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};

/**
 * Get cached metrics from DynamoDB
 */
async function getCachedMetrics(
  region: string,
  subject: string,
  startDate: string,
  endDate: string
): Promise<YouTubeVideoMetric[]> {
  try {
    const result = await docClient.send(new QueryCommand({
      TableName: VIDEO_METRICS_TABLE,
      KeyConditionExpression: 'regionSubject = :rs AND #date BETWEEN :start AND :end',
      ExpressionAttributeNames: {
        '#date': 'date',
      },
      ExpressionAttributeValues: {
        ':rs': `${region}#${subject}`,
        ':start': startDate,
        ':end': endDate,
      },
    }));

    return (result.Items || []) as YouTubeVideoMetric[];
  } catch (error) {
    console.error('Error fetching cached metrics:', error);
    return [];
  }
}

/**
 * Cache metrics in DynamoDB
 */
async function cacheMetrics(metrics: YouTubeVideoMetric[]): Promise<void> {
  const promises = metrics.map(metric =>
    docClient.send(new PutCommand({
      TableName: VIDEO_METRICS_TABLE,
      Item: {
        ...metric,
        regionSubject: `${metric.region}#${metric.subject}`,
      },
    }))
  );

  await Promise.all(promises);
}
