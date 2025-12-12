import { CorrelationResult, Insight, ExamEvent } from '../types';

/**
 * Generate insights from correlation results
 */
export function generateInsights(
  correlations: CorrelationResult[],
  upcomingExams: ExamEvent[],
  region: string,
  subject: string,
  currentDate: string = new Date().toISOString().split('T')[0]
): Insight[] {
  const insights: Insight[] = [];

  // Generate pattern insights from correlations
  for (const correlation of correlations) {
    if (correlation.confidence > 0.5) {
      const patternInsight = generatePatternInsight(correlation, region, subject);
      insights.push(patternInsight);
    }
  }

  // Generate predictive insights for upcoming exams
  for (const exam of upcomingExams) {
    const daysUntilExam = daysBetween(currentDate, exam.date);
    
    if (daysUntilExam > 0 && daysUntilExam <= 60) {
      const relevantCorrelation = correlations.find(c => c.examId === exam.id);
      
      if (relevantCorrelation && relevantCorrelation.confidence > 0.4) {
        const predictiveInsight = generatePredictiveInsight(
          exam,
          relevantCorrelation,
          daysUntilExam,
          currentDate,
          region,
          subject
        );
        
        if (predictiveInsight) {
          insights.push(predictiveInsight);
        }
      }
    }
  }

  // Generate spike insights for recent activity
  const recentSpikes = findRecentSpikes(correlations, currentDate, 7);
  if (recentSpikes.length > 0) {
    const spikeInsight = generateSpikeInsight(recentSpikes, region, subject, currentDate);
    insights.push(spikeInsight);
  }

  return insights;
}

/**
 * Generate insight from correlation pattern
 */
function generatePatternInsight(
  correlation: CorrelationResult,
  region: string,
  subject: string
): Insight {
  const confidenceLevel = correlation.confidence > 0.8 ? 'strong' : 
                          correlation.confidence > 0.6 ? 'moderate' : 'weak';

  return {
    id: `pattern-${correlation.id}-${Date.now()}`,
    region,
    subject,
    type: 'pattern',
    title: `${subject} Study Pattern Detected`,
    description: `${correlation.pattern}. This pattern shows ${confidenceLevel} consistency with ${Math.round(correlation.confidence * 100)}% confidence.`,
    relevanceScore: correlation.confidence,
    relatedExam: correlation.examId,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Generate predictive insight for upcoming exam
 */
function generatePredictiveInsight(
  exam: ExamEvent,
  correlation: CorrelationResult,
  daysUntilExam: number,
  currentDate: string,
  region: string,
  subject: string
): Insight | null {
  const avgLeadTime = correlation.averageLeadTime;
  const expectedSpikeDate = addDays(exam.date, -avgLeadTime);
  const daysUntilExpectedSpike = daysBetween(currentDate, expectedSpikeDate);

  // Only generate prediction if we're within the prediction window
  if (daysUntilExpectedSpike < -7 || daysUntilExpectedSpike > 14) {
    return null;
  }

  let title: string;
  let description: string;
  let relevanceScore: number;

  if (daysUntilExpectedSpike <= 0 && daysUntilExpectedSpike >= -7) {
    // We're in the expected spike window
    title = `${subject} Video Demand Expected Now`;
    description = `Based on historical patterns, students typically increase ${subject} video consumption around now (${Math.abs(daysUntilExpectedSpike)} days into the typical ${avgLeadTime}-day preparation window). ${exam.name} is in ${daysUntilExam} days.`;
    relevanceScore = 0.9 * correlation.confidence;
  } else if (daysUntilExpectedSpike > 0 && daysUntilExpectedSpike <= 7) {
    // Spike expected soon
    title = `Upcoming ${subject} Content Demand`;
    description = `Expect increased ${subject} video views in approximately ${daysUntilExpectedSpike} days as students prepare for ${exam.name} (${daysUntilExam} days away). Historical data shows students typically start ${avgLeadTime} days before the exam.`;
    relevanceScore = 0.8 * correlation.confidence;
  } else {
    // Spike expected in 1-2 weeks
    title = `Plan for ${subject} Content Surge`;
    description = `${exam.name} is ${daysUntilExam} days away. Based on patterns, expect video demand to increase in about ${daysUntilExpectedSpike} days (${avgLeadTime}-day typical preparation window).`;
    relevanceScore = 0.6 * correlation.confidence;
  }

  return {
    id: `prediction-${exam.id}-${Date.now()}`,
    region,
    subject,
    type: 'prediction',
    title,
    description,
    relevanceScore,
    relatedExam: exam.id,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Generate insight about recent spike activity
 */
function generateSpikeInsight(
  recentSpikes: { correlation: CorrelationResult; spike: any }[],
  region: string,
  subject: string,
  currentDate: string
): Insight {
  const totalMagnitude = recentSpikes.reduce((sum, rs) => sum + rs.spike.magnitude, 0);
  const avgMagnitude = Math.round(totalMagnitude / recentSpikes.length);

  const nearestExam = recentSpikes[0]?.correlation.examId;

  return {
    id: `spike-${region}-${subject}-${Date.now()}`,
    region,
    subject,
    type: 'spike',
    title: `${subject} Video Activity Spiking`,
    description: `${subject} educational video views have increased by an average of ${avgMagnitude}% in the past week. This surge typically indicates students are actively preparing for upcoming exams.`,
    relevanceScore: Math.min(avgMagnitude / 100, 1),
    relatedExam: nearestExam,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Find recent spikes within the last N days
 */
function findRecentSpikes(
  correlations: CorrelationResult[],
  currentDate: string,
  daysBack: number
): { correlation: CorrelationResult; spike: any }[] {
  const cutoffDate = addDays(currentDate, -daysBack);
  const recent: { correlation: CorrelationResult; spike: any }[] = [];

  for (const correlation of correlations) {
    for (const spike of correlation.spikes) {
      if (spike.date >= cutoffDate && spike.date <= currentDate) {
        recent.push({ correlation, spike });
      }
    }
  }

  return recent;
}

/**
 * Calculate relevance score for an insight
 */
export function calculateRelevanceScore(
  insight: Insight,
  currentDate: string
): number {
  let score = insight.relevanceScore;

  // Boost score for predictions about imminent events
  if (insight.type === 'prediction' && insight.relatedExam) {
    score *= 1.2;
  }

  // Boost score for recent spikes
  if (insight.type === 'spike') {
    const daysSinceCreation = daysBetween(insight.createdAt.split('T')[0], currentDate);
    if (daysSinceCreation <= 1) {
      score *= 1.3;
    }
  }

  return Math.min(score, 1);
}

/**
 * Sort insights by relevance score
 */
export function sortInsightsByRelevance(insights: Insight[]): Insight[] {
  return [...insights].sort((a, b) => b.relevanceScore - a.relevanceScore);
}

/**
 * Filter insights by minimum relevance threshold
 */
export function filterByRelevance(insights: Insight[], minScore: number = 0.3): Insight[] {
  return insights.filter(i => i.relevanceScore >= minScore);
}

/**
 * Helper: Calculate days between two dates
 */
function daysBetween(date1: string, date2: string): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return Math.floor((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Helper: Add days to a date
 */
function addDays(date: string, days: number): string {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}
