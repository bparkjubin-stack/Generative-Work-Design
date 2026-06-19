"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useExperiment } from "@/lib/ExperimentContext";

export default function ConsentPage() {
  const router = useRouter();
  const { participant, loading, error, createParticipant } = useExperiment();
  const [prolificId, setProlificId] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // If participant already exists, redirect to their current stage
  if (participant && !loading) {
    const routes: Record<string, string> = {
      CONSENT: "/",
      SURVEY: "/survey",
      GENERATING: "/survey",
      TASK: "/task",
      QUESTIONNAIRE: "/questionnaire",
      DEBRIEF: "/debrief",
      COMPLETED: "/debrief",
    };
    const target = routes[participant.status] || "/";
    if (target !== "/") {
      router.push(target);
      return null;
    }
  }

  async function handleStart() {
    if (!agreed) return;
    setSubmitting(true);
    await createParticipant(prolificId || undefined);
    router.push("/survey");
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          Work experience study
        </h1>
        <p className="text-gray-500 text-sm mb-8">
          Department of Psychology · Research Ethics Ref: XXXX-XXXX
        </p>

        <div className="space-y-4 text-gray-700 text-[15px] leading-relaxed mb-8">
          <p>
            Thank you for your interest in this study. We are investigating how
            different ways of presenting work tasks affect people&apos;s
            experience and performance.
          </p>
          <p>
            You will complete a short preference questionnaire (3-5 minutes),
            then work through a series of information verification tasks (about
            50-60 minutes), followed by a brief feedback survey (5 minutes).
            Total time is approximately 60-70 minutes.
          </p>
          <p>
            In the verification tasks, you will compare two customer records
            side by side and identify any differences between them. No
            specialist knowledge is required.
          </p>

          <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
            <p className="font-medium text-gray-900 mb-2">Your rights</p>
            <p>
              Participation is voluntary. You may withdraw at any time without
              penalty. All data is anonymised and stored securely. Data will be
              used for academic research only.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Prolific ID (optional)
            </label>
            <input
              type="text"
              value={prolificId}
              onChange={(e) => setProlificId(e.target.value)}
              placeholder="Enter your Prolific ID"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">
              I have read the information above, understand what the study
              involves, and consent to participate.
            </span>
          </label>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <button
            onClick={handleStart}
            disabled={!agreed || submitting}
            className="w-full py-2.5 px-4 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? "Setting up..." : "Begin study"}
          </button>
        </div>
      </div>
    </div>
  );
}
