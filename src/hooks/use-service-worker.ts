import { useEffect, useRef } from "react";
import { toast } from "sonner";

export function useServiceWorker() {
  const toastShown = useRef(false);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      // Unregister any active service workers to prevent caching issues in development
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister().then((success) => {
            if (success) {
              console.log("Unregistered service worker in local dev");
            }
          });
        }
      });
      return;
    }

    let activeRegistration: ServiceWorkerRegistration | null = null;
    let refreshing = false;

    const handleControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);

    const showUpdateToast = (waitingWorker?: ServiceWorker | null) => {
      if (toastShown.current) return;
      toastShown.current = true;

      toast("새 버전이 출시되었습니다!", {
        duration: Infinity,
        action: {
          label: "지금 업데이트",
          onClick: () => {
            if (waitingWorker) {
              waitingWorker.postMessage({ type: "SKIP_WAITING" });
            } else {
              window.location.reload();
            }
          },
        },
      });
    };

    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        activeRegistration = registration;

        // Check if update is already waiting
        if (registration.waiting) {
          showUpdateToast(registration.waiting);
          return;
        }

        // Listen for new updates
        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;
          if (!newWorker) return;

          newWorker.addEventListener("statechange", () => {
            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
              showUpdateToast(registration.waiting ?? newWorker);
            }
          });
        });
      })
      .catch((err) => console.log("Service Worker registration failed:", err));

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && activeRegistration) {
        activeRegistration.update().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);
}
