import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

/**
 * Reads and writes a numeric id in the URL, for example `?item=12`, so a
 * selection survives a reload and can be shared as a link.
 */
export function useSearchParamId(name: string): [number | null, (id: number | null) => void] {
  const [params, setParams] = useSearchParams();
  const raw = params.get(name);
  const id = raw && /^\d+$/.test(raw) ? Number(raw) : null;

  const setId = useCallback(
    (next: number | null) =>
      setParams((current) => {
        const updated = new URLSearchParams(current);
        if (next === null) updated.delete(name);
        else updated.set(name, String(next));
        return updated;
      }),
    [name, setParams],
  );

  return [id, setId];
}
