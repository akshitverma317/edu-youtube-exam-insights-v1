import { ExamEvent, PopularitySpike } from '../types';

/**
 * Calculate the temporal distance (in days) between a spike and the nearest exam
 */
export function calculateDistanceToNearestExam(
  spikeDate: string,
  exams: ExamEvent[]
): number {
  if (exams.length === 0) {
    return Infinity;
  }

  const spike = new Date(spikeDate);
  let minDistance = Infinity;

  for (const exam of exams) {
    const examDate = new Date(exam.date);
    const distance = Math.floor((examDate.getTime() - spike.getTime()) / (1000 * 60 * 60 * 24));
    
    // Only consider exams that are in the future relative to the spike
    if (distance >= 0 && distance < minDistance) {
      minDistance = distance;
    }
  }

  return minDistance;
}

/**
 * Find the nearest exam to a spike date
 */
export function findNearestExam(
  spikeDate: string,
  exams: ExamEvent[]
): ExamEvent | null {
  if (exams.length === 0) {
    return null;
  }

  const spike = new Date(spikeDate);
  let nearestExam: ExamEvent | null = null;
  let minDistance = Infinity;

  for (const exam of exams) {
    const examDate = new Date(exam.date);
    const distance = Math.floor((examDate.getTime() - spike.getTime()) / (1000 * 60 * 60 * 24));
    
    // Only consider exams that are in the future relative to the spike
    if (distance >= 0 && distance < minDistance) {
      minDistance = distance;
      nearestExam = exam;
    }
  }

  return nearestExam;
}

/**
 * Align spikes with their nearest exams and calculate distances
 */
export function alignSpikesWithExams(
  spikes: PopularitySpike[],
  exams: ExamEvent[]
): PopularitySpike[] {
  return spikes.map(spike => {
    const distance = calculateDistanceToNearestExam(spike.date, exams);
    return {
      ...spike,
      daysBeforeExam: distance === Infinity ? -1 : distance,
    };
  });
}

/**
 * Group spikes by their nearest exam
 */
export function groupSpikesByExam(
  spikes: PopularitySpike[],
  exams: ExamEvent[]
): Map<string, PopularitySpike[]> {
  const grouped = new Map<string, PopularitySpike[]>();

  for (const spike of spikes) {
    const nearestExam = findNearestExam(spike.date, exams);
    
    if (nearestExam) {
      const examId = nearestExam.id;
      if (!grouped.has(examId)) {
        grouped.set(examId, []);
      }
      grouped.get(examId)!.push(spike);
    }
  }

  return grouped;
}

/**
 * Calculate average lead time (days before exam) for a set of spikes
 */
export function calculateAverageLeadTime(spikes: PopularitySpike[]): number {
  const validSpikes = spikes.filter(s => s.daysBeforeExam >= 0);
  
  if (validSpikes.length === 0) {
    return 0;
  }

  const sum = validSpikes.reduce((acc, spike) => acc + spike.daysBeforeExam, 0);
  return Math.round(sum / validSpikes.length);
}

/**
 * Calculate the standard deviation of lead times
 */
export function calculateLeadTimeStdDev(spikes: PopularitySpike[]): number {
  const validSpikes = spikes.filter(s => s.daysBeforeExam >= 0);
  
  if (validSpikes.length === 0) {
    return 0;
  }

  const mean = calculateAverageLeadTime(spikes);
  const squaredDiffs = validSpikes.map(spike => 
    Math.pow(spike.daysBeforeExam - mean, 2)
  );
  const variance = squaredDiffs.reduce((acc, val) => acc + val, 0) / validSpikes.length;
  
  return Math.sqrt(variance);
}

/**
 * Filter spikes that occur within a time window before exams
 */
export function filterSpikesInWindow(
  spikes: PopularitySpike[],
  minDays: number,
  maxDays: number
): PopularitySpike[] {
  return spikes.filter(spike => 
    spike.daysBeforeExam >= minDays && spike.daysBeforeExam <= maxDays
  );
}

/**
 * Calculate days between two dates
 */
export function daysBetween(date1: string, date2: string): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return Math.floor((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
}
