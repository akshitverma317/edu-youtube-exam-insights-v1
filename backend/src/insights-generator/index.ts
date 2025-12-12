import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { CorrelationResult, ExamEvent, Insight } from '../types';
import { generateInsights, sortInsightsByRelevance, filterByRelevance } from './insight-logic';

const dynamoClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(dynamoClient);
const s3Client = new S3Client({});

const CORRELATIONS_TABLE = process.env.CORRELATIONS_TABLE || 'Correlations';
const INSIGHTS_TABLE = process.env.INSIGHTS_TABLE || 'Insights';
const EXAM_CALENDAR_BUCKET = process.env.EXAM_CALENDAR_BUCKET || '';

/**
 * Insights Generator Lambda Handler
 * Generates natural language insights from correlation data
 */
export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const { region, subject, currentDate } = event.queryStringParameters || {};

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

    const today = currentDate || new Date().toISOString().split('T')[0];

    console.log(`Generating insights for ${region} - ${subject} on ${today}`);

    // Step 1: Load correlation data from DynamoDB
    const correlations = await loadCorrelations(region, subject);
    console.log(`Loaded ${correlations.length} correlations`);

    if (correlations.length === 0) {
      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
          insights: [],
          message: 'No correlation data available for this region and subject',
        }),
      };
    }

    // Step 2: Load upcoming exams
    const upcomingExams = await loadUpcomingExams(region, subject, today);
    console.log(`Found ${upcomingExams.length} upcoming exams`);

    // Step 3: Generate insights
    let insights = generateInsights(correlations, upcomingExams, region, subject, today);
    console.log(`Generated ${insights.length} raw insights`);

    // Step 4: Filter by relevance
    insights = filterByRelevance(insights, 0.3);
    console.log(`${insights.length} insights after filtering`);

    // Step 5: Sort by relevance
    insights = sortInsightsByRelevance(insights);

    // Step 6: Store insights in DynamoDB
    await storeInsights(insights, region, subject);

    // Step 7: Return top insights
    const topInsights = insights.slice(0, 10);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        insights: topInsights,
        totalCount: insights.length,
        generatedAt: new Date().toISOString(),
      }),
    };
  } catch (error) {
    console.error('Error in InsightsGenerator:', error);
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
 * Load correlation results from DynamoDB
 */
async function loadCorrelations(region: string, subject: string): Promise<CorrelationResult[]> {
  try {
    const result = await docClient.send(new QueryCommand({
      TableName: CORRELATIONS_TABLE,
      KeyConditionExpression: 'regionSubject = :rs',
      ExpressionAttributeValues: {
        ':rs': `${region}#${subject}`,
      },
    }));

    return (result.Items || []) as CorrelationResult[];
  } catch (error) {
    console.error('Error loading correlations:', error);
    return [];
  }
}

/**
 * Load upcoming exams from S3
 */
async function loadUpcomingExams(
  region: string,
  subject: string,
  currentDate: string
): Promise<ExamEvent[]> {
  try {
    const year = new Date(currentDate).getFullYear();
    const key = `${region.toLowerCase()}-${year}.json`;

    const command = new GetObjectCommand({
      Bucket: EXAM_CALENDAR_BUCKET,
      Key: key,
    });

    const response = await s3Client.send(command);
    
    if (!response.Body) {
      return [];
    }

    const bodyString = await response.Body.transformToString();
    const calendar = JSON.parse(bodyString);

    // Filter for upcoming exams
    const allExams: ExamEvent[] = calendar.exams || [];
    const upcoming = allExams.filter(exam => {
      const examDate = new Date(exam.date);
      const current = new Date(currentDate);
      const daysUntil = Math.floor((examDate.getTime() - current.getTime()) / (1000 * 60 * 60 * 24));
      
      // Include exams within next 60 days
      return daysUntil > 0 && daysUntil <= 60 &&
             (exam.subject === subject || exam.subject === 'General');
    });

    return upcoming;
  } catch (error) {
    console.error('Error loading upcoming exams:', error);
    return [];
  }
}

/**
 * Store insights in DynamoDB
 */
async function storeInsights(insights: Insight[], region: string, subject: string): Promise<void> {
  const promises = insights.map(insight =>
    docClient.send(new PutCommand({
      TableName: INSIGHTS_TABLE,
      Item: {
        ...insight,
        regionSubject: `${region}#${subject}`,
        ttl: Math.floor(Date.now() / 1000) + 90 * 24 * 60 * 60, // 90 days TTL
      },
    }))
  );

  await Promise.all(promises);
}
