/**
 * Deterministic 3-Tier 4-Option Question Generator (docs/GDD.md Section 7).
 * Guarantees 4 unique positive integer choices in O(1) bounded time with zero unbounded while loops.
 */
function shuffleArray(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateOptions(a, b, rng = Math.random) {
  const correct = a * b;
  const minWindow = Math.max(1, correct - 15);
  const maxWindow = correct + 15;

  // Tier 1 — Pedagogical candidate pool
  const candidates = new Set();
  const addCandidate = (val) => {
    if (Number.isInteger(val) && val >= minWindow && val <= maxWindow && val !== correct) {
      candidates.add(val);
    }
  };

  // Adjacent operand multiples
  addCandidate(a * (b - 1));
  addCandidate(a * (b + 1));
  addCandidate((a - 1) * b);
  addCandidate((a + 1) * b);

  // Near arithmetic & place-value offsets
  for (const offset of [-10, -3, -2, -1, 1, 2, 3, 10]) {
    addCandidate(correct + offset);
  }

  // Operation trap (a + b) & two-digit swap
  addCandidate(a + b);
  if (correct >= 10 && correct <= 99) {
    const tens = Math.floor(correct / 10);
    const ones = correct % 10;
    if (tens !== ones && ones > 0) {
      addCandidate(ones * 10 + tens);
    }
  }

  // Tier 2 — Bounded selection
  const distractors = shuffleArray([...candidates], rng).slice(0, 3);

  // Tier 3 — Deterministic O(1) guaranteed fallback
  for (let delta = 1; distractors.length < 3 && delta <= 20; delta += 1) {
    const plus = correct + delta;
    if (plus !== correct && !distractors.includes(plus)) {
      distractors.push(plus);
    }
    if (distractors.length < 3) {
      const minus = correct - delta;
      if (minus >= 1 && minus !== correct && !distractors.includes(minus)) {
        distractors.push(minus);
      }
    }
  }

  return shuffleArray([correct, ...distractors], rng);
}

export function buildQuestion(a, b, rng = Math.random) {
  return {
    a,
    b,
    correct: a * b,
    factKey: `${a}x${b}`,
    options: generateOptions(a, b, rng),
  };
}

/**
 * Generates an ordered list of questions for Exploration (6), Challenge (8), or Practice/Guardian.
 */
export function generateStageDeck(tableN, stageType, rng = Math.random) {
  if (stageType === 'exploration') {
    // 6 questions: gentler first 3 from [1..5], next 3 from [6..10]
    const low = shuffleArray([1, 2, 3, 4, 5], rng).slice(0, 3);
    const high = shuffleArray([6, 7, 8, 9, 10], rng).slice(0, 3);
    return [...low, ...high].map((m) => buildQuestion(tableN, m, rng));
  }

  if (stageType === 'challenge') {
    // 8 shuffled questions across full [1..10]
    const operands = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rng).slice(0, 8);
    return operands.map((m) => buildQuestion(tableN, m, rng));
  }

  // Guardian / extended sequence: 70% current table, 30% prior tables when N >= 2
  const deck = [];
  let recent = [];
  for (let i = 0; i < 12; i += 1) {
    let a = tableN;
    if (tableN >= 2 && rng() < 0.3) {
      a = 1 + Math.floor(rng() * (tableN - 1));
    }
    let b = 1 + Math.floor(rng() * 10);
    let tries = 0;
    while (recent.includes(`${a}x${b}`) && tries < 10) {
      b = 1 + Math.floor(rng() * 10);
      tries += 1;
    }
    recent = [...recent.slice(-1), `${a}x${b}`];
    deck.push(buildQuestion(a, b, rng));
  }
  return deck;
}

