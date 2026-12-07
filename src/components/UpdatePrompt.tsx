import { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from './ui';

/** Shows "ready to work offline" once, and offers a reload when a new version is available. */
export function UpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // Check for a new version every hour while the app is open.
      if (registration) {
        window.setInterval(() => {
          if (navigator.onLine) void registration.update();
        }, 60 * 60 * 1000);
      }
    },
  });

  // The "ready offline" note is informational, so hide it after a few seconds.
  useEffect(() => {
    if (!offlineReady || needRefresh) return;
    const id = window.setTimeout(() => { setOfflineReady(false); }, 5000);
    return () => { window.clearTimeout(id); };
  }, [offlineReady, needRefresh, setOfflineReady]);

  if (!offlineReady && !needRefresh) return null;

  return (
    <div role="status" className="fixed inset-x-3 bottom-20 z-30 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-ink-800 p-3 text-sm shadow-xl ring-1 ring-white/10">
      <p className="flex-1">{needRefresh ? 'A new version of GH-200 is available.' : 'GH-200 is ready to work offline.'}</p>
      {needRefresh && (
        <Button onClick={() => void updateServiceWorker(true)} className="min-h-9 px-3 py-1.5">
          Update
        </Button>
      )}
      <Button
        variant="secondary"
        className="min-h-9 px-3 py-1.5"
        onClick={() => {
          setOfflineReady(false);
          setNeedRefresh(false);
        }}
      >
        Close
      </Button>
    </div>
  );
}
