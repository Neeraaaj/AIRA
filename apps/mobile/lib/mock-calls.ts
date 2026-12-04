import type { CallSummary } from "@call/shared";

export type CallItem = {
  id: string;
  createdAt: string;
  summary: CallSummary;
};

export const MOCK_CALLS: CallItem[] = [
  {
    id: "1",
    createdAt: "2026-12-04T10:15:00+05:30",
    summary: {
      caller_name: "Shubham",
      company: "debacle.ai",
      purpose: "Job opportunity, wants a callback.",
      category: "job",
      urgency: "medium",
      callback_needed: true,
      callback_number: "9326576727",
      notification_text: "Recruiter from debacle.ai wants a callback",
    },
  },
  {
    id: "2",
    createdAt: "2026-12-04T09:02:00+05:30",
    summary: {
      caller_name: null,
      company: null,
      purpose: "Amazon delivery at the gate.",
      category: "delivery",
      urgency: "low",
      callback_needed: false,
      callback_number: null,
      notification_text: "Courier: parcel at the gate",
    },
  },
];

export const findCall = (id: string) => MOCK_CALLS.find((c) => c.id === id);