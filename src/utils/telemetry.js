const STORAGE_KEY = 'ai_fortune_ab_telemetry_v1';

const defaultState = () => ({
  A: {
    views: 0,
    starts: 0,
    completes: 0,
    shareClicks: 0,
    paywallClicks: 0,
    unlocked: 0,
    aiFollowups: 0,
  },
  B: {
    views: 0,
    starts: 0,
    completes: 0,
    shareClicks: 0,
    paywallClicks: 0,
    unlocked: 0,
    aiFollowups: 0,
  },
  events: [],
});

export function getTelemetry() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return {
      A: { ...defaultState().A, ...parsed.A },
      B: { ...defaultState().B, ...parsed.B },
      events: Array.isArray(parsed.events) ? parsed.events : [],
    };
  } catch {
    return defaultState();
  }
}

export function trackEvent(version, metric, detail = '') {
  const data = getTelemetry();
  if (data[version] && typeof data[version][metric] === 'number') {
    data[version][metric] += 1;
  }
  data.events.unshift({
    ts: new Date().toISOString(),
    version,
    metric,
    detail,
  });
  data.events = data.events.slice(0, 100);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
  return data;
}

export function resetTelemetry() {
  const fresh = defaultState();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}
