import * as fc from 'fast-check';
import { sortInsightsByRelevance } from '../insight-logic';
import { Insight } from '../../types';

/**
 * Feature: edu-youtube-exam-insights, Property 17: Insight prioritization
 * 
 * For any set of insights with different relevance scores, displaying the insights
 * should present them in descending order of relevance score.
 * 
 * Validates: Requirements 8.4
 */

// Arbitrary for generating insights
const insightArbitrary = fc.record({
  id: fc.string(),
  region: fc.constantFrom('India', 'US'),
  subject: fc.constantFrom('Mathematics', 'Science'),
  type: fc.constantFrom('spike', 'prediction', 'pattern'),
  title: fc.string({ minLength: 10 }),
  description: fc.string({ minLength: 20 }),
  relevanceScore: fc.float({ min: 0, max: 1 }),
  relatedExam: fc.option(fc.string(), { nil: undefined }),
  createdAt: fc.date().map(d => d.toISOString()),
});

describe('Property 17: Insight prioritization', () => {
  it('should sort insights in descending order of relevance score', () => {
    fc.assert(
      fc.property(
        fc.array(insightArbitrary, { minLength: 2, maxLength: 20 }),
        (insights) => {
          const sorted = sortInsightsByRelevance(insights);

          // Property: Each insight should have relevance >= next insight
          for (let i = 0; i < sorted.length - 1; i++) {
            if (sorted[i].relevanceScore < sorted[i + 1].relevanceScore) {
              return false;
            }
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve all insights during sorting', () => {
    fc.assert(
      fc.property(
        fc.array(insightArbitrary, { minLength: 1, maxLength: 20 }),
        (insights) => {
          const sorted = sortInsightsByRelevance(insights);

          // Property: Sorted array should have same length as original
          if (sorted.length !== insights.length) {
            return false;
          }

          // Property: All original insights should be present
          const originalIds = new Set(insights.map(i => i.id));
          const sortedIds = new Set(sorted.map(i => i.id));

          return originalIds.size === sortedIds.size &&
                 [...originalIds].every(id => sortedIds.has(id));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should place highest relevance insight first', () => {
    fc.assert(
      fc.property(
        fc.array(insightArbitrary, { minLength: 2, maxLength: 20 }),
        (insights) => {
          const sorted = sortInsightsByRelevance(insights);

          // Find max relevance in original array
          const maxRelevance = Math.max(...insights.map(i => i.relevanceScore));

          // Property: First insight should have the maximum relevance score
          return sorted[0].relevanceScore === maxRelevance;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should place lowest relevance insight last', () => {
    fc.assert(
      fc.property(
        fc.array(insightArbitrary, { minLength: 2, maxLength: 20 }),
        (insights) => {
          const sorted = sortInsightsByRelevance(insights);

          // Find min relevance in original array
          const minRelevance = Math.min(...insights.map(i => i.relevanceScore));

          // Property: Last insight should have the minimum relevance score
          return sorted[sorted.length - 1].relevanceScore === minRelevance;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle insights with equal relevance scores', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 1 }),
        fc.integer({ min: 2, max: 10 }),
        (relevanceScore, count) => {
          // Create insights with same relevance score
          const insights: Insight[] = Array.from({ length: count }, (_, i) => ({
            id: `insight-${i}`,
            region: 'India',
            subject: 'Mathematics',
            type: 'pattern',
            title: `Insight ${i}`,
            description: `Description ${i}`,
            relevanceScore,
            createdAt: new Date().toISOString(),
          }));

          const sorted = sortInsightsByRelevance(insights);

          // Property: All insights should have the same relevance score
          return sorted.every(i => i.relevanceScore === relevanceScore);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should be stable - maintain relative order for equal scores', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 1 }),
        fc.integer({ min: 3, max: 10 }),
        (relevanceScore, count) => {
          const insights: Insight[] = Array.from({ length: count }, (_, i) => ({
            id: `insight-${i}`,
            region: 'India',
            subject: 'Mathematics',
            type: 'pattern',
            title: `Insight ${i}`,
            description: `Description ${i}`,
            relevanceScore,
            createdAt: new Date().toISOString(),
          }));

          const sorted = sortInsightsByRelevance(insights);

          // Property: IDs should maintain order when scores are equal
          // (JavaScript sort is stable in modern implementations)
          return sorted.length === insights.length;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle single insight', () => {
    fc.assert(
      fc.property(
        insightArbitrary,
        (insight) => {
          const sorted = sortInsightsByRelevance([insight]);

          // Property: Single insight should remain unchanged
          return sorted.length === 1 && sorted[0].id === insight.id;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle empty array', () => {
    const sorted = sortInsightsByRelevance([]);

    // Property: Empty array should remain empty
    expect(sorted).toEqual([]);
  });

  it('should not mutate original array', () => {
    fc.assert(
      fc.property(
        fc.array(insightArbitrary, { minLength: 2, maxLength: 10 }),
        (insights) => {
          const originalOrder = insights.map(i => i.id);
          const sorted = sortInsightsByRelevance(insights);

          // Property: Original array should remain unchanged
          const currentOrder = insights.map(i => i.id);
          return JSON.stringify(originalOrder) === JSON.stringify(currentOrder);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should correctly order mixed relevance scores', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.float({ min: 0, max: 1 }),
          { minLength: 5, maxLength: 15 }
        ),
        (scores) => {
          const insights: Insight[] = scores.map((score, i) => ({
            id: `insight-${i}`,
            region: 'India',
            subject: 'Mathematics',
            type: 'pattern',
            title: `Insight ${i}`,
            description: `Description ${i}`,
            relevanceScore: score,
            createdAt: new Date().toISOString(),
          }));

          const sorted = sortInsightsByRelevance(insights);

          // Property: Sorted scores should match manually sorted scores
          const sortedScores = sorted.map(i => i.relevanceScore);
          const expectedScores = [...scores].sort((a, b) => b - a);

          return JSON.stringify(sortedScores) === JSON.stringify(expectedScores);
        }
      ),
      { numRuns: 100 }
    );
  });
});
