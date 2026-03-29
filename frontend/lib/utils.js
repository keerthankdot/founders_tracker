/** Format a date for display: "15 Mar" or "15 Mar 2025" if different year */
export function fmtDate(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  const now = new Date();
  const opts = { day: 'numeric', month: 'short' };
  if (d.getFullYear() !== now.getFullYear()) opts.year = 'numeric';
  return d.toLocaleDateString('en-IN', opts);
}

/** Format relative time: "3d ago", "2w ago" */
export function fmtRelative(days) {
  if (days == null) return 'no notes';
  if (days === 0) return 'today';
  if (days === 1) return '1d ago';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

/** Trajectory display config */
export const TRAJECTORY = {
  'Rising':   { color: 'var(--color-rising)',   bg: 'rgba(34,197,94,0.12)',  emoji: '↗' },
  'Steady':   { color: 'var(--color-steady)',   bg: 'rgba(200,165,91,0.12)', emoji: '→' },
  'New':      { color: 'var(--color-new)',      bg: 'rgba(59,130,246,0.12)', emoji: '★' },
  'Drifting': { color: 'var(--color-drifting)', bg: 'rgba(249,115,22,0.12)', emoji: '↘' },
  'At Risk':  { color: 'var(--color-at-risk)',  bg: 'rgba(239,68,68,0.12)',  emoji: '⚠' },
};

/** Deliberate sort order: healthy first, problems last */
export const TRAJECTORY_ORDER = ['Rising', 'Steady', 'New', 'Drifting', 'At Risk'];

/** Note type display config */
export const NOTE_TYPE = {
  'Win':           { color: 'var(--color-win)',      bg: 'rgba(34,197,94,0.12)',  label: 'Win' },
  'Loss':          { color: 'var(--color-loss)',     bg: 'rgba(239,68,68,0.12)',  label: 'Loss' },
  'Growth Note':   { color: 'var(--color-growth)',   bg: 'rgba(59,130,246,0.12)', label: 'Growth' },
  'Feedback Area': { color: 'var(--color-feedback)', bg: 'rgba(249,115,22,0.12)', label: 'Feedback' },
};

/** Urgency display config */
export const URGENCY = {
  'Note Only':        { color: 'var(--color-text-muted)',  label: null },
  'Discuss Next 1:1': { color: 'var(--color-steady)',      label: 'Next 1:1' },
  'Discuss This Week':{ color: 'var(--color-drifting)',    label: 'This Week' },
  'Urgent':           { color: 'var(--color-at-risk)',     label: 'Urgent' },
};
