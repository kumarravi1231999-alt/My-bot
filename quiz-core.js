const AR_OPTIONS = [
  "कथन और कारण दोनों सही हैं, और कारण कथन की सही व्याख्या है",
  "कथन और कारण दोनों सही हैं, पर कारण कथन की सही व्याख्या नहीं है",
  "कथन सही है, कारण गलत है",
  "कथन गलत है, कारण सही है"
];
const LETTERS = ["A", "B", "C", "D"];

function shuffle(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function mcq([q, ...opts]) {
  const options = shuffle(opts);
  return { type: "बहुविकल्पीय", q, options, answer: options.indexOf(opts[0]) };
}

function assertion([a, r, answer]) {
  return { type: "कथन-कारण", q: `कथन (A): ${a}\n\nकारण (R): ${r}`, options: AR_OPTIONS, answer };
}

function matching(pairs, random = Math.random) {
  // order[n] = स्तंभ II के स्थान n पर कौन-से जोड़े का उत्तर है
  const order = shuffle([0, 1, 2, 3], random);
  const code = perm => perm.map((pos, i) => `${LETTERS[i]}-${pos + 1}`).join(", ");
  const correct = [0, 1, 2, 3].map(i => order.indexOf(i));
  const options = new Set([code(correct)]);
  while (options.size < 4) options.add(code(shuffle(correct, random)));
  const list = shuffle([...options], random);
  const q = "सही मिलान चुनिए\n\nस्तंभ I\n" + pairs.map((p, i) => `${LETTERS[i]}. ${p[0]}`).join("\n") +
    "\n\nस्तंभ II\n" + order.map((i, n) => `${n + 1}. ${pairs[i][1]}`).join("\n");
  return { type: "मिलान", q, options: list, answer: list.indexOf(code(correct)) };
}

// एक ही बीज से हर बार एक ही क्रम, ताकि क्विज़, पेपर और उत्तर कुंजी मेल खाएँ
function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function gsGayaQuestions() {
  const random = seeded(2026);
  return gsGayaSubjects.flatMap(s =>
    [...s.ar.map(assertion), ...s.match.map(p => matching(p, random))]
      .map(item => ({ ...item, subject: s.name })));
}
