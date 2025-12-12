import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { ExamEvent } from '../types';

const s3Client = new S3Client({});
const EXAM_CALENDAR_BUCKET = process.env.EXAM_CALENDAR_BUCKET || '';

export interface ExamCalendar {
  region: string;
  year: number;
  exams: ExamEvent[];
}

/**
 * Load exam calendar from S3
 */
export async function loadExamCalendar(region: string, year: number = 2024): Promise<ExamCalendar> {
  const key = `${region.toLowerCase()}-${year}.json`;
  
  try {
    const command = new GetObjectCommand({
      Bucket: EXAM_CALENDAR_BUCKET,
      Key: key,
    });

    const response = await s3Client.send(command);
    
    if (!response.Body) {
      throw new Error('Empty response from S3');
    }

    const bodyString = await response.Body.transformToString();
    const calendar = JSON.parse(bodyString) as ExamCalendar;

    // Validate the calendar structure
    validateCalendar(calendar);

    return calendar;
  } catch (error: any) {
    if (error.name === 'NoSuchKey') {
      console.warn(`Exam calendar not found: ${key}`);
      return {
        region,
        year,
        exams: [],
      };
    }
    console.error(`Error loading exam calendar ${key}:`, error);
    throw error;
  }
}

/**
 * Validate exam calendar structure
 */
function validateCalendar(calendar: any): void {
  if (!calendar.region || typeof calendar.region !== 'string') {
    throw new Error('Invalid calendar: missing or invalid region');
  }

  if (!calendar.year || typeof calendar.year !== 'number') {
    throw new Error('Invalid calendar: missing or invalid year');
  }

  if (!Array.isArray(calendar.exams)) {
    throw new Error('Invalid calendar: exams must be an array');
  }

  // Validate each exam event
  for (const exam of calendar.exams) {
    validateExamEvent(exam);
  }
}

/**
 * Validate individual exam event
 */
function validateExamEvent(exam: any): void {
  const requiredFields = ['id', 'name', 'region', 'subject', 'level', 'date', 'source'];
  
  for (const field of requiredFields) {
    if (!exam[field]) {
      throw new Error(`Invalid exam event: missing required field '${field}'`);
    }
  }

  // Validate date format (ISO 8601)
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(exam.date)) {
    throw new Error(`Invalid exam event: date must be in ISO 8601 format (YYYY-MM-DD)`);
  }

  if (exam.registrationDeadline && !dateRegex.test(exam.registrationDeadline)) {
    throw new Error(`Invalid exam event: registrationDeadline must be in ISO 8601 format`);
  }
}

/**
 * Filter exams by subject
 */
export function filterBySubject(exams: ExamEvent[], subject: string): ExamEvent[] {
  // "General" subject matches all exams
  if (subject === 'General') {
    return exams;
  }

  return exams.filter(exam => 
    exam.subject === subject || exam.subject === 'General'
  );
}

/**
 * Filter exams by level
 */
export function filterByLevel(exams: ExamEvent[], level: string): ExamEvent[] {
  return exams.filter(exam => exam.level === level);
}

/**
 * Filter exams by date range
 */
export function filterByDateRange(
  exams: ExamEvent[],
  startDate: string,
  endDate: string
): ExamEvent[] {
  const start = new Date(startDate);
  const end = new Date(endDate);

  return exams.filter(exam => {
    const examDate = new Date(exam.date);
    return examDate >= start && examDate <= end;
  });
}

/**
 * Sort exams by date
 */
export function sortByDate(exams: ExamEvent[]): ExamEvent[] {
  return [...exams].sort((a, b) => {
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });
}

/**
 * Parse and serialize exam calendar (for round-trip testing)
 */
export function serializeCalendar(calendar: ExamCalendar): string {
  return JSON.stringify(calendar, null, 2);
}

export function parseCalendar(jsonString: string): ExamCalendar {
  const calendar = JSON.parse(jsonString) as ExamCalendar;
  validateCalendar(calendar);
  return calendar;
}
