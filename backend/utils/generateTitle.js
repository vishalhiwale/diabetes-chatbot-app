const intentMap = [
  { keywords: ["diet", "food", "eat", "meal"], title: "Diet Plan" },
  { keywords: ["sugar", "glucose", "control", "reduce"], title: "Sugar Control" },
  { keywords: ["medicine", "insulin", "tablet"], title: "Medication Advice" },
  { keywords: ["symptom", "pain", "feel"], title: "Symptoms Check" },
  { keywords: ["exercise", "walk", "fitness"], title: "Exercise Plan" },
];

const stopWords = [
  "how", "can", "what", "is", "are", "the", "a", "an",
  "to", "for", "of", "and", "in", "on", "with"
];

export function generateChatTitle(message) {
  if (!message || typeof message !== "string") {
    return "New Chat";
  }

  const text = message.toLowerCase();

  const intentMap = [
    { keywords: ["diet", "food", "eat", "meal"], title: "Diet Plan" },
    { keywords: ["sugar", "glucose", "control"], title: "Sugar Control" },
    { keywords: ["medicine", "insulin"], title: "Medication Advice" },
    { keywords: ["symptom", "pain"], title: "Symptoms Check" },
  ];

  for (let intent of intentMap) {
    if (intent.keywords.some(word => text.includes(word))) {
      return intent.title;
    }
  }

  return "New Chat";
}