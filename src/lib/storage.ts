import { BusinessProfile, DEFAULT_BUSINESS } from '@/types/business';

const BUSINESS_KEY = 'svecho_business_profile';
const METRICS_KEY = 'svecho_demo_metrics';
const TRIAL_KEY = 'svecho_trial_usage';

export interface DemoMetrics {
  draftsCreated: number;
  googleClicks: number;
  lastUpdated: string;
}

export interface TrialState {
  totalGenerationsAllowed: number;
  usedGenerations: number;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getStoredBusinessProfile(): BusinessProfile {
  if (typeof window === 'undefined') {
    return DEFAULT_BUSINESS;
  }

  try {
    const raw = localStorage.getItem(BUSINESS_KEY);
    if (!raw) {
      // Initialize with default
      localStorage.setItem(BUSINESS_KEY, JSON.stringify(DEFAULT_BUSINESS));
      return DEFAULT_BUSINESS;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.error('Failed to read business profile from localStorage:', error);
    return DEFAULT_BUSINESS;
  }
}

export function saveBusinessProfile(profile: BusinessProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(BUSINESS_KEY, JSON.stringify(profile));
  } catch (error) {
    console.error('Failed to save business profile to localStorage:', error);
  }
}

export function resetToDemoProfile(): BusinessProfile {
  if (typeof window === 'undefined') return DEFAULT_BUSINESS;
  try {
    localStorage.setItem(BUSINESS_KEY, JSON.stringify(DEFAULT_BUSINESS));
  } catch (error) {
    console.error('Failed to reset business profile:', error);
  }
  return DEFAULT_BUSINESS;
}

export function getDemoMetrics(): DemoMetrics {
  const defaultMetrics: DemoMetrics = {
    draftsCreated: 24,
    googleClicks: 18,
    lastUpdated: '2025-01-01T00:00:00.000Z'
  };

  if (typeof window === 'undefined') return defaultMetrics;

  try {
    const raw = localStorage.getItem(METRICS_KEY);
    if (!raw) {
      localStorage.setItem(METRICS_KEY, JSON.stringify(defaultMetrics));
      return defaultMetrics;
    }
    return JSON.parse(raw);
  } catch (error) {
    return defaultMetrics;
  }
}

export function incrementDraftsCount(): number {
  if (typeof window === 'undefined') return 25;
  const metrics = getDemoMetrics();
  metrics.draftsCreated += 1;
  metrics.lastUpdated = new Date().toISOString();
  try {
    localStorage.setItem(METRICS_KEY, JSON.stringify(metrics));
  } catch (error) {
    console.error(error);
  }
  return metrics.draftsCreated;
}

export function incrementGoogleClicks(): number {
  if (typeof window === 'undefined') return 19;
  const metrics = getDemoMetrics();
  metrics.googleClicks += 1;
  metrics.lastUpdated = new Date().toISOString();
  try {
    localStorage.setItem(METRICS_KEY, JSON.stringify(metrics));
  } catch (error) {
    console.error(error);
  }
  return metrics.googleClicks;
}

export function getTrialUsage(): TrialState {
  const defaultTrial: TrialState = {
    totalGenerationsAllowed: 3,
    usedGenerations: 1
  };

  if (typeof window === 'undefined') return defaultTrial;

  try {
    const raw = localStorage.getItem(TRIAL_KEY);
    if (!raw) {
      localStorage.setItem(TRIAL_KEY, JSON.stringify(defaultTrial));
      return defaultTrial;
    }
    return JSON.parse(raw);
  } catch (error) {
    return defaultTrial;
  }
}

export function recordTrialGeneration(): TrialState {
  const trial = getTrialUsage();
  trial.usedGenerations = Math.min(trial.totalGenerationsAllowed, trial.usedGenerations + 1);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(TRIAL_KEY, JSON.stringify(trial));
    } catch (error) {
      console.error(error);
    }
  }
  return trial;
}
