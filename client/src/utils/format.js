export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
      })
    : '';

export const toInputDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');

// Days left until a deadline, with a label and a colour class
export const deadlineInfo = (deadline) => {
  if (!deadline) return { label: 'No deadline', className: 'deadline-ok' };
  const d = new Date(deadline);
  const target = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((target - today) / 86400000);

  if (days < 0) {
    return { label: `Expired ${-days} day${-days === 1 ? '' : 's'} ago`, className: 'deadline-expired' };
  }
  if (days === 0) return { label: 'Due today', className: 'deadline-urgent' };
  const label = `${days} day${days === 1 ? '' : 's'} left`;
  return { label, className: days <= 3 ? 'deadline-urgent' : days <= 7 ? 'deadline-soon' : 'deadline-ok' };
};

export const taskProgress = (tasks = []) => {
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  return { total, done, percent: total ? Math.round((done / total) * 100) : 0 };
};