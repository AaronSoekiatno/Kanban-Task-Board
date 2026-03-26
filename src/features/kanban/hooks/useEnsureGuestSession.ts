import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";

export type GuestSessionState =
  | { status: "loading"; session: null; error: null }
  | { status: "ready"; session: Session; error: null }
  | { status: "error"; session: Session | null; error: Error };

export function useEnsureGuestSession(): GuestSessionState {
  const [state, setState] = useState<GuestSessionState>({
    status: "loading",
    session: null,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function ensureSession() {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (cancelled) return;

        if (sessionError) {
          setState({ status: "error", session: null, error: sessionError });
          return;
        }

        if (session?.user?.id) {
          setState({ status: "ready", session, error: null });
          return;
        }

        const { data, error } = await supabase.auth.signInAnonymously();
        if (cancelled) return;

        if (error) {
          setState({ status: "error", session: null, error: error });
          return;
        }

        if (data.session?.user?.id) {
          setState({ status: "ready", session: data.session, error: null });
        } else {
          setState({
            status: "error",
            session: null,
            error: new Error("Anonymous sign-in did not return a session."),
          });
        }
      } catch (e) {
        if (cancelled) return;
        setState({
          status: "error",
          session: null,
          error: e instanceof Error ? e : new Error(String(e)),
        });
      }
    }

    void ensureSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (cancelled) return;
      if (session?.user?.id) {
        setState({ status: "ready", session, error: null });
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  return state;
}
