import { useEffect, useRef, useState } from "react";
import { AlertCircle } from "lucide-react";
import { fetchAuthConfig } from "@/lib/mockApi";

type GoogleIdClient = {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    auto_select?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: "outline" | "filled_blue" | "filled_black";
      size?: "large" | "medium" | "small";
      shape?: "rectangular" | "pill";
      text?: "signin_with" | "signup_with" | "continue_with";
      width?: number;
    }
  ) => void;
};

function getGoogleIdClient(): GoogleIdClient | undefined {
  return (window as unknown as { google?: { accounts?: { id?: GoogleIdClient } } }).google
    ?.accounts?.id;
}

export function GoogleSignInButton({
  onCredential,
  onError,
}: {
  onCredential: (credential: string) => Promise<void>;
  onError?: (message: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [clientId, setClientId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchAuthConfig().then(cfg => {
      if (!active) return;
      setClientId(cfg.googleClientId || "");
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!clientId || !containerRef.current) return;

    const mountButton = () => {
      const idClient = getGoogleIdClient();
      if (!idClient || !containerRef.current) return;
      idClient.initialize({
        client_id: clientId,
        callback: response => {
          if (!response.credential) {
            onError?.("No Google credential was returned.");
            return;
          }
          void onCredential(response.credential).catch(err => {
            onError?.(err instanceof Error ? err.message : "Google sign-in failed.");
          });
        },
      });
      containerRef.current.innerHTML = "";
      idClient.renderButton(containerRef.current, {
        theme: "outline",
        size: "large",
        shape: "rectangular",
        text: "continue_with",
        width: 360,
      });
    };

    if (getGoogleIdClient()) {
      mountButton();
      return;
    }

    const existing = document.getElementById("google-gsi-client");
    if (existing) {
      existing.addEventListener("load", mountButton);
      return () => existing.removeEventListener("load", mountButton);
    }

    const script = document.createElement("script");
    script.id = "google-gsi-client";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = mountButton;
    script.onerror = () => onError?.("Could not load Google Sign-In script.");
    document.head.appendChild(script);
  }, [clientId, onCredential, onError]);

  if (loading) {
    return null;
  }

  if (!clientId) {
    return (
      <div
        style={{
          border: "1px dashed #bdb9ad",
          background: "rgba(247, 245, 240, 0.85)",
          padding: "12px 14px",
          marginBottom: 16,
          fontSize: 11,
          lineHeight: 1.5,
          color: "var(--muted)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--ink)", fontWeight: 600, marginBottom: 4 }}>
          <AlertCircle size={13} color="var(--accent)" />
          Real Google Sign-In setup required
        </div>
        Add <code>GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com</code> to{" "}
        <code>.env</code> (authorized origin: <code>http://localhost:3000</code>) and
        restart the server to enable live Gmail login.
      </div>
    );
  }

  return (
    <div style={{ marginBottom: 16 }}>
      <div
        ref={containerRef}
        style={{
          display: "flex",
          justifyContent: "center",
          minHeight: 42,
        }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          margin: "16px 0 4px",
          color: "var(--muted)",
          fontSize: 11,
          fontFamily: "'DM Mono', monospace",
          textTransform: "uppercase",
        }}
      >
        <span style={{ flex: 1, height: 1, background: "var(--line)" }} />
        or with email
        <span style={{ flex: 1, height: 1, background: "var(--line)" }} />
      </div>
    </div>
  );
}
