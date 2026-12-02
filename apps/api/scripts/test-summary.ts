import { summarizeCall } from "../src/ai/summarize.js";

const summary = await summarizeCall([
  { role: "agent", message: "Hi, this is Aira, Neeraj's assistant. May I know who's calling?" },
  { role: "user", message: "Shubham Mishra from debacle dot ai, it's about a job opportunity." },
  { role: "agent", message: "Thanks Shubham. Is it urgent, and should he call you back?" },
  { role: "user", message: "Yes please, on nine three two six five seven six seven two seven." },
]);
console.log(summary);