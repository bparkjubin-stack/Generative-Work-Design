"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

interface Participant {
  id: string;
  condition: string;
  status: string;
  prolificId?: string;
}

interface ExperimentState {
  participant: Participant | null;
  loading: boolean;
  error: string | null;
  createParticipant: (prolificId?: string) => Promise<void>;
  updateStatus: (status: string) => Promise<void>;
  refreshParticipant: () => Promise<void>;
}

const ExperimentContext = createContext<ExperimentState | null>(null);

export function ExperimentProvider({ children }: { children: ReactNode }) {
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // On mount, check if participant ID exists in sessionStorage
  useEffect(() => {
    const stored = sessionStorage.getItem("participantId");
    if (stored) {
      refreshFromId(stored);
    } else {
      setLoading(false);
    }
  }, []);

  async function refreshFromId(id: string) {
    try {
      const res = await fetch(`/api/participants?id=${id}`);
      if (res.ok) {
        const data = await res.json();
        setParticipant(data.participant);
      } else {
        sessionStorage.removeItem("participantId");
      }
    } catch {
      setError("Failed to load session");
    } finally {
      setLoading(false);
    }
  }

  async function createParticipant(prolificId?: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/participants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prolificId }),
      });
      const data = await res.json();
      setParticipant(data.participant);
      sessionStorage.setItem("participantId", data.participant.id);
    } catch {
      setError("Failed to register. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(status: string) {
    if (!participant) return;
    try {
      const res = await fetch("/api/participants", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: participant.id, status }),
      });
      const data = await res.json();
      setParticipant(data.participant);
    } catch {
      setError("Failed to update status");
    }
  }

  async function refreshParticipant() {
    if (!participant) return;
    await refreshFromId(participant.id);
  }

  return (
    <ExperimentContext.Provider
      value={{
        participant,
        loading,
        error,
        createParticipant,
        updateStatus,
        refreshParticipant,
      }}
    >
      {children}
    </ExperimentContext.Provider>
  );
}

export function useExperiment() {
  const ctx = useContext(ExperimentContext);
  if (!ctx)
    throw new Error("useExperiment must be used within ExperimentProvider");
  return ctx;
}
