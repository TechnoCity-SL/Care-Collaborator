interface ReadMetaSource {
  read_time?: number;
  read_count?: number;
}

export function formatReadMeta({ read_time, read_count }: ReadMetaSource): string | null {
  const parts: string[] = [];
  if (read_time) parts.push(`${read_time} min read`);
  if (read_count) parts.push(`${read_count.toLocaleString('en-AU')} reads`);
  return parts.length > 0 ? parts.join(' · ') : null;
}
