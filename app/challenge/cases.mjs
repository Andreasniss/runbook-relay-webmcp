import report from "../../evals/control-plane/verification.json" with { type: "json" };

export const recordedOn = report.generatedAt.slice(0, 10);

function record(id) {
  const match = report.cases.find((entry) => entry.id === id);
  if (!match?.passed) throw new Error(`Missing verified incident case ${id}`);
  return match;
}

export const cases = [
  {
    record: record("C08"),
    title: "Lost reply",
    setup: "The server commits a change, but the reply never reaches the client. The client retries the exact same request.",
    question: "How many execution rows will the server store?",
    choices: ["Zero", "One", "Two"],
    answer: "One",
    explanation: "The server recognizes the request and returns the stored result. The resource version stays the same. Check the original request before issuing a new one.",
  },
  {
    record: record("C09"),
    title: "Partial failure",
    setup: "A change fails partway through. The operator retries the request and gets a stored result.",
    question: "What should the operator do next?",
    choices: ["Close the incident", "Assume nothing changed", "Review what needs recovery"],
    answer: "Review what needs recovery",
    explanation: "A replay can return a failure. The server recorded the attempt and still requires recovery. Check what changed before deciding how to repair it.",
  },
  {
    record: record("C10"),
    title: "Health check",
    setup: "The server confirms it shifted traffic. The service is still outside its health target.",
    question: "Can you close the incident?",
    choices: ["Yes, the action ran", "No, keep monitoring"],
    answer: "No, keep monitoring",
    explanation: "The action ran, but service health is a separate check. Keep the incident open until the service meets its recovery criteria.",
  },
];

export function resultFacts(entry) {
  const yesNo = (value) => value === undefined ? "Unknown" : value ? "Yes" : "No";
  return [
    ["Execution rows", String(entry.executionRows)],
    ["Replayed", yesNo(entry.replayed)],
    entry.recoveryRequired !== undefined
      ? ["Recovery needed", yesNo(entry.recoveryRequired)]
      : ["Service recovered", yesNo(entry.syntheticServiceRecovered)],
  ];
}
