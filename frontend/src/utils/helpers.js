export function getInitials(name) {
  if (!name) return 'U';
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
}

export function formatDate(dateString) {
  if (!dateString) return 'No due date';
  const options = { month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
}

export function getProgressPercentage(checklist = []) {
  if (checklist.length === 0) return 0;
  const completed = checklist.filter(item => item.done).length;
  return Math.round((completed / checklist.length) * 100);
}
