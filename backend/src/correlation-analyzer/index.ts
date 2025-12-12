import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { YouTubeVideoMetric, ExamEvent, CorrelationResult } from '../types';
import { detectSpikes, filterSignificantSpikes, mergeNearbySpikes } from './spike-detection';
import { alignSpikesWithExams, groupSpikesByExam } from './temporal-distance';
import { detectPattern } from './pattern-detection';

const dynamoClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(dynamoClient);
const CORRELATIONS_TABLE = process.env.CORRELATIONS_TABLE || 'Correlations';

interface AnalysisRequest {
  metrics: YouTubeVideoMetric[];
  exams: ExamEvent[];
  region: string;
  subject: string;
}

/**
 * Correlation Analyzer Lambda Handler
 * Analyzes correlation between YouTube trends and exam dates
 */
export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    if (!event.body) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ error: 'Request body is required' }),
      };
    }

    const request: AnalysisRequest = JSON.parse(event.body);

    // Validate request
    if (!request.metrics || !request.exams || !request.region || !request.subject) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ 
          error: 'Missing required fields: metrics, exams, region, subject' 
        }),
      };
    }

    console.log(`Analyzing correlation for ${request.region} - ${request.subject}`);
    console.log(`Metrics: ${request.metrics.length}, Exams: ${request.exams.length}`);

    // Step 1: Detect spikes in video metrics
    let spikes = detectSpikes(request.metrics);
    console.log(`Detected ${spikes.length} raw spikes`);

    // Step 2: Filter significant spikes
    spikes = filterSignificantSpikes(spikes, 20);
    console.log(`${spikes.length} significant spikes after filtering`);

    // Step 3: Merge nearby spikes
    spikes = mergeNearbySpikes(spikes, 3);
    console.log(`${spikes.length} spikes after merging`);

    // Step 4: Align spikes with exams
    const alignedSpikes = alignSpikesWithExams(spikes, request.exams);

    // Step 5: Group spikes by exam
    const spikesByExam = groupSpikesByExam(alignedSpikes, request.exams);

    // Step 6: Analyze patterns for each exam
    const correlations: CorrelationResult[] = [];

    for (const exam of request.exams) {
      const examSpikes = spikesByExam.get(exam.id) || [];
      
      if (examSpikes.length === 0) {
        console.log(`No spikes found for exam ${exam.id}`);
        continue;
      }

      const pattern = detectPattern(examSpikes, exam);

      const correlation: CorrelationResult = {
        id: `${request.region}#${request.subject}#${exam.id}`,
        region: request.region,
        subject: request.subject,
        examId: exam.id,
        examDate: exam.date,
        spikes: examSpikes,
        correlationScore: pattern.correlationScore,
        averageLeadTime: pattern.averageLeadTime,
        pattern: pattern.pattern,
        confidence: pattern.confidence,
        createdAt: new Date().toISOString(),
      };

      correlations.push(correlation);

      // Store in DynamoDB
      await storeCorrelation(correlation);
    }

    console.log(`Generated ${correlations.length} correlation results`);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        correlations,
        summary: {
          totalSpikes: alignedSpikes.length,
          examsAnalyzed: correlations.length,
          averageConfidence: correlations.length > 0
            ? correlations.reduce((sum, c) => sum + c.confidence, 0) / correlations.length
            : 0,
        },
      }),
    };
  } catch (error) {
    console.error('Error in CorrelationAnalyzer:', error);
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
 * Store correlation result in DynamoDB
 */
async function storeCorrelation(correlation: CorrelationResult): Promise<void> {
  await docClient.send(new PutCommand({
    TableName: CORRELATIONS_TABLE,
    Item: {
      ...correlation,
      regionSubject: `${correlation.region}#${correlation.subject}`,
    },
  }));
}
