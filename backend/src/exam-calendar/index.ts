import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { loadExamCalendar, filterBySubject, filterByLevel, filterByDateRange, sortByDate } from './parser';
import { ExamEvent } from '../types';

// Simple in-memory cache for exam calendars (Lambda container reuse)
const calendarCache = new Map<string, { calendar: any; timestamp: number }>();
const CACHE_TTL = 3600000; // 1 hour in milliseconds

/**
 * Exam Calendar Service Lambda Handler
 * Loads and filters exam calendar data from S3
 */
export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const { region, subject, level, startDate, endDate, year } = event.queryStringParameters || {};

    // Validate required parameters
    if (!region) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ error: 'Missing required parameter: region' }),
      };
    }

    const calendarYear = year ? parseInt(year) : 2024;

    // Check cache first
    const cacheKey = `${region}-${calendarYear}`;
    const cached = calendarCache.get(cacheKey);
    const now = Date.now();

    let calendar;
    if (cached && (now - cached.timestamp) < CACHE_TTL) {
      console.log('Using cached calendar');
      calendar = cached.calendar;
    } else {
      // Load from S3
      console.log(`Loading exam calendar for ${region} ${calendarYear}`);
      try {
        calendar = await loadExamCalendar(region, calendarYear);
        
        // Update cache
        calendarCache.set(cacheKey, { calendar, timestamp: now });
      } catch (error: any) {
        console.error('Error loading exam calendar:', error);
        
        // Return empty result if calendar not found
        if (error.message?.includes('not found')) {
          return {
            statusCode: 200,
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({
              exams: [],
              message: `No exam calendar found for ${region} ${calendarYear}`,
            }),
          };
        }
        
        throw error;
      }
    }

    let exams: ExamEvent[] = calendar.exams;

    // Apply filters
    if (subject) {
      exams = filterBySubject(exams, subject);
    }

    if (level) {
      exams = filterByLevel(exams, level);
    }

    if (startDate && endDate) {
      exams = filterByDateRange(exams, startDate, endDate);
    }

    // Sort by date
    exams = sortByDate(exams);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        exams,
        region: calendar.region,
        year: calendar.year,
        totalCount: exams.length,
      }),
    };
  } catch (error) {
    console.error('Error in ExamCalendarService:', error);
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
