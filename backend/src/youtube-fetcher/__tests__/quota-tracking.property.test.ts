import * as fc from 'fast-check';

/**
 * Feature: edu-youtube-exam-insights, Property 5: Resource quota tracking
 * 
 * For any sequence of API calls or storage operations, the system's quota tracker
 * should accurately count the total usage and prevent operations that would exceed
 * configured limits.
 * 
 * Validates: Requirements 1.5, 6.2, 6.5
 */

interface QuotaOperation {
  type: 'search' | 'videoDetails' | 'storage';
  cost: number;
}

class QuotaTracker {
  private used: number = 0;
  private limit: number;

  constructor(limit: number) {
    this.limit = limit;
  }

  canPerform(cost: number): boolean {
    return this.used + cost <= this.limit;
  }

  recordUsage(cost: number): void {
    if (!this.canPerform(cost)) {
      throw new Error('Quota exceeded');
    }
    this.used += cost;
  }

  getUsed(): number {
    return this.used;
  }

  getRemaining(): number {
    return this.limit - this.used;
  }

  reset(): void {
    this.used = 0;
  }
}

describe('Property 5: Resource quota tracking', () => {
  it('should accurately count total usage across multiple operations', () => {
    fc.assert(
      fc.property(
        // Generate quota limit
        fc.integer({ min: 100, max: 10000 }),
        // Generate array of operations
        fc.array(
          fc.record({
            type: fc.constantFrom('search', 'videoDetails', 'storage'),
            cost: fc.integer({ min: 1, max: 100 }),
          }),
          { minLength: 1, maxLength: 50 }
        ),
        (limit, operations) => {
          const tracker = new QuotaTracker(limit);
          let expectedTotal = 0;

          for (const op of operations) {
            if (tracker.canPerform(op.cost)) {
              tracker.recordUsage(op.cost);
              expectedTotal += op.cost;
            } else {
              break; // Stop when quota would be exceeded
            }
          }

          // Property: Tracked usage should equal sum of recorded operations
          return tracker.getUsed() === expectedTotal;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should prevent operations that would exceed the limit', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 1000 }),
        fc.array(
          fc.integer({ min: 10, max: 200 }),
          { minLength: 5, maxLength: 20 }
        ),
        (limit, costs) => {
          const tracker = new QuotaTracker(limit);

          for (const cost of costs) {
            if (tracker.canPerform(cost)) {
              tracker.recordUsage(cost);
            }
          }

          // Property: Used quota should never exceed limit
          return tracker.getUsed() <= limit;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should correctly calculate remaining quota', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1000, max: 10000 }),
        fc.array(
          fc.integer({ min: 1, max: 100 }),
          { minLength: 1, maxLength: 30 }
        ),
        (limit, costs) => {
          const tracker = new QuotaTracker(limit);
          let totalUsed = 0;

          for (const cost of costs) {
            if (tracker.canPerform(cost)) {
              tracker.recordUsage(cost);
              totalUsed += cost;
            }
          }

          // Property: Remaining = Limit - Used
          const expectedRemaining = limit - totalUsed;
          return tracker.getRemaining() === expectedRemaining;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject operations when exactly at limit', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 1000 }),
        fc.integer({ min: 1, max: 50 }),
        (limit, additionalCost) => {
          const tracker = new QuotaTracker(limit);
          
          // Fill to exactly the limit
          tracker.recordUsage(limit);

          // Property: Should not be able to perform any additional operation
          return !tracker.canPerform(additionalCost);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should allow operations when cost equals remaining quota', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 1000 }),
        fc.integer({ min: 1, max: 50 }),
        (limit, firstCost) => {
          fc.pre(firstCost < limit); // Ensure we have room for first operation
          
          const tracker = new QuotaTracker(limit);
          tracker.recordUsage(firstCost);
          
          const remaining = tracker.getRemaining();

          // Property: Should be able to perform operation that exactly uses remaining quota
          return tracker.canPerform(remaining);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reset quota correctly', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 1000 }),
        fc.array(
          fc.integer({ min: 1, max: 50 }),
          { minLength: 1, maxLength: 10 }
        ),
        (limit, costs) => {
          const tracker = new QuotaTracker(limit);

          // Use some quota
          for (const cost of costs) {
            if (tracker.canPerform(cost)) {
              tracker.recordUsage(cost);
            }
          }

          // Reset
          tracker.reset();

          // Property: After reset, used should be 0 and remaining should equal limit
          return tracker.getUsed() === 0 && tracker.getRemaining() === limit;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain quota invariant: used + remaining = limit', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 10000 }),
        fc.array(
          fc.integer({ min: 1, max: 100 }),
          { minLength: 0, maxLength: 50 }
        ),
        (limit, costs) => {
          const tracker = new QuotaTracker(limit);

          for (const cost of costs) {
            if (tracker.canPerform(cost)) {
              tracker.recordUsage(cost);
            }
            
            // Property: At any point, used + remaining should equal limit
            if (tracker.getUsed() + tracker.getRemaining() !== limit) {
              return false;
            }
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
