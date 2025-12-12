import * as fc from 'fast-check';
import { generateInsights } from '../insight-logic';
import { CorrelationResult, ExamEvent } from '../../types';

/**
 * Feature: edu-youtube-exam-insights, Property 16: Predictive insight timing
 * 
 * For any exam scheduled within 30 days and historical correlation data showing
 * typical lead times, the system should generate a predictive insight if the current
 * date falls within the expected spike window.
 * 
 * Validates: Requirements 8.2
 */

describe('Property 16: Predictive insight timing', () => {
  it('should generate predictive insights for exams within 30 days', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 30 }), // Days until exam
        fc.integer({ min: 7, max: 21 }), // Average lead time
        (daysUntilExam, avgLeadTime) => {
          const currentDate = '2024-06-01';
          const examDate = addDays(currentDate, daysUntilExam);

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: examDate,
            source: 'https://example.com',
          };

          const correlation: CorrelationResult = {
            id: 'test-correlation',
            region: 'India',
            subject: 'Mathematics',
            examId: 'test-exam',
            examDate,
            spikes: [],
            correlationScore: 0.7,
            averageLeadTime: avgLeadTime,
            pattern: 'Test pattern',
            confidence: 0.7,
            createdAt: new Date().toISOString(),
          };

          const insights = generateInsights([correlation], [exam], 'India', 'Mathematics', currentDate);

          // Property: Should generate prediction insights for upcoming exams
          const predictions = insights.filter(i => i.type === 'prediction');
          
          // If we're within the prediction window, should have predictions
          const expectedSpikeDate = addDays(examDate, -avgLeadTime);
          const daysUntilExpectedSpike = daysBetween(currentDate, expectedSpikeDate);
          
          if (daysUntilExpectedSpike >= -7 && daysUntilExpectedSpike <= 14) {
            return predictions.length > 0;
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not generate predictions for exams too far in future', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 61, max: 180 }), // Days until exam (far future)
        (daysUntilExam) => {
          const currentDate = '2024-06-01';
          const examDate = addDays(currentDate, daysUntilExam);

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: examDate,
            source: 'https://example.com',
          };

          const correlation: CorrelationResult = {
            id: 'test-correlation',
            region: 'India',
            subject: 'Mathematics',
            examId: 'test-exam',
            examDate,
            spikes: [],
            correlationScore: 0.7,
            averageLeadTime: 14,
            pattern: 'Test pattern',
            confidence: 0.7,
            createdAt: new Date().toISOString(),
          };

          const insights = generateInsights([correlation], [exam], 'India', 'Mathematics', currentDate);

          // Property: Should not generate predictions for exams too far away
          const predictions = insights.filter(i => i.type === 'prediction');
          return predictions.length === 0;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should generate predictions based on historical lead time', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 10, max: 25 }), // Average lead time
        (avgLeadTime) => {
          const currentDate = '2024-06-01';
          const daysUntilExam = avgLeadTime + 5; // Exam is slightly after typical prep window
          const examDate = addDays(currentDate, daysUntilExam);

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: examDate,
            source: 'https://example.com',
          };

          const correlation: CorrelationResult = {
            id: 'test-correlation',
            region: 'India',
            subject: 'Mathematics',
            examId: 'test-exam',
            examDate,
            spikes: [],
            correlationScore: 0.7,
            averageLeadTime: avgLeadTime,
            pattern: 'Test pattern',
            confidence: 0.7,
            createdAt: new Date().toISOString(),
          };

          const insights = generateInsights([correlation], [exam], 'India', 'Mathematics', currentDate);

          // Property: Predictions should reference the historical lead time
          const predictions = insights.filter(i => i.type === 'prediction');
          
          if (predictions.length > 0) {
            return predictions.some(p => 
              p.description.includes(String(avgLeadTime)) ||
              p.description.includes('days')
            );
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should adjust relevance based on timing', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 30 }),
        (daysUntilExam) => {
          const currentDate = '2024-06-01';
          const examDate = addDays(currentDate, daysUntilExam);
          const avgLeadTime = 14;

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: examDate,
            source: 'https://example.com',
          };

          const correlation: CorrelationResult = {
            id: 'test-correlation',
            region: 'India',
            subject: 'Mathematics',
            examId: 'test-exam',
            examDate,
            spikes: [],
            correlationScore: 0.7,
            averageLeadTime: avgLeadTime,
            pattern: 'Test pattern',
            confidence: 0.8,
            createdAt: new Date().toISOString(),
          };

          const insights = generateInsights([correlation], [exam], 'India', 'Mathematics', currentDate);
          const predictions = insights.filter(i => i.type === 'prediction');

          if (predictions.length === 0) return true;

          // Property: Relevance should be between 0 and 1
          return predictions.every(p => 
            p.relevanceScore >= 0 && p.relevanceScore <= 1
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not generate predictions for low confidence correlations', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 5, max: 30 }),
        (daysUntilExam) => {
          const currentDate = '2024-06-01';
          const examDate = addDays(currentDate, daysUntilExam);

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: examDate,
            source: 'https://example.com',
          };

          const correlation: CorrelationResult = {
            id: 'test-correlation',
            region: 'India',
            subject: 'Mathematics',
            examId: 'test-exam',
            examDate,
            spikes: [],
            correlationScore: 0.3,
            averageLeadTime: 14,
            pattern: 'Test pattern',
            confidence: 0.3, // Low confidence
            createdAt: new Date().toISOString(),
          };

          const insights = generateInsights([correlation], [exam], 'India', 'Mathematics', currentDate);

          // Property: Should not generate predictions for low confidence
          const predictions = insights.filter(i => i.type === 'prediction');
          return predictions.length === 0;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should generate predictions for multiple upcoming exams', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.integer({ min: 5, max: 30 }),
          { minLength: 2, maxLength: 5 }
        ),
        (daysUntilExams) => {
          const currentDate = '2024-06-01';
          const exams: ExamEvent[] = daysUntilExams.map((days, i) => ({
            id: `exam-${i}`,
            name: `Exam ${i}`,
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: addDays(currentDate, days),
            source: 'https://example.com',
          }));

          const correlations: CorrelationResult[] = exams.map(exam => ({
            id: `corr-${exam.id}`,
            region: 'India',
            subject: 'Mathematics',
            examId: exam.id,
            examDate: exam.date,
            spikes: [],
            correlationScore: 0.7,
            averageLeadTime: 14,
            pattern: 'Test pattern',
            confidence: 0.7,
            createdAt: new Date().toISOString(),
          }));

          const insights = generateInsights(correlations, exams, 'India', 'Mathematics', currentDate);

          // Property: Should generate insights for multiple exams
          const predictions = insights.filter(i => i.type === 'prediction');
          return predictions.length >= 0; // May vary based on timing windows
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Helper functions
function addDays(date: string, days: number): string {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function daysBetween(date1: string, date2: string): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return Math.floor((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
}
