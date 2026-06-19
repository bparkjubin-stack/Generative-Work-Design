"use client";

import { useExperiment } from "@/lib/ExperimentContext";

export default function DebriefPage() {
  const { participant } = useExperiment();

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          Thank you
        </h1>
        <p className="text-gray-500 text-sm mb-6">
          You have completed the study.
        </p>

        <div className="space-y-4 text-[15px] text-gray-700 leading-relaxed">
          <p>
            This study investigates <strong>generative work design</strong> — a
            new concept exploring how AI can personalise the way work tasks are
            presented to improve motivation, engagement, and performance.
          </p>

          <p>
            Participants were randomly assigned to one of four conditions. Some
            saw a standard task interface, while others experienced an
            AI-personalised version that adapted the visual presentation,
            feedback style, and narrative framing based on their stated
            preferences. Importantly, the actual verification tasks were
            identical across all conditions — only the experience layer
            differed.
          </p>

          <p>
            We are testing whether AI-generated experiential design can
            meaningfully change how people feel about and perform on repetitive
            work, even when the work content itself does not change. This has
            implications for how organisations design jobs in an era of
            increasingly capable AI.
          </p>

          <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
            <p className="font-medium text-gray-900 mb-1">Your data</p>
            <p className="text-sm text-gray-600">
              All responses are anonymous and will be used solely for academic
              research. Your Prolific payment will be processed within 48
              hours.
            </p>
          </div>

          {participant && (
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
              <p className="text-sm text-blue-800">
                Your participant ID for reference:{" "}
                <code className="text-xs bg-blue-100 px-1 py-0.5 rounded">
                  {participant.id}
                </code>
              </p>
            </div>
          )}

          <p className="text-sm text-gray-500">
            If you have any questions about this study, please contact the
            research team at{" "}
            <span className="text-gray-700">
              researcher@university.ac.uk
            </span>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
