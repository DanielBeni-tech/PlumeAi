"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";

export function OfflineBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 border-b border-amber bg-amber-soft px-4 py-2 text-sm font-semibold text-amber-ink"
    >
      <Icon name="alert" className="size-4" />
      Connexion requise : vérifiez votre réseau. Les actions d’envoi sont désactivées.
    </div>
  );
}
