import type { RideEvent } from '../types';

export function expandRecurring(events: RideEvent[]): RideEvent[] {
  const expanded: RideEvent[] = [];

  for (const event of events) {
    if (!event.recurrence || event.recurrence === 'none' || !event.recurrenceEnd) {
      expanded.push(event);
      continue;
    }

    expanded.push(event);

    const start = new Date(event.date);
    const end = new Date(event.recurrenceEnd);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) continue;

    const instances: RideEvent[] = [];
    const current = new Date(start);

    while (current <= end) {
      current.setDate(current.getDate() + 1);

      if (current > end) break;

      const matches = (
        event.recurrence === 'weekly' ? current.getDay() === start.getDay() :
        event.recurrence === 'biweekly' ? isBiweeklyMatch(start, current) :
        event.recurrence === 'monthly' ? current.getDate() === start.getDate() :
        false
      );

      if (!matches) continue;

      const instanceDate = current.toISOString().slice(0, 10);
      const instanceId = `${event.id}_${instanceDate}`;
      instances.push({
        ...event,
        id: instanceId,
        date: instanceDate,
        recurrenceGroupId: event.recurrenceGroupId,
        recurrence: 'none',
        recurrenceEnd: '',
      });
    }

    expanded.push(...instances);
  }

  return expanded;
}

export function collapseRecurring(events: RideEvent[]): RideEvent[] {
  const result: RideEvent[] = [];
  const seen = new Set<string>();

  for (const event of events) {
    const key = event.recurrenceGroupId || event.id;
    if (seen.has(key)) continue;
    seen.add(key);

    if (event.recurrence && event.recurrence !== 'none' && event.recurrenceEnd) {
      const now = new Date();
      const instances = expandRecurring([event]);
      let closest = instances[0];
      let closestDiff = Infinity;
      for (const inst of instances) {
        const diff = Math.abs(new Date(inst.date).getTime() - now.getTime());
        if (diff < closestDiff) {
          closest = inst;
          closestDiff = diff;
        }
      }
      closest = { ...closest, recurrence: event.recurrence, recurrenceEnd: event.recurrenceEnd || '' };
      result.push(closest);
    } else {
      result.push(event);
    }
  }

  return result;
}

function isBiweeklyMatch(start: Date, current: Date): boolean {
  const diffMs = current.getTime() - start.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return diffDays % 14 === 0;
}