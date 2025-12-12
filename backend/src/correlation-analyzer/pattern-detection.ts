import { PopularitySpike, CorrelationResult, ExamEvent } from '../types';
import { calculateAverageLeadTime, calculateLeadTimeStdDev } from './temporal-distance';

/**
 * Detect patterns in spike-exam correlations
 */
export function detectPattern(
  spikes: PopularitySpike[],
  exam: ExamEvent
): {
  pattern: string;
  confidence: number;
  correlationScore: number;
  averageLeadTime: number;
} {
  const validSpikes = spikes.filter(s => s.daysBeforeExam >= 0);

  if (validSpikes.length === 0) {
    return {
      pattern: 'No correlation detected',
      confidence: 0,
      correlationScore: 0,
      averageLeadTime: 0,
    };
  }

  const avgLeadTime = calculateAverageLeadTime(validSpikes);
  const stdDev = calculateLeadTimeStdDev(validSpikes);
  
  // Calculate confidence based on consistency (lower std dev = higher confidence)
  const confidence = calculateConfidence(validSpikes.length, stdDev, avgLeadTime);
  
  // Calculate correlation score
  const correlationScore = calculateCorrelationScore(validSpikes, avgLeadTime);

  // Generate pattern description
  const pattern = generatePatternDescription(validSpikes, avgLeadTime, stdDev);

  return {
    pattern,
    confidence,
    correlationScore,
    averageLeadTime: avgLeadTime,
  };
}

/**
 * Calculate confidence score (0 to 1)
 */
function calculateConfidence(
  spikeCount: number,
  stdDev: number,
  avgLeadTime: number
): number {
  // More spikes = higher confidence
  const countFactor = Math.min(spikeCount / 10, 1);

  // Lower standard deviation = higher confidence
  const consistencyFactor = avgLeadTime > 0 
    ? Math.max(0, 1 - (stdDev / avgLeadTime))
    : 0;

  // Combined confidence
  const confidence = (countFactor * 0.4 + consistencyFactor * 0.6);

  return Math.max(0, Math.min(1, confidence));
}

/**
 * Calculate correlation score (-1 to 1)
 */
function calculateCorrelationScore(
  spikes: PopularitySpike[],
  avgLeadTime: number
): number {
  if (spikes.length === 0 || avgLeadTime === 0) {
    return 0;
  }

  // Check if spikes cluster around the average lead time
  const withinRange = spikes.filter(s => 
    Math.abs(s.daysBeforeExam - avgLeadTime) <= 7
  ).length;

  const clusteringRatio = withinRange / spikes.length;

  // Check if spike magnitudes increase as exam approaches
  const sortedByDistance = [...spikes].sort((a, b) => a.daysBeforeExam - b.daysBeforeExam);
  let increasingTrend = 0;
  
  for (let i = 1; i < sortedByDistance.length; i++) {
    if (sortedByDistance[i].magnitude >= sortedByDistance[i - 1].magnitude) {
      increasingTrend++;
    }
  }

  const trendRatio = sortedByDistance.length > 1 
    ? increasingTrend / (sortedByDistance.length - 1)
    : 0;

  // Combine factors
  const score = (clusteringRatio * 0.6 + trendRatio * 0.4);

  return Math.max(-1, Math.min(1, score));
}

/**
 * Generate human-readable pattern description
 */
function generatePatternDescription(
  spikes: PopularitySpike[],
  avgLeadTime: number,
  stdDev: number
): string {
  if (spikes.length === 0) {
    return 'No spikes detected';
  }

  if (spikes.length === 1) {
    return `Single spike detected ${spikes[0].daysBeforeExam} days before exam`;
  }

  const consistency = stdDev < 3 ? 'consistently' : stdDev < 7 ? 'typically' : 'variably';

  if (avgLeadTime < 7) {
    return `Video views spike ${consistency} ${avgLeadTime} days before exam (last-minute preparation)`;
  } else if (avgLeadTime < 14) {
    return `Video views spike ${consistency} ${avgLeadTime} days before exam (1-2 weeks preparation window)`;
  } else if (avgLeadTime < 30) {
    return `Video views spike ${consistency} ${avgLeadTime} days before exam (early preparation phase)`;
  } else {
    return `Video views spike ${consistency} ${avgLeadTime} days before exam (extended preparation period)`;
  }
}

/**
 * Identify spike patterns across multiple exams
 */
export function identifyGlobalPattern(
  correlations: CorrelationResult[]
): {
  overallPattern: string;
  averageLeadTime: number;
  consistency: number;
} {
  if (correlations.length === 0) {
    return {
      overallPattern: 'Insufficient data',
      averageLeadTime: 0,
      consistency: 0,
    };
  }

  // Calculate average lead time across all exams
  const totalLeadTime = correlations.reduce((sum, c) => sum + c.averageLeadTime, 0);
  const avgLeadTime = Math.round(totalLeadTime / correlations.length);

  // Calculate consistency (how similar are the patterns)
  const leadTimes = correlations.map(c => c.averageLeadTime);
  const mean = avgLeadTime;
  const variance = leadTimes.reduce((sum, lt) => sum + Math.pow(lt - mean, 2), 0) / leadTimes.length;
  const stdDev = Math.sqrt(variance);

  const consistency = mean > 0 ? Math.max(0, 1 - (stdDev / mean)) : 0;

  const overallPattern = generateGlobalPatternDescription(avgLeadTime, consistency, correlations.length);

  return {
    overallPattern,
    averageLeadTime: avgLeadTime,
    consistency,
  };
}

/**
 * Generate global pattern description
 */
function generateGlobalPatternDescription(
  avgLeadTime: number,
  consistency: number,
  examCount: number
): string {
  const consistencyWord = consistency > 0.8 ? 'very consistently' : 
                          consistency > 0.6 ? 'consistently' : 
                          consistency > 0.4 ? 'somewhat consistently' : 'variably';

  return `Across ${examCount} exams, students ${consistencyWord} increase video consumption approximately ${avgLeadTime} days before exams`;
}

/**
 * Classify pattern type
 */
export function classifyPattern(avgLeadTime: number, confidence: number): string {
  if (confidence < 0.3) {
    return 'weak';
  }

  if (avgLeadTime < 7) {
    return 'last-minute';
  } else if (avgLeadTime < 14) {
    return 'short-term';
  } else if (avgLeadTime < 30) {
    return 'medium-term';
  } else {
    return 'long-term';
  }
}
