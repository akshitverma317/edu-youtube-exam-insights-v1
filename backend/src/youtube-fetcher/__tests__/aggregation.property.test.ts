import * as fc from 'fast-check';
import { aggregateByDate, calculateTotals } from '../aggregation';
import { YouTubeVideoDetails } from '../youtube-client';

/**
 * Feature: edu-youtube-exam-insights, Property 2: Aggregation correctness
 * 
 * For any collection of individual video metrics over a time period, the aggregated
 * view count, like count, and comment count should equal the sum of the individual
 * metrics for that period.
 * 
 * Validates: Requirements 1.2
 */

describe('Property 2: Aggregation correctness', () => {
  it('should aggregate view counts correctly - sum of parts equals whole', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        fc.array(
          fc.record({
            videoId: fc.string(),
            title: fc.string(),
            channelTitle: fc.string(),
            viewCount: fc.nat({ max: 1000000 }),
            likeCount: fc.nat({ max: 50000 }),
            commentCount: fc.nat({ max: 10000 }),
            publishedAt: fc.date({ min: new Date('2023-01-01'), max: new Date('2024-12-31') })
              .map(d => d.toISOString()),
          }),
          { minLength: 1, maxLength: 100 }
        ),
        (region, subject, videos) => {
          // Calculate expected total views
          const expectedTotalViews = videos.reduce((sum, v) => sum + v.viewCount, 0);

          // Aggregate by date
          const aggregated = aggregateByDate(videos, region, subject);
          const metrics = Array.from(aggregated.values());

          // Calculate actual total from aggregated data
          const actualTotalViews = metrics.reduce((sum, m) => sum + m.viewCount, 0);

          // Property: Aggregated total should equal sum of individual videos
          return actualTotalViews === expectedTotalViews;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should aggregate like counts correctly', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        fc.array(
          fc.record({
            videoId: fc.string(),
            title: fc.string(),
            channelTitle: fc.string(),
            viewCount: fc.nat({ max: 1000000 }),
            likeCount: fc.nat({ max: 50000 }),
            commentCount: fc.nat({ max: 10000 }),
            publishedAt: fc.date({ min: new Date('2023-01-01'), max: new Date('2024-12-31') })
              .map(d => d.toISOString()),
          }),
          { minLength: 1, maxLength: 100 }
        ),
        (region, subject, videos) => {
          const expectedTotalLikes = videos.reduce((sum, v) => sum + v.likeCount, 0);

          const aggregated = aggregateByDate(videos, region, subject);
          const metrics = Array.from(aggregated.values());

          const actualTotalLikes = metrics.reduce((sum, m) => sum + m.likeCount, 0);

          return actualTotalLikes === expectedTotalLikes;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should aggregate comment counts correctly', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        fc.array(
          fc.record({
            videoId: fc.string(),
            title: fc.string(),
            channelTitle: fc.string(),
            viewCount: fc.nat({ max: 1000000 }),
            likeCount: fc.nat({ max: 50000 }),
            commentCount: fc.nat({ max: 10000 }),
            publishedAt: fc.date({ min: new Date('2023-01-01'), max: new Date('2024-12-31') })
              .map(d => d.toISOString()),
          }),
          { minLength: 1, maxLength: 100 }
        ),
        (region, subject, videos) => {
          const expectedTotalComments = videos.reduce((sum, v) => sum + v.commentCount, 0);

          const aggregated = aggregateByDate(videos, region, subject);
          const metrics = Array.from(aggregated.values());

          const actualTotalComments = metrics.reduce((sum, m) => sum + m.commentCount, 0);

          return actualTotalComments === expectedTotalComments;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should aggregate all metrics correctly using calculateTotals helper', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        fc.array(
          fc.record({
            videoId: fc.string(),
            title: fc.string(),
            channelTitle: fc.string(),
            viewCount: fc.nat({ max: 1000000 }),
            likeCount: fc.nat({ max: 50000 }),
            commentCount: fc.nat({ max: 10000 }),
            publishedAt: fc.date({ min: new Date('2023-01-01'), max: new Date('2024-12-31') })
              .map(d => d.toISOString()),
          }),
          { minLength: 1, maxLength: 100 }
        ),
        (region, subject, videos) => {
          const expectedViews = videos.reduce((sum, v) => sum + v.viewCount, 0);
          const expectedLikes = videos.reduce((sum, v) => sum + v.likeCount, 0);
          const expectedComments = videos.reduce((sum, v) => sum + v.commentCount, 0);

          const aggregated = aggregateByDate(videos, region, subject);
          const metrics = Array.from(aggregated.values());
          const totals = calculateTotals(metrics);

          // Property: All three metrics should match
          return (
            totals.totalViews === expectedViews &&
            totals.totalLikes === expectedLikes &&
            totals.totalComments === expectedComments
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve total counts regardless of aggregation grouping', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        fc.array(
          fc.record({
            videoId: fc.string(),
            title: fc.string(),
            channelTitle: fc.string(),
            viewCount: fc.nat({ max: 100000 }),
            likeCount: fc.nat({ max: 5000 }),
            commentCount: fc.nat({ max: 1000 }),
            publishedAt: fc.date({ min: new Date('2023-01-01'), max: new Date('2024-12-31') })
              .map(d => d.toISOString()),
          }),
          { minLength: 5, maxLength: 50 }
        ),
        (region, subject, videos) => {
          const originalTotal = videos.reduce((sum, v) => sum + v.viewCount, 0);

          // Aggregate by date
          const aggregatedByDate = aggregateByDate(videos, region, subject);
          const metricsByDate = Array.from(aggregatedByDate.values());
          const totalByDate = metricsByDate.reduce((sum, m) => sum + m.viewCount, 0);

          // Property: Total should be the same regardless of how we group
          return totalByDate === originalTotal;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle empty video array', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        (region, subject) => {
          const videos: YouTubeVideoDetails[] = [];
          const aggregated = aggregateByDate(videos, region, subject);
          const metrics = Array.from(aggregated.values());

          // Property: Empty input should produce empty output with zero totals
          const totals = calculateTotals(metrics);
          return (
            metrics.length === 0 &&
            totals.totalViews === 0 &&
            totals.totalLikes === 0 &&
            totals.totalComments === 0
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not lose or create data during aggregation', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        fc.array(
          fc.record({
            videoId: fc.string(),
            title: fc.string(),
            channelTitle: fc.string(),
            viewCount: fc.nat({ max: 1000000 }),
            likeCount: fc.nat({ max: 50000 }),
            commentCount: fc.nat({ max: 10000 }),
            publishedAt: fc.date({ min: new Date('2023-01-01'), max: new Date('2024-12-31') })
              .map(d => d.toISOString()),
          }),
          { minLength: 1, maxLength: 100 }
        ),
        (region, subject, videos) => {
          const inputSum = videos.reduce(
            (acc, v) => acc + v.viewCount + v.likeCount + v.commentCount,
            0
          );

          const aggregated = aggregateByDate(videos, region, subject);
          const metrics = Array.from(aggregated.values());

          const outputSum = metrics.reduce(
            (acc, m) => acc + m.viewCount + m.likeCount + m.commentCount,
            0
          );

          // Property: Total sum of all metrics should be preserved
          return inputSum === outputSum;
        }
      ),
      { numRuns: 100 }
    );
  });
});
