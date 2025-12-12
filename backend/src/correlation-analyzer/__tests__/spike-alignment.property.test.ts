import * as fc from 'fast-check';
import { calculateDistanceToNearestExam, findNearestExam, alignSpikesWithExams } from '../temporal-distance';
import { ExamEvent, PopularitySpike } from '../../types';

/**
 * Feature: edu-youtube-exam-insights, Property 6: Spike-to-exam alignment
 * 
 * For any popularity spike and set of exam dates with matching subject and region,
 * the calculated temporal distance should equal the minimum number of days between
 * the spike date and any relevant exam date.
 * 
 * Validates: Requirements 3.1, 3.2
 */

// Arbitrary for generating exam events
const examEventArbitrary = fc.record({
  id: fc.string(),
  name: fc.string(),
  region: fc.constantFrom('India', 'US'),
  subject: fc.constantFrom('Mathematics', 'Science'),
  level: fc.constantFrom('High School', 'Undergraduate'),
  date: fc.date({ min: new Date('2024-01-01'), max: new Date('2024-12-31') })
    .map(d => d.toISOString().split('T')[0]),
  source: fc.webUrl(),
});

// Arbitrary for generating spikes
const spikeArbitrary = fc.record({
  date: fc.date({ min: new Date('2024-01-01'), max: new Date('2024-12-31') })
    .map(d => d.toISOString().split('T')[0]),
  magnitude: fc.float({ min: 20, max: 200 }),
  daysBeforeExam: fc.constant(0),
  topVideos: fc.constant([]),
});

describe('Property 6: Spike-to-exam alignment', () => {
  it('should calculate distance as minimum days to any future exam', () => {
    fc.assert(
      fc.property(
        spikeArbitrary,
        fc.array(examEventArbitrary, { minLength: 1, maxLength: 10 }),
        (spike, exams) => {
          const calculatedDistance = calculateDistanceToNearestExam(spike.date, exams);

          // Manually calculate expected minimum distance
          const spikeDate = new Date(spike.date);
          let expectedMin = Infinity;

          for (const exam of exams) {
            const examDate = new Date(exam.date);
            const days = Math.floor((examDate.getTime() - spikeDate.getTime()) / (1000 * 60 * 60 * 24));
            
            if (days >= 0 && days < expectedMin) {
              expectedMin = days;
            }
          }

          // Property: Calculated distance should equal manually computed minimum
          return calculatedDistance === expectedMin;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should only consider future exams (not past exams)', () => {
    fc.assert(
      fc.property(
        fc.date({ min: new Date('2024-06-01'), max: new Date('2024-06-30') })
          .map(d => d.toISOString().split('T')[0]),
        fc.array(
          fc.record({
            id: fc.string(),
            name: fc.string(),
            region: fc.constant('India'),
            subject: fc.constant('Mathematics'),
            level: fc.constant('High School'),
            date: fc.date({ min: new Date('2024-01-01'), max: new Date('2024-05-31') })
              .map(d => d.toISOString().split('T')[0]),
            source: fc.webUrl(),
          }),
          { minLength: 1, maxLength: 5 }
        ),
        (spikeDate, pastExams) => {
          const distance = calculateDistanceToNearestExam(spikeDate, pastExams);

          // Property: Distance should be Infinity when all exams are in the past
          return distance === Infinity;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should find the correct nearest exam', () => {
    fc.assert(
      fc.property(
        spikeArbitrary,
        fc.array(examEventArbitrary, { minLength: 2, maxLength: 10 }),
        (spike, exams) => {
          const nearestExam = findNearestExam(spike.date, exams);

          if (!nearestExam) {
            // All exams are in the past
            return true;
          }

          const spikeDate = new Date(spike.date);
          const nearestDate = new Date(nearestExam.date);
          const nearestDistance = Math.floor((nearestDate.getTime() - spikeDate.getTime()) / (1000 * 60 * 60 * 24));

          // Property: No other future exam should be closer
          for (const exam of exams) {
            const examDate = new Date(exam.date);
            const distance = Math.floor((examDate.getTime() - spikeDate.getTime()) / (1000 * 60 * 60 * 24));
            
            if (distance >= 0 && distance < nearestDistance) {
              return false; // Found a closer exam
            }
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should align all spikes with correct distances', () => {
    fc.assert(
      fc.property(
        fc.array(spikeArbitrary, { minLength: 1, maxLength: 10 }),
        fc.array(examEventArbitrary, { minLength: 1, maxLength: 5 }),
        (spikes, exams) => {
          const aligned = alignSpikesWithExams(spikes, exams);

          // Property: Each aligned spike should have correct distance
          return aligned.every((alignedSpike, i) => {
            const expectedDistance = calculateDistanceToNearestExam(spikes[i].date, exams);
            const actualDistance = alignedSpike.daysBeforeExam === -1 ? Infinity : alignedSpike.daysBeforeExam;
            return actualDistance === expectedDistance;
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle spike on same day as exam (distance = 0)', () => {
    fc.assert(
      fc.property(
        fc.date({ min: new Date('2024-01-01'), max: new Date('2024-12-31') })
          .map(d => d.toISOString().split('T')[0]),
        (date) => {
          const spike: PopularitySpike = {
            date,
            magnitude: 50,
            daysBeforeExam: 0,
            topVideos: [],
          };

          const exam: ExamEvent = {
            id: 'test-exam',
            name: 'Test Exam',
            region: 'India',
            subject: 'Mathematics',
            level: 'High School',
            date,
            source: 'https://example.com',
          };

          const distance = calculateDistanceToNearestExam(spike.date, [exam]);

          // Property: Distance should be 0 when spike and exam are on same day
          return distance === 0;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return Infinity when no exams exist', () => {
    fc.assert(
      fc.property(
        spikeArbitrary,
        (spike) => {
          const distance = calculateDistanceToNearestExam(spike.date, []);

          // Property: Distance should be Infinity when no exams exist
          return distance === Infinity;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should calculate consistent distances regardless of exam order', () => {
    fc.assert(
      fc.property(
        spikeArbitrary,
        fc.array(examEventArbitrary, { minLength: 2, maxLength: 10 }),
        (spike, exams) => {
          // Calculate distance with original order
          const distance1 = calculateDistanceToNearestExam(spike.date, exams);

          // Shuffle exams
          const shuffled = [...exams].sort(() => Math.random() - 0.5);
          const distance2 = calculateDistanceToNearestExam(spike.date, shuffled);

          // Property: Distance should be same regardless of exam order
          return distance1 === distance2;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve spike data during alignment', () => {
    fc.assert(
      fc.property(
        fc.array(spikeArbitrary, { minLength: 1, maxLength: 10 }),
        fc.array(examEventArbitrary, { minLength: 1, maxLength: 5 }),
        (spikes, exams) => {
          const aligned = alignSpikesWithExams(spikes, exams);

          // Property: All original spike data should be preserved except daysBeforeExam
          return aligned.every((alignedSpike, i) => {
            const original = spikes[i];
            return (
              alignedSpike.date === original.date &&
              alignedSpike.magnitude === original.magnitude &&
              alignedSpike.topVideos === original.topVideos
            );
          });
        }
      ),
      { numRuns: 100 }
    );
  });
});
