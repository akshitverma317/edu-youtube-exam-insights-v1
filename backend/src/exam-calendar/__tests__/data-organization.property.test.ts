import * as fc from 'fast-check';
import { filterBySubject, filterByLevel } from '../parser';
import { ExamEvent } from '../../types';

/**
 * Feature: edu-youtube-exam-insights, Property 4: Exam data organization
 * 
 * For any set of exam events stored in the system, querying by a specific region,
 * subject, and level combination should return only events matching all three criteria.
 * 
 * Validates: Requirements 2.2
 */

// Arbitrary for generating exam events
const examEventArbitrary = fc.record({
  id: fc.string(),
  name: fc.string(),
  region: fc.constantFrom('India', 'US', 'UK', 'Canada'),
  subject: fc.constantFrom('Mathematics', 'Science', 'History', 'English', 'General'),
  level: fc.constantFrom('High School', 'Undergraduate', 'Graduate', 'Professional'),
  date: fc.date().map(d => d.toISOString().split('T')[0]),
  source: fc.webUrl(),
});

describe('Property 4: Exam data organization', () => {
  it('should return only exams matching the subject filter', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('Mathematics', 'Science', 'History'),
        fc.array(examEventArbitrary, { minLength: 10, maxLength: 50 }),
        (targetSubject, allExams) => {
          const filtered = filterBySubject(allExams, targetSubject);

          // Property: All filtered exams must match the target subject or be "General"
          return filtered.every(exam => 
            exam.subject === targetSubject || exam.subject === 'General'
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return only exams matching the level filter', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('High School', 'Undergraduate', 'Graduate'),
        fc.array(examEventArbitrary, { minLength: 10, maxLength: 50 }),
        (targetLevel, allExams) => {
          const filtered = filterByLevel(allExams, targetLevel);

          // Property: All filtered exams must match the target level
          return filtered.every(exam => exam.level === targetLevel);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return exams matching both subject and level when filters are combined', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('Mathematics', 'Science'),
        fc.constantFrom('High School', 'Undergraduate'),
        fc.array(examEventArbitrary, { minLength: 10, maxLength: 50 }),
        (targetSubject, targetLevel, allExams) => {
          // Apply both filters
          const filteredBySubject = filterBySubject(allExams, targetSubject);
          const filteredByBoth = filterByLevel(filteredBySubject, targetLevel);

          // Property: All results must match both criteria
          return filteredByBoth.every(exam => 
            (exam.subject === targetSubject || exam.subject === 'General') &&
            exam.level === targetLevel
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not return exams that do not match the subject', () => {
    fc.assert(
      fc.property(
        fc.array(examEventArbitrary, { minLength: 10, maxLength: 50 }),
        (allExams) => {
          const filtered = filterBySubject(allExams, 'Mathematics');

          // Property: No exam with a different subject (except General) should be in results
          return !filtered.some(exam => 
            exam.subject !== 'Mathematics' && exam.subject !== 'General'
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not return exams that do not match the level', () => {
    fc.assert(
      fc.property(
        fc.array(examEventArbitrary, { minLength: 10, maxLength: 50 }),
        (allExams) => {
          const filtered = filterByLevel(allExams, 'Undergraduate');

          // Property: No exam with a different level should be in results
          return !filtered.some(exam => exam.level !== 'Undergraduate');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return empty array when no exams match filters', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.string(),
            name: fc.string(),
            region: fc.constant('UK'),
            subject: fc.constant('Art'),
            level: fc.constant('Graduate'),
            date: fc.date().map(d => d.toISOString().split('T')[0]),
            source: fc.webUrl(),
          }),
          { minLength: 1, maxLength: 20 }
        ),
        (allExams) => {
          // Filter for subject that doesn't exist
          const filtered = filterBySubject(allExams, 'Mathematics');

          // Property: Should return empty array
          return filtered.length === 0;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle "General" subject as matching all subjects', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('Mathematics', 'Science', 'History'),
        fc.array(
          fc.record({
            id: fc.string(),
            name: fc.string(),
            region: fc.constantFrom('India', 'US'),
            subject: fc.constant('General'),
            level: fc.constantFrom('High School', 'Undergraduate'),
            date: fc.date().map(d => d.toISOString().split('T')[0]),
            source: fc.webUrl(),
          }),
          { minLength: 5, maxLength: 20 }
        ),
        (targetSubject, generalExams) => {
          const filtered = filterBySubject(generalExams, targetSubject);

          // Property: All "General" exams should be included regardless of target subject
          return filtered.length === generalExams.length;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve exam data integrity during filtering', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('Mathematics', 'Science'),
        fc.array(examEventArbitrary, { minLength: 5, maxLength: 30 }),
        (targetSubject, allExams) => {
          const filtered = filterBySubject(allExams, targetSubject);

          // Property: Filtered exams should be exact references from original array
          return filtered.every(filteredExam => 
            allExams.some(originalExam => originalExam === filteredExam)
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain filter order independence', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('Mathematics', 'Science'),
        fc.constantFrom('High School', 'Undergraduate'),
        fc.array(examEventArbitrary, { minLength: 10, maxLength: 50 }),
        (targetSubject, targetLevel, allExams) => {
          // Apply filters in different orders
          const order1 = filterByLevel(filterBySubject(allExams, targetSubject), targetLevel);
          const order2 = filterBySubject(filterByLevel(allExams, targetLevel), targetSubject);

          // Property: Filter order should not affect results (same exams, possibly different order)
          if (order1.length !== order2.length) return false;

          // Check that both contain the same exam IDs
          const ids1 = new Set(order1.map(e => e.id));
          const ids2 = new Set(order2.map(e => e.id));

          return order1.every(e => ids2.has(e.id)) && order2.every(e => ids1.has(e.id));
        }
      ),
      { numRuns: 100 }
    );
  });
});
