"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useExperiment } from "@/lib/ExperimentContext";

function LikertItem({
  question,
  value,
  onChange,
}: {
  question: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="py-3 border-b border-gray-100 last:border-0">
      <p className="text-sm text-gray-800 mb-2">{question}</p>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <button
            key={n}
            onClick={() => onChange(n)}
            className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
              value === n
                ? "bg-gray-900 text-white"
                : "bg-gray-50 text-gray-600 hover:bg-gray-100"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

function ScaleSection({
  title,
  description,
  items,
  values,
  onChange,
}: {
  title: string;
  description?: string;
  items: string[];
  values: number[];
  onChange: (idx: number, val: number) => void;
}) {
  return (
    <div className="mb-8">
      <h3 className="text-sm font-medium text-gray-900 mb-1">{title}</h3>
      {description && (
        <p className="text-xs text-gray-400 mb-3">{description}</p>
      )}
      <div>
        {items.map((q, i) => (
          <LikertItem
            key={i}
            question={q}
            value={values[i]}
            onChange={(v) => onChange(i, v)}
          />
        ))}
      </div>
    </div>
  );
}

const IMI_INTEREST = [
  "I enjoyed doing this task very much.",
  "This task was fun to do.",
  "I thought this was a boring task. (R)",
  "This task did not hold my attention at all. (R)",
  "I would describe this task as very interesting.",
  "I thought this task was quite enjoyable.",
  "While I was doing this task, I was thinking about how much I enjoyed it.",
];

const IMI_CHOICE = [
  "I felt like it was my choice to do this task.",
  "I felt like I had to do this. (R)",
  "I did this task because I had no choice. (R)",
  "I did this task because I wanted to.",
  "I did this freely, without feeling obligated.",
];

const FLOW_ITEMS = [
  "I felt just the right amount of challenge.",
  "My thoughts/activities ran fluidly and smoothly.",
  "I didn't notice time passing.",
  "I had no difficulty concentrating.",
  "My mind was completely clear.",
  "I was totally absorbed in what I was doing.",
  "The right thoughts/movements occurred of their own accord.",
  "I knew what I had to do each step of the way.",
  "I felt that I had everything under control.",
  "I was completely lost in thought.",
];

const MONOTONY_ITEMS = [
  "The tasks felt very repetitive and monotonous.",
  "I found myself going through the motions without really thinking.",
  "The tasks became tedious after a while.",
  "I wished the tasks had more variety.",
];

const FATIGUE_ITEMS = [
  "I feel mentally exhausted after this session.",
  "My concentration dropped noticeably by the end.",
  "I found it increasingly hard to focus as the session went on.",
  "I feel tired from the mental effort required.",
];

export default function QuestionnairePage() {
  const router = useRouter();
  const { participant, updateStatus } = useExperiment();
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(0);

  const [imiInterest, setImiInterest] = useState<number[]>(
    new Array(IMI_INTEREST.length).fill(0)
  );
  const [imiChoice, setImiChoice] = useState<number[]>(
    new Array(IMI_CHOICE.length).fill(0)
  );
  const [flowScale, setFlowScale] = useState<number[]>(
    new Array(FLOW_ITEMS.length).fill(0)
  );
  const [monotony, setMonotony] = useState<number[]>(
    new Array(MONOTONY_ITEMS.length).fill(0)
  );
  const [fatigue, setFatigue] = useState<number[]>(
    new Array(FATIGUE_ITEMS.length).fill(0)
  );
  const [perceivedPersonalization, setPerceivedPersonalization] = useState(0);
  const [perceivedEngagement, setPerceivedEngagement] = useState(0);
  const [willingnessExtra, setWillingnessExtra] = useState(0);
  const [openFeedback, setOpenFeedback] = useState("");

  if (!participant) {
    router.push("/");
    return null;
  }

  function updateArr(
    setter: React.Dispatch<React.SetStateAction<number[]>>,
    idx: number,
    val: number
  ) {
    setter((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  }

  const steps = [
    <ScaleSection
      key="imi-interest"
      title="Task experience"
      description="1 = Strongly disagree · 7 = Strongly agree"
      items={IMI_INTEREST}
      values={imiInterest}
      onChange={(i, v) => updateArr(setImiInterest, i, v)}
    />,
    <ScaleSection
      key="imi-choice"
      title="Perceived choice"
      description="1 = Strongly disagree · 7 = Strongly agree"
      items={IMI_CHOICE}
      values={imiChoice}
      onChange={(i, v) => updateArr(setImiChoice, i, v)}
    />,
    <ScaleSection
      key="flow"
      title="Flow experience"
      description="1 = Strongly disagree · 7 = Strongly agree"
      items={FLOW_ITEMS}
      values={flowScale}
      onChange={(i, v) => updateArr(setFlowScale, i, v)}
    />,
    <ScaleSection
      key="monotony-fatigue"
      title="Monotony and fatigue"
      description="1 = Strongly disagree · 7 = Strongly agree"
      items={[...MONOTONY_ITEMS, ...FATIGUE_ITEMS]}
      values={[...monotony, ...fatigue]}
      onChange={(i, v) => {
        if (i < MONOTONY_ITEMS.length) {
          updateArr(setMonotony, i, v);
        } else {
          updateArr(setFatigue, i - MONOTONY_ITEMS.length, v);
        }
      }}
    />,
    // Final step: manipulation checks + willingness + open feedback
    <div key="final">
      <ScaleSection
        title="Overall impression"
        description="1 = Strongly disagree · 7 = Strongly agree"
        items={[
          "The way tasks were presented felt tailored to my personal preferences.",
          "The way tasks were presented made the work more interesting.",
        ]}
        values={[perceivedPersonalization, perceivedEngagement]}
        onChange={(i, v) => {
          if (i === 0) setPerceivedPersonalization(v);
          else setPerceivedEngagement(v);
        }}
      />
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-900 mb-2">
          Willingness to continue
        </h3>
        <p className="text-xs text-gray-500 mb-3">
          You have completed all required tasks. If you could optionally
          continue, how many extra tasks would you choose to do? (0-20)
        </p>
        <input
          type="range"
          min="0"
          max="20"
          value={willingnessExtra}
          onChange={(e) => setWillingnessExtra(parseInt(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>0 (none)</span>
          <span className="font-medium text-gray-700">
            {willingnessExtra}
          </span>
          <span>20 (many more)</span>
        </div>
      </div>
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-2">
          Any other thoughts? (optional)
        </h3>
        <textarea
          value={openFeedback}
          onChange={(e) => setOpenFeedback(e.target.value)}
          placeholder="Share anything about your experience..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none h-24 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>
    </div>,
  ];

  const allScalesComplete = () => {
    if (step < steps.length - 1) return true;
    return perceivedPersonalization > 0 && perceivedEngagement > 0;
  };

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const res = await fetch("/api/questionnaire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participantId: participant!.id,
          imiInterest,
          imiChoice,
          flowScale,
          monotony,
          fatigue,
          perceivedPersonalization,
          perceivedEngagement,
          willingnessExtra,
          openFeedback,
        }),
      });

      if (res.ok) {
        await updateStatus("COMPLETED");
        router.push("/debrief");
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
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-semibold text-gray-900">
            Feedback survey
          </h1>
          <span className="text-sm text-gray-400">
            {step + 1} / {steps.length}
          </span>
        </div>

        <div className="w-full h-1 bg-gray-100 rounded-full mb-6">
          <div
            className="h-1 bg-gray-900 rounded-full transition-all duration-300"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>

        {steps[step]}

        <div className="flex justify-between mt-6">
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
              className="px-6 py-2 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-800 transition-colors"
            >
              Continue
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!allScalesComplete() || submitting}
              className="px-6 py-2 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-800 disabled:bg-gray-300 transition-colors"
            >
              {submitting ? "Submitting..." : "Complete study"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
