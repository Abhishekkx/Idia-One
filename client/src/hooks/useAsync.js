import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export function useAsync(request, deps = []) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: null });
  const requestRef = useRef(request);
  const latest = useRef(0);
  const key = JSON.stringify(deps);

  useLayoutEffect(() => {
    requestRef.current = request;
  });

  const run = useCallback(() => {
    latest.current += 1;
    const id = latest.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    return requestRef
      .current()
      .then((res) => {
        if (id === latest.current) setState({ data: res.data, meta: res.meta ?? null, loading: false, error: null });
      })
      .catch((error) => {
        if (id === latest.current) setState((s) => ({ ...s, loading: false, error }));
      });
  }, []);

  useEffect(() => {
    run();
  }, [key, run]);

  return { ...state, reload: run };
}
