(function (root) {
  "use strict";

  const words = (en, hu) => ({ en, hu });
  const blank = words("", "");
  const colors = {
    ink: "#344f3f",
    frame: "#78936b",
    chain: "#849074",
    rim: "#929970",
    dish: "#f1e8ce",
    front: "#e2d6b3",
    paper: "#fbf8eb",
    gold: "#e1bd6e",
  };
  const width = 338;
  const rimY = 119;

  function svg(height, art) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"
      viewBox="0 0 ${width} ${height}" aria-hidden="true" data-model="santa-balance"
      style="display:block;max-width:100%;height:auto;margin-inline:auto"
      font-family="inherit" text-anchor="middle" fill="${colors.ink}">${art}</svg>`;
  }

  function label(x, y, value, size = 19, fill = colors.ink, textWidth) {
    const spacing = textWidth ? ` textLength="${textWidth}" lengthAdjust="spacingAndGlyphs"` : "";
    return `<text x="${x}" y="${y}" dominant-baseline="central" font-size="${size}" font-weight="700" fill="${fill}"${spacing}>${value}</text>`;
  }

  function fullSack(cx) {
    return `<g transform="translate(${cx} ${rimY})" data-santa-sack="full">
      <path d="M-11-49q-6-8-7-15 16-5 34 0 0 8-6 16 18 11 22 30C36-5 24 0 0 0S-34-5-32-17q3-21 21-32Z" fill="#ad5861" stroke="#873e49" stroke-width="2"/>
      <path d="M13-40q14 16 14 25C29-7 18-4 6-5q15-12 7-35Z" fill="#9b4854"/>
      <path d="M-14-50q13 4 27 0m-4 1 7 6m-7-6-5 8" fill="none" stroke="#edcd86" stroke-width="2.7" stroke-linecap="round"/>
      <path d="M-22-21q4-10 9-15" fill="none" stroke="#cf7f7c" stroke-width="2.1" stroke-linecap="round"/>
    </g>`;
  }

  const fixedWeights = {
    1000: { width: 62, height: 40, fill: "#477663", edge: "#2f574a", fontSize: 15 },
    500: { width: 54, height: 34, fill: "#587e9a", edge: "#375a76", fontSize: 15 },
    250: { width: 45, height: 27, fill: "#c09250", edge: "#8d6638", fontSize: 14, labelWidth: 38 },
  };
  const compactKilo = { ...fixedWeights[1000], width: 23, height: 36, fontSize: 14 };
  const heavierColors = [
    ["#8876a4", "#5f4d79"],
    ["#ad7663", "#7f5040"],
    ["#608799", "#395e71"],
    ["#967947", "#6c542f"],
    ["#9d657d", "#6d4055"],
    ["#756e97", "#534c70"],
    ["#65836d", "#3e5f47"],
  ];
  const gramsPerUnit = { kg: 1000, dkg: 10, g: 1 };
  const massInGrams = ([amount, unit]) => amount * gramsPerUnit[unit];

  function appearanceOf(grams) {
    if (fixedWeights[grams]) return fixedWeights[grams];
    if (grams >= 2000) {
      const kilos = grams / 1000;
      const [fill, edge] = heavierColors[kilos - 2];
      return { width: 62 + (kilos - 1) / 2, height: 40 + (kilos - 1) * 5, fill, edge, fontSize: 15 };
    }
    if (grams < 80) {
      return {
        width: 40 + Math.floor(grams / 25),
        height: 22 + Math.floor(grams / 25),
        fill: "#8a7497",
        edge: "#655172",
        fontSize: 13,
      };
    }
    const size = grams >= 300 ? 3 : 0;
    return {
      ...fixedWeights[250],
      width: 45 + size,
      height: grams < 150 ? 26 : 27 + size,
      labelWidth: 38 + size,
    };
  }

  function weight(cx, amount, unit, appearance, { compact = false, bottom = rimY } = {}) {
    const { width: w, height, fill, edge, fontSize, labelWidth } = appearance;
    const x = cx - w / 2;
    const top = bottom - height;
    const text = compact ? amount : amount + " " + unit;
    const labelY = bottom - Math.floor(height / 2) + 1;
    const tagHeight = compact ? 17 : Math.min(22, height - 5);
    const tagTop = labelY - tagHeight / 2;
    return `<g data-santa-weight="${amount}" data-santa-weight-unit="${unit}">
      <path d="M${cx - 6} ${top - 1}v-6h12v6" fill="none" stroke="${edge}" stroke-width="1.7" stroke-linejoin="round"/>
      <rect x="${x}" y="${top}" width="${w}" height="${height}" rx="5" fill="${fill}" stroke="${edge}" stroke-width="1.5"/>
      <rect x="${x + 2}" y="${tagTop}" width="${w - 4}" height="${tagHeight}" rx="3" fill="${colors.paper}"/>
      ${label(cx, labelY, text, fontSize, colors.ink, labelWidth)}
    </g>`;
  }

  function drawWeights(weights, cx, countKilograms) {
    if (countKilograms) {
      const pitch = compactKilo.width + 4;
      return weights.map(([amount, unit], index) => weight(
        cx + (index - (weights.length - 1) / 2) * pitch, amount, unit, compactKilo, { compact: true },
      )).join("");
    }

    const styles = weights.map(item => appearanceOf(massInGrams(item)));
    const [left, right] = styles;
    const gap = 6;
    const columns = right ? [cx - (right.width + gap) / 2, cx + (left.width + gap) / 2] : [cx];
    return weights.map(([amount, unit], index) => {
      const column = index % 2;
      const bottom = index < 2 ? rimY : rimY - styles[column].height;
      return weight(columns[column], amount, unit, styles[index], { bottom });
    }).join("");
  }

  function balance(weights, { sackLeft = true, stage = 0, formula = "", countKilograms = false } = {}) {
    const left = 80;
    const right = 258;
    const middle = width / 2;
    const halfPan = 69;
    const renderPan = (cx, isSack) => {
      const panLeft = cx - halfPan;
      const panRight = cx + halfPan;
      const contents = isSack ? fullSack(cx) : drawWeights(weights, cx, countKilograms);
      return `<g data-santa-pan="${isSack ? "sack" : "weights"}">
        <path d="M${cx} 34L${panLeft} ${rimY}M${cx} 34L${panRight} ${rimY}" fill="none" stroke="${colors.chain}" stroke-width="1.5"/>
        <circle cx="${cx}" cy="31" r="4" fill="${colors.paper}" stroke="${colors.frame}" stroke-width="1.7"/>
        <ellipse cx="${cx}" cy="${rimY}" rx="${halfPan}" ry="7" fill="${colors.dish}" stroke="${colors.rim}" stroke-width="1.6"/>
        ${contents}
        <path d="M${panLeft} ${rimY}Q${panLeft + 8} 134 ${cx} 134Q${panRight - 8} 134 ${panRight} ${rimY}Q${cx} 130 ${panLeft} ${rimY}Z" fill="${colors.front}" stroke="#8a946b" stroke-width="1.6"/>
      </g>`;
    };
    let art = `<path d="M${middle} 19v124m-36 4h72M${left} 31H${right}" stroke="${colors.frame}" stroke-width="5" stroke-linecap="round" fill="none"/>
      <circle cx="${middle}" cy="31" r="5" fill="${colors.frame}"/>
      ${renderPan(left, sackLeft)}${renderPan(right, !sackLeft)}`;
    if (stage === 1) {
      art += `<circle cx="${middle}" cy="98" r="15" fill="#f0f4e5"/>${label(middle, 97, "=", 23)}`;
    }
    let height = 157;
    if (countKilograms) {
      const legendScale = 0.45;
      const legendTop = 166 - (rimY - 17) * legendScale;
      art += `<g transform="translate(${middle - 28} ${legendTop}) scale(${legendScale})">${weight(0, 1, "kg", compactKilo, { compact: true })}</g>` +
        label(middle + 14, 166, "= 1 kg", 15);
      height = 181;
    }
    if (formula) {
      art += label(middle, height + 12, formula, formula.length > 25 ? 17 : 19);
      height += 29;
    }
    return svg(height, art);
  }

  function options(answer, offset) {
    const low = Math.max(0, answer - (answer + offset) % 3);
    return [low, low + 1, low + 2].map(value => ({ value, label: words(String(value), String(value)) }));
  }

  function describe(weights) {
    const labels = weights.map(([amount, unit]) => amount + " " + unit).join(" + ");
    return words("The sack balances " + labels + ".", "A zsák egyensúlyban van ezekkel a súlyokkal: " + labels + ".");
  }

  function gradeOne(count, sackLeft) {
    const weights = Array.from({ length: count }, () => [1, "kg"]);
    return {
      prompt: blank,
      visual: balance(weights, { sackLeft, countKilograms: true }),
      visualLabel: describe(weights),
      answer: count,
      choices: options(count, sackLeft ? 1 : 0),
      hints: [
        { text: words("The beam is level. Both sides weigh the same.", "A mérleg egyensúlyban van. A két oldal ugyanannyit nyom."),
          visual: balance(weights, { sackLeft, countKilograms: true, stage: 1 }) },
        { text: words("Count the weights. Each one weighs 1 kg.", "Számold meg a súlyokat! Mindegyik 1 kg."),
          visual: balance(weights, { sackLeft, countKilograms: true, formula: Array(count).fill(1).join(" + ") + " = ?" }) },
      ],
    };
  }

  function gradeTwo(first, second) {
    const weights = [[first, "kg"], [second, "kg"]];
    return {
      prompt: blank,
      visual: balance(weights),
      visualLabel: describe(weights),
      answer: first + second,
      unit: words("kg", "kg"),
      hints: [
        { text: words("Read both weights. Together they balance the sack.", "Olvasd le mindkét súlyt! Együtt annyit nyomnak, mint a zsák."),
          visual: balance(weights, { stage: 1 }) },
        { text: words("Add the two weights in kilograms.", "Add össze a két súlyt kilogrammban!"),
          visual: balance(weights, { formula: first + " + " + second + " = ? kg" }) },
      ],
    };
  }

  function gradeThree(deka, grams) {
    const weights = [[deka, "dkg"], [grams, "g"]];
    return {
      prompt: blank,
      visual: balance(weights),
      visualLabel: describe(weights),
      answer: deka * 10 + grams,
      unit: words("g", "g"),
      hints: [
        { text: words("Change dekagrams to grams. Each dekagram is 10 grams.", "Váltsd át a dekagrammot grammra! 1 dkg = 10 g."),
          visual: balance(weights, { stage: 1, formula: "1 dkg = 10 g" }) },
        { text: words("Now add the weights in grams.", "Most add össze a súlyokat grammban!"),
          visual: balance(weights, { formula: deka * 10 + " + " + grams + " = ? g" }) },
      ],
    };
  }

  function gradeFour(total) {
    const kilos = Math.floor(total / 1000);
    const remainder = total % 1000;
    const weights = Array.from({ length: kilos }, () => [1, "kg"]);
    if (remainder >= 500) weights.push([500, "g"]);
    if (remainder % 500) weights.push([250, "g"]);
    const hasKilos = kilos > 0;
    return {
      prompt: blank,
      visual: balance(weights),
      visualLabel: describe(weights),
      answer: total,
      unit: words("g", "g"),
      sackReading: true,
      hints: [
        { text: hasKilos
          ? words("The two sides balance. Change each 1 kg weight to grams.",
            "A mérleg egyensúlyban van. Váltsd át az 1 kg-os súlyokat grammra!")
          : words("The two sides balance. Read the weight of each piece in the other pan.",
            "A mérleg egyensúlyban van. Olvasd le az összes súlyt a másik serpenyőben!"),
          visual: balance(weights, { stage: 1, formula: hasKilos ? "1 kg = 1000 g" : "" }) },
        { text: words("Add all the weights in grams.", "Add össze az összes súlyt grammban!"),
          visual: balance(weights, { formula: weights.map(massInGrams).join(" + ") + " = ? g" }) },
      ],
    };
  }

  const legacyGradeFour = {
    instruction: words("The small picture shows the empty sack. How many grams do the gifts inside weigh?",
      "A kis képen az üres zsák súlyát látod. Hány grammot nyomnak az ajándékok?"),
    variants: [1, 2, 3].flatMap(kilos => [200, 300, 450, 500, 700].flatMap(grams =>
      [100, 150, 250].map(empty => [kilos, grams, empty])))
      .filter(([kilos, grams, empty]) => kilos !== 2 || grams !== 450 || empty !== 150),
    make: (kilos, grams, empty) => ({ answer: kilos * 1000 + grams - empty, prompt: blank }),
    worked: [2, 450, 150],
  };

  const legacyBuildGradeFour = {
    instruction: words("Put ½ kg and 100 g weights on the empty pan to match the sack's weight.",
      "A másik serpenyőbe tegyél félkilós és 100 g-os súlyokat! Rakd ki a zsák súlyát!"),
    variants: [600, 700, 800, 900, 1000, 1100, 1200, 1400, 1500, 1600, 1700, 1800, 1900, 2000,
      2100, 2200, 2300, 2400, 2500, 2600, 2700, 2800, 2900, 3000, 3100, 3200, 3300, 3400].map(target => [target]),
    make: target => ({ answer: target, buildWeight: { maximums: [6, 6] }, prompt: blank }),
    worked: [1300],
  };

  const lessons = {
    1: {
      title: words("Weigh Santa’s sack", "Mérd meg a Mikulás zsákját!"),
      instruction: words("How many kilograms does the sack weigh?", "Hány kilós a zsák?"),
      variants: [1, 2, 3, 4, 5].flatMap(count => [true, false].map(sackLeft => [count, sackLeft]))
        .filter(([count, sackLeft]) => count !== 3 || !sackLeft),
      make: gradeOne,
      worked: [3, true],
      explanation: words("The beam is level. Three 1 kg weights balance the sack, so it weighs 3 kg.",
        "A mérleg egyensúlyban van. Három 1 kg-os súly tartja egyensúlyban a zsákot, ezért a zsák 3 kg-os."),
    },
    2: {
      title: words("Put the weights together", "A zsák súlya kilogrammban"),
      instruction: words("How many kilograms does the sack weigh?", "Hány kilogrammot nyom a zsák?"),
      variants: [1, 2, 3, 4, 5, 6].flatMap(first => [2, 4, 5, 7, 8].map(second => [first, second]))
        .filter(([first, second]) => first <= second && (first !== 2 || second !== 5)),
      make: gradeTwo,
      worked: [2, 5],
      explanation: words("The two weights balance the sack. 2 kg + 5 kg = 7 kg.",
        "A két súly együtt annyit nyom, mint a zsák. 2 kg + 5 kg = 7 kg."),
    },
    3: {
      title: words("Weigh the sack in grams", "A zsák súlya grammban"),
      instruction: words("How many grams does the sack weigh?", "Hány grammot nyom a zsák?"),
      variants: [8, 12, 15, 18, 20, 25, 30].flatMap(deka => [25, 40, 55, 75].map(grams => [deka, grams]))
        .filter(([deka, grams]) => deka !== 12 || grams !== 40),
      make: gradeThree,
      worked: [12, 40],
      explanation: words("One dekagram is 10 grams. 12 dekagrams are 120 g. Add 40 g to get 160 g.",
        "1 dkg = 10 g, tehát 12 dkg = 120 g. 120 g + 40 g = 160 g."),
    },
    4: {
      title: words("Weigh Santa’s sack", "A Mikulás zsákjának súlya"),
      instruction: words("How many grams does the sack weigh?", "Hány grammot nyom a zsák?"),
      variants: [500, 750, 1000, 1250, 1500, 2000, 2250, 2500, 2750, 3000, 3250, 3500].map(total => [total]),
      make: gradeFour,
      worked: [1750],
      explanation: words("1 kg is 1000 g. The sack weighs 1000 g + 500 g + 250 g = 1750 g.",
        "1 kg = 1000 g. A zsák súlya 1000 g + 500 g + 250 g = 1750 g."),
    },
  };

  root.KojaSantaWeighing = Object.freeze({
    lesson: grade => lessons[Number(grade)] ?? null,
    legacyGradeFour: (version = 0) => version === 1 ? legacyBuildGradeFour : legacyGradeFour,
  });
})(window);
