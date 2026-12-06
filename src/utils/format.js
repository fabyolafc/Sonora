export function formatDuration(ms) {
  if (!ms || !Number.isFinite(ms)) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  // Before 5am is still night ("madrugada").
  if (hour >= 5 && hour < 12) return 'Bom dia';
  if (hour >= 12 && hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export const pluralize = (count, singular, plural) =>
  `${count} ${count === 1 ? singular : plural}`;
