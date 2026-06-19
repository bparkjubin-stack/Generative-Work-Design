"use client";

import { useState } from "react";

interface CustomerRecord {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
  orderId: string;
  amount: string;
}

interface TaskCardProps {
  recordA: Record<string, string>;
  recordB: Record<string, string>;
  onSubmit: (markedDiffs: string[]) => void;
  disabled?: boolean;
}

const FIELD_LABELS: Record<string, string> = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  address: "Address",
  city: "City",
  postcode: "Postcode",
  orderId: "Order ID",
  amount: "Amount",
};

const FIELDS = Object.keys(FIELD_LABELS);

export default function TaskCard({
  recordA,
  recordB,
  onSubmit,
  disabled,
}: TaskCardProps) {
  const [marked, setMarked] = useState<Set<string>>(new Set());

  function toggleField(field: string) {
    if (disabled) return;
    setMarked((prev) => {
      const next = new Set(prev);
      if (next.has(field)) {
        next.delete(field);
      } else {
        next.add(field);
      }
      return next;
    });
  }

  function handleSubmit() {
    onSubmit(Array.from(marked));
    setMarked(new Set());
  }

  return (
    <div>
      <p className="text-xs text-gray-500 mb-3">
        Compare the two records below. Click on any field where you spot a
        difference, then submit.
      </p>

      <div className="grid grid-cols-[1fr,auto,1fr] gap-0 border border-gray-200 rounded-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gray-50 px-4 py-2 text-xs font-medium text-gray-500 border-b border-gray-200">
          Record A
        </div>
        <div className="bg-gray-50 px-2 py-2 text-xs font-medium text-gray-400 border-b border-gray-200 border-x border-gray-200">
          Field
        </div>
        <div className="bg-gray-50 px-4 py-2 text-xs font-medium text-gray-500 border-b border-gray-200">
          Record B
        </div>

        {/* Rows */}
        {FIELDS.map((field, i) => {
          const isMarked = marked.has(field);
          const isLast = i === FIELDS.length - 1;
          const rowBorder = isLast ? "" : "border-b border-gray-100";

          return (
            <div key={field} className="contents">
              <button
                type="button"
                onClick={() => toggleField(field)}
                className={`px-4 py-2.5 text-left text-sm transition-colors ${rowBorder} ${
                  isMarked
                    ? "bg-amber-50 text-amber-900"
                    : "hover:bg-gray-50 text-gray-900"
                }`}
              >
                {recordA[field]}
              </button>
              <div
                className={`px-2 py-2.5 text-xs text-gray-400 border-x border-gray-200 flex items-center ${rowBorder} ${
                  isMarked ? "bg-amber-50" : ""
                }`}
              >
                {FIELD_LABELS[field]}
                {isMarked && (
                  <span className="ml-1 text-amber-600">⚠</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => toggleField(field)}
                className={`px-4 py-2.5 text-left text-sm transition-colors ${rowBorder} ${
                  isMarked
                    ? "bg-amber-50 text-amber-900"
                    : "hover:bg-gray-50 text-gray-900"
                }`}
              >
                {recordB[field]}
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between mt-4">
        <p className="text-xs text-gray-400">
          {marked.size === 0
            ? "No differences marked"
            : `${marked.size} field${marked.size > 1 ? "s" : ""} marked`}
        </p>
        <button
          onClick={handleSubmit}
          disabled={disabled}
          className="px-5 py-2 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-800 disabled:bg-gray-300 transition-colors"
        >
          Submit
        </button>
      </div>
    </div>
  );
}
