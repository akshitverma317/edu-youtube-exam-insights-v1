import * as fc from 'fast-check';
import { parseCalendar, serializeCalendar, ExamCalendar } from '../parser';
import { ExamEvent } from '../../types';

/**
 * Feature: edu-youtube-exam-insights, Property 3: Exam calendar parsing round-trip
 * 
 * For any valid exam calendar JSON structure, parsing the JSON and then serializing
 * it back should produce an equivalent data structure with all exam events preserved.
 * 
 * Validates: Requirements 2.1
 */

// Arbitrary for generating valid exam events
const examEventArbitrary = fc.record({
  id: fc.string({ minLength: 5, maxLength: 50 }).map(s => s.toLowerCase().replace(/[^a-z0-9]/g, '-')),
  name: fc.string({ minLength: 5, maxLength: 100 }),
  region: fc.constantFrom('India', 'US', 'UK', 'Canada'),
  subject: fc.constantFrom('Mathematics', 'Science', 'History', 'English', 'General', 'Physics', 'Chemistry', 'Biology'),
  level: fc.constantFrom('High School', 'Undergraduate', 'Graduate', 'Professional'),
  date: fc.date({ min: new Date('2020-01-01'), max: new Date('2030-12-31') })
    .map(d => d.toISOString().split('T')[0]),
  registrationDeadline: fc.option(
    fc.date({ min: new Date('2020-01-01'), max: new Date('2030-12-31') })
      .map(d => d.toISOString().split('T')[0]),
    { nil: undefined }
  ),
  source: fc.webUrl(),
});

// Arbitrary for generating valid exam calendars
const examCalendarArbitrary = fc.record({
  region: fc.constantFrom('India', 'US', 'UK', 'Canada'),
  year: fc.integer({ min: 2020, max: 2030 }),
  exams: fc.array(examEventArbitrary, { minLength: 0, maxLength: 20 }),
});

describe('Property 3: Exam calendar parsing round-trip', () => {
  it('should preserve all data through parse-serialize round-trip', () => {
    fc.assert(
      fc.property(
        examCalendarArbitrary,
        (calendar) => {
          // Serialize to JSON string
          const serialized = serializeCalendar(calendar);

          // Parse back to object
          const parsed = parseCalendar(serialized);

          // Property: Parsed object should be equivalent to original
          return (
            parsed.region === calendar.region &&
            parsed.year === calendar.year &&
            parsed.exams.length === calendar.exams.length &&
            parsed.exams.every((exam, i) => 
              deepEqual(exam, calendar.exams[i])
            )
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve exam event fields through round-trip', () => {
    fc.assert(
      fc.property(
        examCalendarArbitrary,
        (calendar) => {
          const serialized = serializeCalendar(calendar);
          const parsed = parseCalendar(serialized);

          // Property: Every exam event field should be preserved
          for (let i = 0; i < calendar.exams.length; i++) {
            const original = calendar.exams[i];
            const roundtripped = parsed.exams[i];

            if (
              original.id !== roundtripped.id ||
              original.name !== roundtripped.name ||
              original.region !== roundtripped.region ||
              original.subject !== roundtripped.subject ||
              original.level !== roundtripped.level ||
              original.date !== roundtripped.date ||
              original.source !== roundtripped.source ||
              original.registrationDeadline !== roundtripped.registrationDeadline
            ) {
              return false;
            }
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle empty exam arrays', () => {
    fc.assert(
      fc.property(
        fc.record({
          region: fc.constantFrom('India', 'US'),
          year: fc.integer({ min: 2020, max: 2030 }),
          exams: fc.constant([]),
        }),
        (calendar) => {
          const serialized = serializeCalendar(calendar);
          const parsed = parseCalendar(serialized);

          // Property: Empty arrays should remain empty
          return parsed.exams.length === 0;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve exam order through round-trip', () => {
    fc.assert(
      fc.property(
        examCalendarArbitrary,
        (calendar) => {
          fc.pre(calendar.exams.length > 1); // Need at least 2 exams to test order

          const serialized = serializeCalendar(calendar);
          const parsed = parseCalendar(serialized);

          // Property: Exam order should be preserved
          for (let i = 0; i < calendar.exams.length; i++) {
            if (calendar.exams[i].id !== parsed.exams[i].id) {
              return false;
            }
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle optional registrationDeadline field', () => {
    fc.assert(
      fc.property(
        examCalendarArbitrary,
        (calendar) => {
          const serialized = serializeCalendar(calendar);
          const parsed = parseCalendar(serialized);

          // Property: Optional fields should be preserved (or remain undefined)
          return parsed.exams.every((exam, i) => 
            exam.registrationDeadline === calendar.exams[i].registrationDeadline
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should be idempotent - multiple round-trips produce same result', () => {
    fc.assert(
      fc.property(
        examCalendarArbitrary,
        (calendar) => {
          // First round-trip
          const serialized1 = serializeCalendar(calendar);
          const parsed1 = parseCalendar(serialized1);

          // Second round-trip
          const serialized2 = serializeCalendar(parsed1);
          const parsed2 = parseCalendar(serialized2);

          // Property: Multiple round-trips should produce identical results
          return deepEqual(parsed1, parsed2);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve all metadata fields', () => {
    fc.assert(
      fc.property(
        examCalendarArbitrary,
        (calendar) => {
          const serialized = serializeCalendar(calendar);
          const parsed = parseCalendar(serialized);

          // Property: Region and year metadata should be preserved
          return (
            parsed.region === calendar.region &&
            parsed.year === calendar.year
          );
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Helper function for deep equality comparison
function deepEqual(obj1: any, obj2: any): boolean {
  if (obj1 === obj2) return true;
  
  if (typeof obj1 !== 'object' || typeof obj2 !== 'object' || obj1 === null || obj2 === null) {
    return false;
  }

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);

  if (keys1.length !== keys2.length) return false;

  for (const key of keys1) {
    if (!keys2.includes(key)) return false;
    if (!deepEqual(obj1[key], obj2[key])) return false;
  }

  return true;
}
