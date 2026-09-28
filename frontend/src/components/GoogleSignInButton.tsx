"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";

declare global {
  interface Window {
    google?: any;
  }
}

interface Props {
  onCredential: (credential: string) => void | Promise<void>;
  onError?: (message: string) => void;
}

/**
 * Renders the official Google Identity Services button when a Google client ID
 * is configured on the server (fetched from /api/meta). If Google login is not
 * configured, this renders nothing so email/password remains the only option.
 */
export function GoogleSignInButton({ onCredential, onError }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [clientId, setClientId] = useState<string | null>(null);

  useEffect(() => {
    api
      .meta()
      .then((m) => setClientId(m.googleClientId))
      .catch(() => setClientId(null));
  }, []);

  useEffect(() => {
    if (!clientId || !ref.current) return;

    const scriptId = "google-identity-services";
    const init = () => {
      if (!window.google || !ref.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response: { credential: string }) => {
          try {
            await onCredential(response.credential);
          } catch (err) {
            onError?.(err instanceof Error ? err.message : "Google sign in failed");
          }
        },
      });
      window.google.accounts.id.renderButton(ref.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: 320,
      });
    };

    if (document.getElementById(scriptId)) {
      init();
      return;
    }
    const script = document.createElement("script");
    script.id = scriptId;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = init;
    document.body.appendChild(script);
  }, [clientId, onCredential, onError]);

  if (!clientId) return null;

  return (
    <div className="mt-2">
      <div className="my-4 flex items-center gap-3 text-xs text-ink-400">
        <span className="h-px flex-1 bg-ink-200" />
        or
        <span className="h-px flex-1 bg-ink-200" />
      </div>
      <div ref={ref} className="flex justify-center" />
    </div>
  );
}
