export function assignmentDayLabel(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function groupByAssignmentDay<T extends { created_at: string }>(items: T[]) {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const key = new Date(item.created_at).toDateString();
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }
  return [...map.entries()]
    .sort((a, b) => new Date(b[1][0].created_at).getTime() - new Date(a[1][0].created_at).getTime())
    .map(([, dayItems]) => {
      const sorted = [...dayItems].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
      return {
        label: assignmentDayLabel(sorted[0].created_at),
        items: sorted,
      };
    });
}
