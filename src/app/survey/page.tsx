"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useExperiment } from "@/lib/ExperimentContext";

interface SurveyData {
  motivationType: string;
  goalOrientation: string;
  feedbackTiming: string;
  feedbackFormat: string;
  experienceRanking: string[];
  rhythmPreference: string;
}

function RadioGroup({
  label,
  description,
  name,
  options,
  value,
  onChange,
}: {
  label: string;
  description: string;
  name: string;
  options: { value: string; label: string; desc: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <p className="font-medium text-gray-900">{label}</p>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      <div className="grid gap-2">
        {options.map((opt) => (
          <label
            key={opt.value}
            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
              value === opt.value
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="mt-0.5 w-4 h-4 text-blue-600"
            />
            <div>
              <p className="text-sm font-medium text-gray-900">{opt.label}</p>
              <p className="text-xs text-gray-500">{opt.desc}</p>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}

function RankingInput({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const items = [
    {
      id: "adventure",
      label: "Mission mode",
      desc: "You are an intelligence analyst. Each record is a classified document to verify. Complete missions to advance security clearance levels.",
    },
    {
      id: "garden",
      label: "Garden mode",
      desc: "Each completed task grows a plant in your garden. Build a thriving landscape as you work. Mistakes cause temporary wilting.",
    },
    {
      id: "dashboard",
      label: "Dashboard mode",
      desc: "A real-time analytics workspace showing your accuracy trends, speed metrics, and efficiency scores with detailed performance charts.",
    },
  ];

  function moveUp(idx: number) {
    if (idx === 0) return;
    const next = [...value];
    [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
    onChange(next);
  }

  function moveDown(idx: number) {
    if (idx === value.length - 1) return;
    const next = [...value];
    [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
    onChange(next);
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="font-medium text-gray-900">
          Experience style preference
        </p>
        <p className="text-sm text-gray-500">
          Rank these from most appealing (top) to least appealing (bottom).
          Use the arrows to reorder.
        </p>
      </div>
      <div className="space-y-2">
        {value.map((id, idx) => {
          const item = items.find((i) => i.id === id)!;
          return (
            <div
              key={id}
              className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 bg-white"
            >
              <span className="text-xs font-medium text-gray-400 w-5">
                {idx + 1}.
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">
                  {item.label}
                </p>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
              <div className="flex flex-col gap-0.5">
                <button
                  onClick={() => moveUp(idx)}
                  disabled={idx === 0}
                  className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                >
                  ▲
                </button>
                <button
                  onClick={() => moveDown(idx)}
                  disabled={idx === value.length - 1}
                  className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                >
                  ▼
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function SurveyPage() {
  const router = useRouter();
  const { participant, refreshParticipant } = useExperiment();
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(0);

  const [data, setData] = useState<SurveyData>({
    motivationType: "",
    goalOrientation: "",
    feedbackTiming: "",
    feedbackFormat: "",
    experienceRanking: ["adventure", "garden", "dashboard"],
    rhythmPreference: "",
  });

  if (!participant) {
    router.push("/");
    return null;
  }

  function set<K extends keyof SurveyData>(key: K, val: SurveyData[K]) {
    setData((prev) => ({ ...prev, [key]: val }));
  }

  const steps = [
    // Step 0: Motivation & Goal
    <>
      <RadioGroup
        label="What motivates you more?"
        description="Think about how you prefer to measure your own success."
        name="motivation"
        value={data.motivationType}
        onChange={(v) => set("motivationType", v)}
        options={[
          {
            value: "competitive",
            label: "Comparing with others",
            desc: "I enjoy rankings, leaderboards, and knowing how I stack up.",
          },
          {
            value: "self-improvement",
            label: "Personal progress",
            desc: "I prefer tracking my own improvement over time.",
          },
        ]}
      />
      <RadioGroup
        label="When working on tasks, do you focus more on..."
        description="There is no right answer — both approaches are valid."
        name="goal"
        value={data.goalOrientation}
        onChange={(v) => set("goalOrientation", v)}
        options={[
          {
            value: "accuracy",
            label: "Getting it right",
            desc: "I'd rather be careful and thorough than fast.",
          },
          {
            value: "speed",
            label: "Getting it done",
            desc: "I prefer working quickly and efficiently.",
          },
        ]}
      />
    </>,

    // Step 1: Feedback preferences
    <>
      <RadioGroup
        label="How do you prefer to receive feedback?"
        description="Think about what keeps you engaged during repetitive work."
        name="timing"
        value={data.feedbackTiming}
        onChange={(v) => set("feedbackTiming", v)}
        options={[
          {
            value: "instant",
            label: "After every task",
            desc: "Tell me right away how I did — I like the immediate loop.",
          },
          {
            value: "batch",
            label: "In periodic summaries",
            desc: "Give me a summary every few tasks — I prefer the big picture.",
          },
        ]}
      />
      <RadioGroup
        label="What kind of feedback resonates more?"
        description="Imagine you just finished a batch of work."
        name="format"
        value={data.feedbackFormat}
        onChange={(v) => set("feedbackFormat", v)}
        options={[
          {
            value: "visual",
            label: "Visual feedback",
            desc: "Charts, progress bars, animations, colour changes.",
          },
          {
            value: "numeric",
            label: "Numeric feedback",
            desc: "Percentages, scores, exact numbers, statistics.",
          },
        ]}
      />
    </>,

    // Step 2: Experience ranking & rhythm
    <>
      <RankingInput
        value={data.experienceRanking}
        onChange={(v) => set("experienceRanking", v)}
      />
      <RadioGroup
        label="Work rhythm preference"
        description="When doing a long stretch of similar tasks..."
        name="rhythm"
        value={data.rhythmPreference}
        onChange={(v) => set("rhythmPreference", v)}
        options={[
          {
            value: "wave",
            label: "Rising intensity",
            desc: "Start easy, build up to a challenge, then wind down.",
          },
          {
            value: "steady",
            label: "Consistent pace",
            desc: "Keep difficulty even throughout — I prefer predictability.",
          },
        ]}
      />
    </>,
  ];

  const canAdvance =
    step === 0
      ? data.motivationType && data.goalOrientation
      : step === 1
        ? data.feedbackTiming && data.feedbackFormat
        : data.rhythmPreference;

  async function handleSubmit() {
    if (!participant) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantId: participant.id, ...data }),
      });

      if (res.ok) {
        await refreshParticipant();
        router.push("/task");
      }
    } catch {
      alert("Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-xl font-semibold text-gray-900">
            Work style preferences
          </h1>
          <span className="text-sm text-gray-400">
            {step + 1} / {steps.length}
          </span>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1 bg-gray-100 rounded-full mb-8">
          <div
            className="h-1 bg-gray-900 rounded-full transition-all duration-300"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>

        <div className="space-y-6">{steps[step]}</div>

        <div className="flex justify-between mt-8">
          <button
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 0}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-30"
          >
            Back
          </button>

          {step < steps.length - 1 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canAdvance}
              className="px-6 py-2 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Continue
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!canAdvance || submitting}
              className="px-6 py-2 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? "Preparing your tasks..." : "Start tasks"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
