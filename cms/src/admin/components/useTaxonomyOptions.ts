import * as React from 'react';

export function useTaxonomyOptions(endpoint: string): string[] {
  const [options, setOptions] = React.useState<string[]>([]);

  React.useEffect(() => {
    let cancelled = false;

    fetch(endpoint)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`Request failed: ${res.status}`))))
      .then((body: { data?: string[] }) => {
        if (!cancelled) setOptions(body.data ?? []);
      })
      .catch(() => {
        if (!cancelled) setOptions([]);
      });

    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  return options;
}
