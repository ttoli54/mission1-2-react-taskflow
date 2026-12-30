import { useCallback, useEffect, useState } from 'react';

export default function useQuery(load) {
  const [result, setResult] = useState({ data: null, loading: true, error: null });
  const [version, setVersion] = useState(0);
  const retry = useCallback(() => setVersion(value => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setResult({ data: null, loading: true, error: null });
    load(controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setResult({ data, loading: false, error: null });
      })
      .catch(error => {
        if (!controller.signal.aborted) setResult({ data: null, loading: false, error: error.message });
      });
    return () => controller.abort();
  }, [load, version]);

  return { ...result, retry };
}
