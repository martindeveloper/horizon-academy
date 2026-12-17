export function normalize(value) {
  return value
    .toLocaleLowerCase("cs")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim()
    .replace(/\s+/g, " ");
}
export function fits(value, answers, tolerance) {
  if (!value.trim()) return false;
  if (tolerance === undefined) return answers.some((a) => normalize(a) === normalize(value));
  const v = value.trim().replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(v) && Math.abs(Number(v) - Number(answers[0])) <= tolerance + 1e-8;
}
// Výchozí intervaly pro nácvik. Po nápovědě zopakovat bez pomoci.
export function update(old, grade, now) {
  if (grade === "seen")
    return old ?? { grade, attempts: 0, correct: 0, streak: 0, due: now, retained: false };
  // Další správná odpověď před termínem se započítá jen do statistik.
  if (grade === "ok" && old?.grade === "ok" && now < old.due)
    return { ...old, attempts: old.attempts + 1, correct: old.correct + 1 };
  const streak = grade === "ok" ? (old?.streak ?? 0) + 1 : 0;
  const retained =
    grade === "ok" && old?.grade === "ok" && (old.retained === true || old.due <= now);
  const delay =
    grade === "miss"
      ? 600000
      : grade === "help"
        ? 3600000
        : [1, 3, 7, 14, 30][Math.min(4, streak - 1)] * 86400000;
  return {
    streak,
    retained,
    due: now + delay,
    attempts: (old?.attempts ?? 0) + 1,
    correct: (old?.correct ?? 0) + Number(grade === "ok"),
    grade,
  };
}
