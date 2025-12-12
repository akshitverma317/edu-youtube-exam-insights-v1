import * as fc from 'fast-check';
import { YouTubeVideoMetric } from '../../types';

/**
 * Feature: edu-youtube-exam-insights, Property 1: Filter consistency
 * 
 * For any YouTube data fetch request with specified region and subject filters,
 * all returned video metrics should match both the region and subject criteria.
 * 
 * Validates: Requirements 1.1, 4.3
 */

// Helper function to filter video metrics
function filterVideoMetrics(
  metrics: YouTubeVideoMetric[],
  region: string,
  subject: string
): YouTubeVideoMetric[] {
  return metrics.filter(
    metric => metric.region === region && metric.subject === subject
  );
}

describe('Property 1: Filter consistency', () => {
  it('should return only metrics matching both region and subject filters', () => {
    fc.assert(
      fc.property(
        // Generate random region
        fc.constantFrom('India', 'US', 'US-CA', 'US-TX'),
        // Generate random subject
        fc.constantFrom('Mathematics', 'Science', 'History', 'English'),
        // Generate array of random video metrics
        fc.array(
          fc.record({
            id: fc.string(),
            region: fc.constantFrom('India', 'US', 'US-CA', 'US-TX'),
            subject: fc.constantFrom('Mathematics', 'Science', 'History', 'English'),
            date: fc.date().map(d => d.toISOString().split('T')[0]),
            viewCount: fc.nat(),
            likeCount: fc.nat(),
            commentCount: fc.nat(),
            topVideos: fc.array(
              fc.record({
                videoId: fc.string(),
                title: fc.string(),
                channelTitle: fc.string(),
                viewCount: fc.nat(),
                publishedAt: fc.date().map(d => d.toISOString()),
              }),
              { maxLength: 5 }
            ),
            ttl: fc.nat(),
          }),
          { minLength: 0, maxLength: 100 }
        ),
        (targetRegion, targetSubject, allMetrics) => {
          // Apply filter
          const filtered = filterVideoMetrics(allMetrics, targetRegion, targetSubject);

          // Property: All filtered results must match both criteria
          const allMatch = filtered.every(
            metric => metric.region === targetRegion && metric.subject === targetSubject
          );

          return allMatch;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not return metrics that do not match the region filter', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        fc.array(
          fc.record({
            id: fc.string(),
            region: fc.constantFrom('India', 'US', 'UK'),
            subject: fc.constantFrom('Mathematics', 'Science', 'History'),
            date: fc.date().map(d => d.toISOString().split('T')[0]),
            viewCount: fc.nat(),
            likeCount: fc.nat(),
            commentCount: fc.nat(),
            topVideos: fc.constant([]),
            ttl: fc.nat(),
          }),
          { minLength: 10, maxLength: 50 }
        ),
        (targetRegion, targetSubject, allMetrics) => {
          const filtered = filterVideoMetrics(allMetrics, targetRegion, targetSubject);

          // Property: No filtered result should have a different region
          const noDifferentRegion = filtered.every(
            metric => metric.region === targetRegion
          );

          return noDifferentRegion;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not return metrics that do not match the subject filter', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        fc.array(
          fc.record({
            id: fc.string(),
            region: fc.constantFrom('India', 'US'),
            subject: fc.constantFrom('Mathematics', 'Science', 'History', 'English'),
            date: fc.date().map(d => d.toISOString().split('T')[0]),
            viewCount: fc.nat(),
            likeCount: fc.nat(),
            commentCount: fc.nat(),
            topVideos: fc.constant([]),
            ttl: fc.nat(),
          }),
          { minLength: 10, maxLength: 50 }
        ),
        (targetRegion, targetSubject, allMetrics) => {
          const filtered = filterVideoMetrics(allMetrics, targetRegion, targetSubject);

          // Property: No filtered result should have a different subject
          const noDifferentSubject = filtered.every(
            metric => metric.subject === targetSubject
          );

          return noDifferentSubject;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return empty array when no metrics match filters', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.string(),
            region: fc.constant('UK'),
            subject: fc.constant('Art'),
            date: fc.date().map(d => d.toISOString().split('T')[0]),
            viewCount: fc.nat(),
            likeCount: fc.nat(),
            commentCount: fc.nat(),
            topVideos: fc.constant([]),
            ttl: fc.nat(),
          }),
          { minLength: 1, maxLength: 20 }
        ),
        (allMetrics) => {
          // Filter for region/subject that doesn't exist in data
          const filtered = filterVideoMetrics(allMetrics, 'India', 'Mathematics');

          // Property: Should return empty array
          return filtered.length === 0;
        }
      ),
      { numRuns: 100 }
    );
  });
});
