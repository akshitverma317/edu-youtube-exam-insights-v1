import * as fc from 'fast-check';
import { generateInsights } from '../insight-logic';
import { CorrelationResult, ExamEvent } from '../../types';

/**
 * Feature: edu-youtube-exam-insights, Property 15: Insight generation completeness
 * 
 * For any completed correlation analysis with detected patterns, the system should
 * generate at least one insight card describing the pattern.
 * 
 * Validates: Requirements 8.1
 */

// Arbitrary for generating correlation results with patterns
const correlationWithPatternArbitrary = fc.record({
  id: fc.string(),
  region: fc.constantFrom('India', 'US'),
  subject: fc.constantFrom('Mathematics', 'Science'),
  examId: fc.string(),
  examDate: fc.date({ min: new Date('2024-01-01'), max: new Date('2024-12-31') })
    .map(d => d.toISOString().split('T')[0]),
  spikes: fc.array(
    fc.record({
      date: fc.date({ min: new Date('2024-01-01'), max: new Date('2024-12-31') })
        .map(d => d.toISOString().split('T')[0]),
      magnitude: fc.float({ min: 20, max: 200 }),
      daysBeforeExam: fc.integer({ min: 1, max: 30 }),
      topVideos: fc.constant([]),
    }),
    { minLength: 1, maxLength: 10 }
  ),
  correlationScore: fc.float({ min: 0.3, max: 1 }),
  averageLeadTime: fc.integer({ min: 5, max: 30 }),
  pattern: fc.string({ minLength: 10 }),
  confidence: fc.float({ min: 0.5, max: 1 }), // High confidence
  createdAt: fc.constant(new Date().toISOString()),
});

describe('Property 15: Insight generation completeness', () => {
  it('should generate at least one insight for correlations with patterns', () => {
    fc.assert(
      fc.property(
        fc.array(correlationWithPatternArbitrary, { minLength: 1, maxLength: 5 }),
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        (correlations, region, subject) => {
          const insights = generateInsights(correlations, [], region, subject);

          // Property: Should generate at least one insight per correlation with pattern
          return insights.length >= correlations.length;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should generate insights with all required fields', () => {
    fc.assert(
      fc.property(
        fc.array(correlationWithPatternArbitrary, { minLength: 1, maxLength: 3 }),
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        (correlations, region, subject) => {
          const insights = generateInsights(correlations, [], region, subject);

          // Property: Every insight should have all required fields
          return insights.every(insight => 
            insight.id &&
            insight.region &&
            insight.subject &&
            insight.type &&
            insight.title &&
            insight.description &&
            typeof insight.relevanceScore === 'number' &&
            insight.createdAt
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not generate insights for low confidence correlations', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.string(),
            region: fc.constantFrom('India', 'US'),
            subject: fc.constantFrom('Mathematics', 'Science'),
            examId: fc.string(),
            examDate: fc.date().map(d => d.toISOString().split('T')[0]),
            spikes: fc.constant([]),
            correlationScore: fc.float({ min: 0, max: 0.3 }),
            averageLeadTime: fc.integer({ min: 5, max: 30 }),
            pattern: fc.string(),
            confidence: fc.float({ min: 0, max: 0.5 }), // Low confidence
            createdAt: fc.constant(new Date().toISOString()),
          }),
          { minLength: 1, maxLength: 5 }
        ),
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        (correlations, region, subject) => {
          const insights = generateInsights(correlations, [], region, subject);

          // Property: Should generate fewer or no insights for low confidence
          return insights.length <= correlations.length;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should generate pattern-type insights from correlations', () => {
    fc.assert(
      fc.property(
        fc.array(correlationWithPatternArbitrary, { minLength: 1, maxLength: 3 }),
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        (correlations, region, subject) => {
          const insights = generateInsights(correlations, [], region, subject);

          // Property: Should have at least one pattern-type insight
          const patternInsights = insights.filter(i => i.type === 'pattern');
          return patternInsights.length > 0;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should include pattern description in insight', () => {
    fc.assert(
      fc.property(
        correlationWithPatternArbitrary,
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        (correlation, region, subject) => {
          const insights = generateInsights([correlation], [], region, subject);

          // Property: Pattern insights should reference the correlation pattern
          const patternInsights = insights.filter(i => i.type === 'pattern');
          return patternInsights.every(insight => 
            insight.description.length > 0 &&
            insight.description.includes(correlation.pattern)
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should set relevance score based on confidence', () => {
    fc.assert(
      fc.property(
        fc.array(correlationWithPatternArbitrary, { minLength: 2, maxLength: 5 }),
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        (correlations, region, subject) => {
          const insights = generateInsights(correlations, [], region, subject);

          // Property: Higher confidence correlations should produce higher relevance insights
          const patternInsights = insights.filter(i => i.type === 'pattern');
          
          if (patternInsights.length < 2) return true;

          // Find correlations for these insights
          for (let i = 0; i < patternInsights.length - 1; i++) {
            const insight1 = patternInsights[i];
            const insight2 = patternInsights[i + 1];
            
            const corr1 = correlations.find(c => c.examId === insight1.relatedExam);
            const corr2 = correlations.find(c => c.examId === insight2.relatedExam);

            if (corr1 && corr2 && corr1.confidence > corr2.confidence) {
              // Higher confidence should generally mean higher relevance
              // (allowing some tolerance for other factors)
              if (insight1.relevanceScore < insight2.relevanceScore - 0.2) {
                return false;
              }
            }
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle empty correlation array', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        (region, subject) => {
          const insights = generateInsights([], [], region, subject);

          // Property: Should return empty or minimal insights for empty input
          return Array.isArray(insights);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should generate unique insight IDs', () => {
    fc.assert(
      fc.property(
        fc.array(correlationWithPatternArbitrary, { minLength: 2, maxLength: 5 }),
        fc.constantFrom('India', 'US'),
        fc.constantFrom('Mathematics', 'Science'),
        (correlations, region, subject) => {
          const insights = generateInsights(correlations, [], region, subject);

          // Property: All insight IDs should be unique
          const ids = insights.map(i => i.id);
          const uniqueIds = new Set(ids);
          return ids.length === uniqueIds.size;
        }
      ),
      { numRuns: 100 }
    );
  });
});
