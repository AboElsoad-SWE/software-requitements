// The six unreferenced prompts belong to the undated essay bank only.
const excludedEssays = new Set([
  "DEF-1",
  "DEF-2",
  "LST-1",
  "LST-2",
  "LST-3",
  "LST-25",
]);
export function isAvailable(q) {
  return !(
    excludedEssays.has(q.id) &&
    !q.options &&
    !q.ref &&
    (q.paper === "DEF" || q.paper === "LST")
  );
}

// Each row identifies equivalent prompts, even when the options or wording differ.
// Keep separate questions that share a lecture topic but ask different things.
const repeated = `
26F1 25F10
26M1 26B7
26F6 23F59
26F7 25F15
26F8 25F25 23F42 DEF-21
26F9 25M17 23F51 DEF-7
26F11 26M7 26B3 25F13 23F32 DEF-13
26F12 26M9 26B5 25F5
26F13 25B10 25M6 23F48
26F14 25F4
26F15 25F20
23F28 DEF-11
26F17 25F19
26F18 25F2 23F21
26F19 26M2 26B8 25F9 25M2 23F24
26F20 25F24 23F29
26F22 25F27 23F60
26F24 25F21 23F3 DEF-9
26F25 26M3 26B9 25F17 DEF-5
26F26 25F23
26F27 25B3 25M4 23F34
26F29 25F30 26F-3g 26M8 26B4
26F32 25F26
26F34 25F28 23F14 DEF-14
26F35 25F14 23F45
26F36 25F11 23F11
26F37 25F8
26F38 23F37
26F-2 LST-4
26F-3a 23F58
26F-3b 23F26 DEF-16
26F-3c DEF-18
26F-3d DEF-19
26F-3e DEF-23
26F-3f 25B2 25M13 23F40
26F-3h 23F27
23F31 DEF-17
26M4 26B10 25F3
26M5 26B1 23F54
26M6 26B2 25F1
26M10 26B6 25F16
25F22 25M19 23F15
25B1 25M16 23F56
25B4 25M10 23F10
25B5 25M15 23F12
25B6 25M20 23F35
25B7 25M18 23F30
25B8 25M14 23F44
25B9 25M12 23F55
25M1 23F7
25M3 23F33
25M5 23F9
25M7 23F39
25M8 23F52
25M9 23F47
25M11 23F5 DEF-8
`
  .trim()
  .split("\n");
const aliases = new Map();
for (const line of repeated) {
  const ids = line.trim().split(/\s+/);
  for (const id of ids) aliases.set(id, ids[0]);
}
export function groupQuestions(items, { legacy = false } = {}) {
  const groups = new Map();
  for (const x of items) {
    const key =
      !legacy && ["DIA-13", "DIA-18"].includes(x.id)
        ? "order-state-diagram"
        : (aliases.get(x.id) ?? x.q.toLowerCase().replace(/[^a-z0-9]/g, ""));
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(x);
  }
  return Array.from(groups.values());
}
// Keep each saved response paired with its original choices, including shuffled versions.
export function representative(group, responses) {
  // Self-marking a matching essay must not replace an existing MCQ attempt in All.
  const attemptedChoices = group.filter(
    (x) => x.options && (responses[x.id]?.checked || responses[x.id]?.value),
  );
  function rank(x) {
    const a = responses[x.id];
    return (
      a?.attemptedAt ||
      (a?.checked ? 3 : a?.value || a?.lines?.length ? 2 : a?.star ? 1 : 0)
    );
  }
  return (attemptedChoices.length ? attemptedChoices : group).reduce(
    (best, x) => (rank(x) > rank(best) ? x : best),
  );
}
