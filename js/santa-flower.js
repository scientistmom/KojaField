(function (root) {
  "use strict";

  const defaultTotal = 8;
  const openingOrder = [0, 4, 2, 7, 1, 5, 3, 6];
  const bractLengths = [1, 0.94, 0.98, 0.95];

  function openBract(index) {
    const [base, highlight, fold] = index % 2 === 0
      ? ["#dc3c4d", "#f66a67", "#b62943"]
      : ["#c92a45", "#e8515c", "#a51f3a"];
    return `<path d="M0-9c-3-4-6-9-6-14l-2-4 2-1c0-7 4-12 6-19 3 8 7 13 7 19l2 1-2 4C7-17 4-12 0-9Z" fill="${base}" stroke="#982437" stroke-width="1.45" stroke-linejoin="round"/>
      <path d="M0-12q-5-7-5-13l-1-2 2-1q0-7 4-14-2 16 0 30Z" fill="${highlight}"/>
      <path d="M1-12q6-7 5-14l1-1-2-1q0-5-4-14 1 17 0 30Z" fill="${fold}" opacity=".48"/>
      <path d="M0-14q-1-12 0-25m0 11 4-4m-4 10-3-4" fill="none" stroke="#ffab93" stroke-width="1.12" stroke-linecap="round"/>`;
  }

  function foldedBract(index) {
    const green = index % 2 === 0 ? "#70ad58" : "#5d9c51";
    return `<path d="M0-12q-6-4-6-11 0-6 6-11 6 5 6 11 0 7-6 11Z" fill="${green}" stroke="#326e43" stroke-width="1.45"/>
      <path d="M0-15q-4-3-4-8 0-6 4-9-2 9 0 17Z" fill="#a8d876"/>
      <path d="M-2-30 0-34q3 3 4 7-3-2-6-3Z" fill="#db8b7a"/>
      <path d="M1-17q-2-5 0-10" fill="none" stroke="#d7eea3" stroke-width="1.14" stroke-linecap="round"/>`;
  }

  function bloomCenter(open) {
    if (open < 3) {
      return `<path d="M-6 2q-3-7 3-10 2 1 3 3 1-3 3-4 5 3 4 8-1 6-7 7-5-1-6-4Z" fill="#93bd57" stroke="#457944" stroke-width="1.4"/>
        <path d="M-3 1q-1-4 0-5m4 5 2-6" fill="none" stroke="#d5e896" stroke-width="1.2" stroke-linecap="round"/>`;
    }
    return `<path d="M-7-2q1-6 7-6 7-1 9 6 0 6-6 8-9 2-10-8Z" fill="#699a45" stroke="#46773e" stroke-width="1.25"/>
      <g fill="#f6d96e" stroke="#956d40" stroke-width=".7">
        <circle cx="-3.8" cy="-2.4" r="2.5"/><circle cx="1.8" cy="-4.1" r="2.35"/>
        <circle cx="5" cy=".3" r="2.25"/><circle cx="0" cy="2.7" r="2.45"/>
      </g>`;
  }

  function bloom(total, open) {
    const suppliedTotal = Math.trunc(total);
    const count = Number.isFinite(suppliedTotal) ? Math.max(0, suppliedTotal) : 0;
    if (count === 0) return "";
    const opened = Math.min(count, Math.max(0, Math.trunc(open) || 0));
    const width = Math.min(1, defaultTotal / count);
    const bracts = Array.from({ length: count }, (_, index) => {
      const rotation = index * 360 / count - 3;
      const length = bractLengths[index % bractLengths.length];
      const order = count === defaultTotal ? openingOrder[index] : index;
      const isOpen = order < opened;
      const blade = isOpen ? openBract(index) : foldedBract(index);
      return `<g transform="rotate(${rotation}) scale(${width * length} ${length})" data-santa-bract="${isOpen ? "open" : "closed"}">
        <path d="M0-6v-10" fill="none" stroke="#589251" stroke-width="2.1"/>
        ${blade}
      </g>`;
    }).join("");
    return bracts + bloomCenter(opened);
  }

  function flower({ total = defaultTotal, open = total } = {}) {
    const stem = (Math.trunc(open) || 0) <= 0
      ? '<path d="M0 3q2 8 0 19" fill="none" stroke="#739552" stroke-width="3.2" stroke-linecap="round"/>'
      : "";
    return `<svg class="santa-flower" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <g transform="translate(50 50)">${stem}${bloom(total, open)}</g>
    </svg>`;
  }

  const canopy = [
    [53, 37, 0.42, -12, "M91 113C86 91 72 79 63 64S55 50 53 37"],
    [95, 23, 0.445, 6, "M97 113C93 89 105 60 99 46Q96 34 95 23"],
    [137, 34, 0.42, 13, "M103 112C115 84 132 64 137 34"],
    [22, 62, 0.37, -16, "M64 66C51 58 39 67 22 62"],
    [69, 73, 0.4, -6, "M87 103C85 91 80 86 69 73"],
    [115, 66, 0.4, 18, "M98 99C109 91 119 83 115 66"],
    [167, 59, 0.38, 14, "M126 69C137 61 151 61 167 59"],
    [32, 99, 0.32, -8, "M80 89C62 86 48 99 32 99"],
    [152, 94, 0.34, 2, "M111 94C124 99 139 90 152 94"],
  ];

  const tenCanopy = [
    canopy[0],
    [95, 24, 0.445, 6, "M97 113C93 89 105 60 99 46Q96 34 95 24"],
    canopy[2],
    canopy[3],
    [67, 73, 0.37, -6, "M87 103C84 91 78 84 67 73"],
    [120, 69, 0.38, 18, "M98 99C109 91 122 83 120 69"],
    canopy[6],
    canopy[7],
    [95, 90, 0.28, -4, "M97 113Q90 103 95 90"],
    canopy[8],
  ];

  function canopyFoliage() {
    const leaves = [
      [79, 93, -76, 0.68, "#50815d"],
      [94, 106, -50, 0.88, "#46815c"],
      [97, 107, -16, 0.91, "#558c62"],
      [99, 108, 30, 0.78, "#3c7656"],
      [108, 97, 61, 0.68, "#507d59"],
      [104, 112, 76, 0.86, "#568a5f"],
      [92, 111, -90, 0.84, "#609568"],
      [105, 111, 46, 0.68, "#69a170"],
    ];
    return leaves.map(([x, y, angle, scale, color]) =>
      `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
        <path d="M0 0C-7-5-15-11-14-21l-4-4 4-5c-1-6 6-12 14-17 3 8 10 11 12 18l5 2-3 5C13-11 7-6 0 0Z" fill="${color}" stroke="#345f48" stroke-width="1.35" stroke-linejoin="round"/>
        <path d="M0-2C-5-10-11-15-11-23l-3-3 3-4c0-6 5-10 11-15-4 14-4 29 0 43Z" fill="#9ab785" opacity=".29"/>
        <path d="M0-1Q-4-22 0-40M-2-14q-4-7-10-10m10 12q5-9 12-14M-2-25q-3-4-6-6" fill="none" stroke="#c2d5a0" stroke-opacity=".68" stroke-width="1.15" stroke-linecap="round"/>
      </g>`).join("");
  }

  function plant(scores) {
    const upperRow = [[47, 26, 0.49, -9], [95, 25, 0.49, 7], [143, 27, 0.49, -5]];
    const lowerRow = [[29, 71, 0.50, 5], [161, 71, 0.50, 9]];
    if (scores.length > 5) lowerRow.splice(1, 0, [95, 74, 0.50, -7]);
    const compactRow = (count, y) => Array.from({ length: count }, (_, index) => [
      25 + index * 140 / (count - 1),
      y + (index % 2 ? 2 : 0),
      count > 4 ? 0.35 : 0.43,
      index % 2 ? 6 : -5,
    ]);
    const upperCount = Math.ceil(scores.length / 2);
    const fullCanopy = scores.length === canopy.length ? canopy
      : scores.length === tenCanopy.length ? tenCanopy : null;
    const useFullCanopy = Boolean(fullCanopy);
    const blooms = fullCanopy || (scores.length > 6 ? [
      ...compactRow(upperCount, 24),
      ...compactRow(scores.length - upperCount, 72),
    ] : scores.length > 4 ? [...upperRow, ...lowerRow] : [
      [34, 65, 0.55, -9], [71, 29, 0.53, 7],
      [121, 30, 0.53, -5], [155, 69, 0.55, 9],
    ]);
    const stems = blooms.map(([x, y, , , path]) => {
      if (path) return path;
      const bendX = Math.round(97 + (x - 97) / 3);
      const bendY = Math.round(60 + y / 2);
      return `M97 117Q${bendX} ${bendY} ${x} ${y}`;
    }).join(" ");
    const heads = blooms.map(([x, y, scale, rotation], index) => {
      const score = scores[index];
      const total = score?.total ?? defaultTotal;
      const open = score?.open ?? score;
      return `<g transform="translate(${x} ${y}) scale(${scale}) rotate(${rotation})" data-santa-lesson-bloom="${index + 1}">${bloom(total, open)}</g>`;
    }).join("");
    const foliage = useFullCanopy ? canopyFoliage() : `<g stroke="#2b6d4a" stroke-width="1.2" stroke-linejoin="round">
          <path d="M96 112q-13-3-23-13-14-1-30-16l12 1 4-3q24 4 37 29Z" fill="#52a56b"/>
          <path d="M92 99Q75 97 65 86l-3-5Q45 77 39 66q31-1 41 13 9 6 12 20Z" fill="#398657"/>
          <path d="M90 77q-16-4-25-17-5-7-7-18l9 5 2 4q17 4 21 26Z" fill="#6eaf65"/>
          <path d="M99 94q-7-19 2-33l13-14 1 9 5 1q-5 22-21 37Z" fill="#4e9c60"/>
          <path d="M104 109q7-19 23-23l17-9-3 10 6 2q-16 19-43 20Z" fill="#398457"/>
          <path d="M110 83q2-19 17-27l15-5-4 8 4 2q-10 17-32 22Z" fill="#74b36c"/>
        </g>
        <path d="M93 108Q72 94 50 86m40 12Q65 76 46 70m41 4Q76 60 63 49m38 42q1-22 12-36m-7 52q19-8 33-25m-27-2q10-12 24-24" fill="none" stroke="#b6d98c" stroke-width="1.35" stroke-linecap="round" opacity=".85"/>`;
    return `<svg class="garden-santa-plant" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 145" aria-hidden="true" focusable="false">
      <ellipse cx="97" cy="134" rx="55" ry="8" fill="#a5b9b2" opacity=".34"/>
      <path d="M43 134q9-8 24-6 16-8 31-2 19-7 37 1 12 0 20 7-16 8-55 7-34 2-57-7Z" fill="#fffffa" stroke="#dce7df" stroke-width="1.4"/>
      <g class="garden-santa-stems">
        <path d="${stems}" fill="none" stroke="#386a50" stroke-width="2.8" stroke-linecap="round"/>
        ${foliage}
        ${heads}
      </g>
      <g class="garden-santa-pot">
        <path d="M69 112h58l-7 20q-2 4-9 4H85q-8 0-10-5Z" fill="#b96851" stroke="#8b4c3d" stroke-width="1.55"/>
        <path d="M77 119q7 4 20 3l23-3-3 12q-9 4-29 3-7-1-8-6Z" fill="#d68a65"/>
        <path d="M78 127q20 5 39 0" fill="none" stroke="#efb18a" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M67 110q3-5 30-5t31 5l-1 9q-13 3-31 3-23 0-27-4Z" fill="#d9916d" stroke="#8b4c3d" stroke-width="1.5"/>
        <ellipse cx="98" cy="110" rx="28" ry="4.2" fill="#f4c59a"/>
        <ellipse cx="98" cy="110" rx="23" ry="2.7" fill="#6b4b38"/>
        <path d="m95 111 2-10 2 10m-3 0 7-12" fill="none" stroke="#3f8851" stroke-width="2.7" stroke-linecap="round"/>
        <path d="M69 136q5-4 11-3 5 3 19 2 6 0 13 3-19 4-38 1Z" fill="#fff"/>
      </g>
    </svg>`;
  }

  root.KojaSantaFlower = Object.freeze({ flower, plant });
})(window);
