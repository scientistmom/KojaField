(function (root) {
  "use strict";

  const words = (en, hu) => ({ en, hu });
  const values = [
    { value: 1000, color: "#766095", edge: "#584676", pale: "#f1edf5" },
    { value: 100, color: "#4c7f76", edge: "#376658", pale: "#e9f2eb" },
    { value: 10, color: "#537d9d", edge: "#395e7d", pale: "#eaf1f5" },
    { value: 1, color: "#b75861", edge: "#953f4e", pale: "#faeeee" }
  ];
  const examples = { 2: 34, 3: 324, 4: 2132 };
  const maxWidth = 318;
  const slotWidth = 42;
  const spacing = 6;

  function groupsFor(number) {
    return values.map(paint => ({
      ...paint,
      count: Math.floor(number / paint.value) % 10
    })).filter(group => group.count > 0);
  }

  function gift(x, value, color, edge) {
    return `<g data-present-value="${value}" transform="translate(${x} 0)">
      <rect x="4" y="14" width="34" height="23" rx="4" fill="${color}" stroke="${edge}"/>
      <path d="M21 13C8 13 8 3 15 6Q20 7 21 13c2-5 5-9 9-7s2 7-9 7Z" fill="#f5dba0" stroke="#b48948" stroke-width="1.25"/>
      <rect x="2" y="12" width="38" height="7" rx="2" fill="${color}" stroke="${edge}"/>
      <path d="M19 12h4v25h-4z" fill="#edcf8f"/>
      <rect x="6" y="20" width="30" height="14" rx="3" fill="#fff9e9"/>
      <text x="21" y="30.4" font-weight="700" font-size="${value === 1000 ? 10.5 : 12}" fill="#253d36">${value}</text>
    </g>`;
  }

  function drawGroup(group, x, y, height, stage) {
    const { value, count, color, edge, pale, width } = group;
    let boxes = "";
    for (let i = 0; i < count; i++) {
      boxes += gift(4 + i * slotWidth, value, color, edge);
      if (stage === "count") {
        boxes += `<text x="${25 + i * slotWidth}" y="50" font-size="11" fill="#506b5b">${i + 1}</text>`;
      }
    }
    const subtotal = stage === "subtotal"
      ? `<text x="${width / 2}" y="51" font-size="14" font-weight="700" fill="#2e5e4a">${count * value}</text>`
      : "";
    return `<g data-place-group="${value}" transform="translate(${x} ${y})">
      <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="8" fill="${pale}" stroke="${stage ? edge : "#d5e1d7"}"/>
      ${boxes}${subtotal}
    </g>`;
  }

  function picture(groups, stage = "") {
    const rows = [];
    let row;
    for (const group of groups) {
      const width = group.count * slotWidth + 8;
      if (!row || row.width + spacing + width > maxWidth) {
        row = { width: 0, groups: [] };
        rows.push(row);
      }
      if (row.groups.length) row.width += spacing;
      row.groups.push({ ...group, width });
      row.width += width;
    }
    const width = Math.max(...rows.map(item => item.width));
    const cardHeight = stage ? 58 : 43;
    const height = rows.length * cardHeight + (rows.length - 1) * spacing;
    const content = rows.map((item, index) => {
      let x = (width - item.width) / 2;
      const y = index * (cardHeight + spacing);
      return item.groups.map(group => {
        const element = drawGroup(group, x, y, cardHeight, stage);
        x += group.width + spacing;
        return element;
      }).join("");
    }).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"
      style="display:block;max-width:100%;height:auto;margin-inline:auto" font-family="inherit" text-anchor="middle">${content}</svg>`;
  }

  function make(number) {
    const groups = groupsFor(number);
    return {
      prompt: words("", ""),
      visual: picture(groups),
      visualLabel: words(
        groups.map(({ count, value }) => `${count} ${count === 1 ? "gift" : "gifts"} worth ${value} each`).join(", "),
        groups.map(({ count, value }) => `${count} darab ${value} értékű ajándék`).join(", "),
      ),
      answer: number,
      hints: [
        {
          text: words("Count the gifts of each value. Start with the biggest value.", "Számold meg az egyforma értékű ajándékokat! Kezdd a legnagyobb értékűekkel!"),
          visual: picture(groups, "count")
        },
        {
          text: words("The value of each group is below it. Add those values.", "A csoportok alatt látod, mennyit érnek. Add össze ezeket az értékeket!"),
          visual: picture(groups, "subtotal")
        }
      ]
    };
  }

  function exerciseBank(grade, example) {
    const variants = [];
    for (let number = 10 ** (grade - 1); number < 10 ** grade; number++) {
      const groups = groupsFor(number);
      if (number !== example && groups.length > 1 && groups.every(group => group.count <= 7) &&
          groups.reduce((sum, group) => sum + group.count, 0) <= 12) {
        variants.push([number]);
      }
    }
    return variants;
  }

  const lessons = Object.fromEntries([2, 3, 4].map(grade => {
    const example = examples[grade];
    const equation = groupsFor(example).map(group => group.value * group.count).join(" + ") + " = " + example;
    return [grade, {
      title: words("Gifts with different values", "Különböző értékű ajándékok"),
      instruction: words("What are the gifts worth altogether?", "Mennyit érnek együtt az ajándékok?"),
      make,
      variants: exerciseBank(grade, example),
      worked: [example],
      explanation: words("Add the values of the groups. " + equation, "Add össze a csoportok értékét! " + equation)
    }];
  }));

  root.KojaSantaPlaceValue = Object.freeze({ lesson: (grade) => lessons[grade] ?? null });
})(window);
