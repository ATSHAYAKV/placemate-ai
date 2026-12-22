import { useSearchParams } from 'react-router';

// Keeps search, filters and the page number in the address bar, so they
// survive a refresh and the browser's Back button.
export function useListParams() {
  const [params, setParams] = useSearchParams();

  function setParam(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== 'page') next.delete('page'); // a new filter starts from page 1
    setParams(next, { replace: name !== 'page' });
  }

  return {
    params,
    setParam,
    clear: () => setParams({}, { replace: true }),
    values: Object.fromEntries(params),
  };
}
