/** "2 years 6 months" since an ISO start date (YYYY-MM-DD). */
export function getExperienceDuration(isoStart: string, now = new Date()): string {
  const [y, m, d] = isoStart.split('-').map(Number);
  const startDate = new Date(y, (m ?? 1) - 1, d ?? 1);

  let years = now.getFullYear() - startDate.getFullYear();
  let months = now.getMonth() - startDate.getMonth();

  // Day of month hasn't been reached yet this month, so the month isn't complete
  if (now.getDate() < startDate.getDate()) {
    months -= 1;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  if (years < 0) return '0 months';

  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? 'month' : 'months'}`);

  return parts.length > 0 ? parts.join(' ') : 'less than a month';
}
