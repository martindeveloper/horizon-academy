export function normalize(value) {
  return value
    .toLocaleLowerCase("cs")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim()
    .replace(/\s+/g, " ");
}
// Vědecký zápis u odpovědí s hmotností v kg. Číselná pole s tolerancí mají vlastní pravidla.
function mass(value) {
  const match = normalize(value)
    .replace(",", ".")
    .match(
      /^(\d+(?:\.\d+)?)\s*(?:e\+?|[×x*·]\s*10\s*(?:\^\s*|(?=[⁰¹²³⁴⁵⁶⁷⁸⁹])))([\d⁰¹²³⁴⁵⁶⁷⁸⁹]{1,3})\s*(?:kg)?$/,
    );
  if (!match) return NaN;
  const exponent = match[2].replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (digit) =>
    String("⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(digit)),
  );
  return Number(match[1] + "e" + exponent);
}
export function fits(value, answers, tolerance) {
  if (!value.trim()) return false;
  if (tolerance === undefined && answers[0]?.includes("× 10") && answers[0].endsWith(" kg")) {
    const n = mass(value);
    return Number.isFinite(n) && answers.some((a) => mass(a) === n);
  }
  if (tolerance === undefined) return answers.some((a) => normalize(a) === normalize(value));
  const input = value.trim().replace(",", ".");
  const v = /^-?\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:\.\d+)?$/.test(input)
    ? input.replace(/\s/g, "")
    : input;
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
