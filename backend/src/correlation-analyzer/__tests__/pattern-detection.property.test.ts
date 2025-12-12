import * as fc from 'fast-check';
import { detectPattern } from '../pattern-detection';
import { ExamEvent, PopularitySpike } from '../../types';

/**
 * Feature: edu-youtube-exam-insights, Property 7: Pattern detection consistency
 * 
 * For any set of correlation data where spikes consistently occur N days before exams,
 * the system should identify this pattern and report N as the average lead time with
 * appropriate confidence.
 * 
 * Validates: Requirements 3.3, 3.4
 */

describe('Property 7: Pattern detection consistency', () => {
  it('should detect consistent pattern when all spikes occur at same lead time', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 5, max: 30 }), // Fixed lead time
        fc.integer({ min: 3, max: 10 }), // Number of spikes
        (leadTime, spikeCount) => {
          // Create spikes all at the same lead time
          const spikes: PopularitySpike[] = Array.from({ length: spikeCount }, (_, i) => ({
            date: `2024-01-${String(i + 1).padStart(2, '0')}`,
            magnitude: 50 + Math.random() * 50,
            daysBeforeExam: leadTime,
            topVideos: [],
          }));

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: '2024-02-15',
            source: 'https://example.com',
          };

          const result = detectPattern(spikes, exam);

          // Property: Average lead time should equal the consistent lead time
          // Confidence should be high (> 0.7) for consistent patterns
          return (
            result.averageLeadTime === leadTime &&
            result.confidence > 0.7
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should report lower confidence for inconsistent patterns', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.integer({ min: 1, max: 60 }),
          { minLength: 5, maxLength: 10 }
        ),
        (leadTimes) => {
          // Create spikes with varying lead times
          const spikes: PopularitySpike[] = leadTimes.map((lt, i) => ({
            date: `2024-01-${String(i + 1).padStart(2, '0')}`,
            magnitude: 50,
            daysBeforeExam: lt,
            topVideos: [],
          }));

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: '2024-02-15',
            source: 'https://example.com',
          };

          // Calculate standard deviation
          const mean = leadTimes.reduce((sum, lt) => sum + lt, 0) / leadTimes.length;
          const variance = leadTimes.reduce((sum, lt) => sum + Math.pow(lt - mean, 2), 0) / leadTimes.length;
          const stdDev = Math.sqrt(variance);

          const result = detectPattern(spikes, exam);

          // Property: Higher std dev should result in lower confidence
          // If std dev is high relative to mean, confidence should be lower
          if (stdDev > mean * 0.5) {
            return result.confidence < 0.6;
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should calculate average lead time correctly', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.integer({ min: 1, max: 50 }),
          { minLength: 1, maxLength: 20 }
        ),
        (leadTimes) => {
          const spikes: PopularitySpike[] = leadTimes.map((lt, i) => ({
            date: `2024-01-${String(i + 1).padStart(2, '0')}`,
            magnitude: 50,
            daysBeforeExam: lt,
            topVideos: [],
          }));

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: '2024-02-15',
            source: 'https://example.com',
          };

          const result = detectPattern(spikes, exam);

          // Calculate expected average
          const expectedAvg = Math.round(
            leadTimes.reduce((sum, lt) => sum + lt, 0) / leadTimes.length
          );

          // Property: Reported average should match calculated average
          return result.averageLeadTime === expectedAvg;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return zero confidence when no valid spikes exist', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 5 }),
        (count) => {
          // Create spikes with negative daysBeforeExam (invalid)
          const spikes: PopularitySpike[] = Array.from({ length: count }, (_, i) => ({
            date: `2024-01-${String(i + 1).padStart(2, '0')}`,
            magnitude: 50,
            daysBeforeExam: -1,
            topVideos: [],
          }));

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: '2024-02-15',
            source: 'https://example.com',
          };

          const result = detectPattern(spikes, exam);

          // Property: Should return zero confidence and correlation for invalid spikes
          return (
            result.confidence === 0 &&
            result.correlationScore === 0 &&
            result.averageLeadTime === 0
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should increase confidence with more data points', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 10, max: 20 }), // Fixed lead time
        (leadTime) => {
          // Create two sets of spikes: small and large
          const smallSet: PopularitySpike[] = Array.from({ length: 2 }, (_, i) => ({
            date: `2024-01-${String(i + 1).padStart(2, '0')}`,
            magnitude: 50,
            daysBeforeExam: leadTime,
            topVideos: [],
          }));

          const largeSet: PopularitySpike[] = Array.from({ length: 10 }, (_, i) => ({
            date: `2024-01-${String(i + 1).padStart(2, '0')}`,
            magnitude: 50,
            daysBeforeExam: leadTime,
            topVideos: [],
          }));

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: '2024-02-15',
            source: 'https://example.com',
          };

          const resultSmall = detectPattern(smallSet, exam);
          const resultLarge = detectPattern(largeSet, exam);

          // Property: More consistent data points should yield higher confidence
          return resultLarge.confidence >= resultSmall.confidence;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should generate pattern description', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 50 }),
        fc.integer({ min: 1, max: 10 }),
        (leadTime, spikeCount) => {
          const spikes: PopularitySpike[] = Array.from({ length: spikeCount }, (_, i) => ({
            date: `2024-01-${String(i + 1).padStart(2, '0')}`,
            magnitude: 50,
            daysBeforeExam: leadTime,
            topVideos: [],
          }));

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: '2024-02-15',
            source: 'https://example.com',
          };

          const result = detectPattern(spikes, exam);

          // Property: Pattern description should be a non-empty string
          return (
            typeof result.pattern === 'string' &&
            result.pattern.length > 0
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should produce correlation score between -1 and 1', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.integer({ min: 1, max: 50 }),
          { minLength: 1, maxLength: 20 }
        ),
        (leadTimes) => {
          const spikes: PopularitySpike[] = leadTimes.map((lt, i) => ({
            date: `2024-01-${String(i + 1).padStart(2, '0')}`,
            magnitude: 50 + i * 10,
            daysBeforeExam: lt,
            topVideos: [],
          }));

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: '2024-02-15',
            source: 'https://example.com',
          };

          const result = detectPattern(spikes, exam);

          // Property: Correlation score must be in valid range
          return result.correlationScore >= -1 && result.correlationScore <= 1;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should produce confidence score between 0 and 1', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.integer({ min: 1, max: 50 }),
          { minLength: 1, maxLength: 20 }
        ),
        (leadTimes) => {
          const spikes: PopularitySpike[] = leadTimes.map((lt, i) => ({
            date: `2024-01-${String(i + 1).padStart(2, '0')}`,
            magnitude: 50,
            daysBeforeExam: lt,
            topVideos: [],
          }));

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date: '2024-02-15',
            source: 'https://example.com',
          };

          const result = detectPattern(spikes, exam);

          // Property: Confidence must be in valid range
          return result.confidence >= 0 && result.confidence <= 1;
        }
      ),
      { numRuns: 100 }
    );
  });
});
