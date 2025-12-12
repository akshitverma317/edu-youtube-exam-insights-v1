import { YouTubeVideoMetric } from '../types';
import { PopularitySpike } from '../types';

/**
 * Detect popularity spikes in video metrics using statistical thresholds
 */
export function detectSpikes(metrics: YouTubeVideoMetric[]): PopularitySpike[] {
  if (metrics.length < 3) {
    // Need at least 3 data points for meaningful spike detection
    return [];
  }

  // Sort metrics by date
  const sortedMetrics = [...metrics].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Calculate baseline statistics
  const viewCounts = sortedMetrics.map(m => m.viewCount);
  const mean = calculateMean(viewCounts);
  const stdDev = calculateStandardDeviation(viewCounts, mean);

  // Threshold: mean + 2 standard deviations
  const threshold = mean + 2 * stdDev;

  const spikes: PopularitySpike[] = [];

  for (const metric of sortedMetrics) {
    if (metric.viewCount > threshold) {
      // Calculate magnitude as percentage increase over mean
      const magnitude = ((metric.viewCount - mean) / mean) * 100;

      spikes.push({
        date: metric.date,
        magnitude,
        daysBeforeExam: 0, // Will be calculated later when aligned with exams
        topVideos: metric.topVideos,
      });
    }
  }

  return spikes;
}

/**
 * Calculate mean of an array of numbers
 */
export function calculateMean(values: number[]): number {
  if (values.length === 0) return 0;
  const sum = values.reduce((acc, val) => acc + val, 0);
  return sum / values.length;
}

/**
 * Calculate standard deviation
 */
export function calculateStandardDeviation(values: number[], mean: number): number {
  if (values.length === 0) return 0;
  
  const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
  const variance = squaredDiffs.reduce((acc, val) => acc + val, 0) / values.length;
  
  return Math.sqrt(variance);
}

/**
 * Detect spikes using a rolling window approach
 */
export function detectSpikesWithWindow(
  metrics: YouTubeVideoMetric[],
  windowSize: number = 7
): PopularitySpike[] {
  if (metrics.length < windowSize) {
    return detectSpikes(metrics);
  }

  const sortedMetrics = [...metrics].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const spikes: PopularitySpike[] = [];

  for (let i = windowSize; i < sortedMetrics.length; i++) {
    const window = sortedMetrics.slice(i - windowSize, i);
    const windowViewCounts = window.map(m => m.viewCount);
    const windowMean = calculateMean(windowViewCounts);
    const windowStdDev = calculateStandardDeviation(windowViewCounts, windowMean);

    const current = sortedMetrics[i];
    const threshold = windowMean + 2 * windowStdDev;

    if (current.viewCount > threshold && windowMean > 0) {
      const magnitude = ((current.viewCount - windowMean) / windowMean) * 100;

      spikes.push({
        date: current.date,
        magnitude,
        daysBeforeExam: 0,
        topVideos: current.topVideos,
      });
    }
  }

  return spikes;
}

/**
 * Filter out minor spikes (magnitude below threshold)
 */
export function filterSignificantSpikes(
  spikes: PopularitySpike[],
  minMagnitude: number = 20
): PopularitySpike[] {
  return spikes.filter(spike => spike.magnitude >= minMagnitude);
}

/**
 * Merge nearby spikes (within N days) into single spike
 */
export function mergeNearbySpikes(
  spikes: PopularitySpike[],
  dayThreshold: number = 3
): PopularitySpike[] {
  if (spikes.length === 0) return [];

  const sortedSpikes = [...spikes].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const merged: PopularitySpike[] = [];
  let currentGroup: PopularitySpike[] = [sortedSpikes[0]];

  for (let i = 1; i < sortedSpikes.length; i++) {
    const prevDate = new Date(sortedSpikes[i - 1].date);
    const currDate = new Date(sortedSpikes[i].date);
    const daysDiff = Math.abs((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));

    if (daysDiff <= dayThreshold) {
      currentGroup.push(sortedSpikes[i]);
    } else {
      // Merge current group
      merged.push(mergeGroup(currentGroup));
      currentGroup = [sortedSpikes[i]];
    }
  }

  // Merge last group
  if (currentGroup.length > 0) {
    merged.push(mergeGroup(currentGroup));
  }

  return merged;
}

/**
 * Merge a group of spikes into a single spike
 */
function mergeGroup(spikes: PopularitySpike[]): PopularitySpike {
  // Use the spike with highest magnitude as representative
  const maxSpike = spikes.reduce((max, spike) => 
    spike.magnitude > max.magnitude ? spike : max
  );

  // Collect all unique top videos
  const allVideos = spikes.flatMap(s => s.topVideos);
  const uniqueVideos = Array.from(
    new Map(allVideos.map(v => [v.videoId, v])).values()
  ).slice(0, 5);

  return {
    ...maxSpike,
    topVideos: uniqueVideos,
  };
}
