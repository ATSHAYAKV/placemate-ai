import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

// One message at the top of a list page: { type: 'success' | 'error', text }.
// A form page can pass one along: navigate('/learning', { state: { notice: 'Resource added.' } })
export function useNotice() {
  const location = useLocation();
  const navigate = useNavigate();
  const passedOn = location.state?.notice;
  const [notice, setNotice] = useState(passedOn ? { type: 'success', text: passedOn } : null);

  // Forget the passed-on message, so it does not come back after a refresh.
  useEffect(() => {
    if (passedOn) navigate(location.pathname + location.search, { replace: true, state: null });
  }, [passedOn, navigate, location.pathname, location.search]);

  return {
    notice,
    showSuccess: (text) => setNotice({ type: 'success', text }),
    showError: (text) => setNotice({ type: 'error', text }),
  };
}
