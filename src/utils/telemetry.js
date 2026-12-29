// Clean Funnel Telemetry Store (Aligned with Codex Growth Audit)
// Tracks distinct interaction milestones without conflating NFC demos, DIY edits, and sharing.

const TELEMETRY_KEY = 'lume_growth_telemetry_v2';

function createEmpty() {
  return {
    startedAt: new Date().toISOString(),
    funnel: {
      landing_view: 0,
      first_bead_touch: 0,
      intuition_confirm: 0,
      birth_submit: 0,
      match_reveal: 0,
      design_change: 0,
      nfc_seal_created: 0,
      pair_invite_created: 0,
      pair_reveal_completed: 0,
      editorial_exported: 0,
      checkout_open: 0,
      lead_submitted: 0,
    },
    events: [],
  };
}

export function getTelemetry() {
  try {
    const raw = localStorage.getItem(TELEMETRY_KEY);
    if (!raw) return createEmpty();
    const parsed = JSON.parse(raw);
    return {
      ...createEmpty(),
      ...parsed,
      funnel: { ...createEmpty().funnel, ...(parsed.funnel || {}) },
      events: Array.isArray(parsed.events) ? parsed.events : [],
    };
  } catch {
    return createEmpty();
  }
}

export function trackEvent(eventName, detail = '') {
  const data = getTelemetry();
  if (Object.prototype.hasOwnProperty.call(data.funnel, eventName)) {
    data.funnel[eventName] += 1;
  }
  data.events.unshift({
    ts: new Date().toISOString(),
    event: eventName,
    detail,
  });
  data.events = data.events.slice(0, 60);
  try {
    localStorage.setItem(TELEMETRY_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota
  }
  return data;
}

export function resetTelemetry() {
  const fresh = createEmpty();
  try {
    localStorage.setItem(TELEMETRY_KEY, JSON.stringify(fresh));
  } catch {
    // ignore
  }
  return fresh;
}
