(function (root) {
  "use strict";

  const model = root.KojaCodingTrail;
  const { local } = model;
  const svgNS = "http://www.w3.org/2000/svg";
  const directions = { N: -90, E: 0, S: 90, W: 180 };
  const blockNames = {
    F: ["Forward", "Előre"], L: ["Turn left", "Fordulj balra"], R: ["Turn right", "Fordulj jobbra"],
    "?": ["Missing block", "Hiányzó lapka"],
  };
  const sameCell = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
  const groupKind = (block) => block.repeat ? "repeat" : block.if ? "if" : "while";

  function element(tag, classes, text) {
    const node = document.createElement(tag);
    if (classes) node.className = classes;
    if (text) node.textContent = text;
    return node;
  }

  function svgNode(tag, attrs, parent) {
    const node = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (parent) parent.append(node);
    return node;
  }

  function drawKoja(parent, transform = "", highlighted = false) {
    const bug = svgNode("g", { transform, class: "coding-robot" }, parent);
    if (highlighted) svgNode("circle", {
      r: 12, fill: "#eff0da", stroke: "#b28c54", "stroke-width": 1.2,
    }, bug);
    svgNode("path", { d: "M7-2 11-6M7 2l4 4", stroke: "#28554f", "stroke-width": 1.15, fill: "none" }, bug);
    svgNode("ellipse", { rx: 8.5, ry: 8.25, fill: "#2c6058", stroke: "#254842" }, bug);
    svgNode("path", { d: "M-7 0H6M4-7V7", fill: "none", stroke: "#a8d1bd", "stroke-width": 1.15 }, bug);
    for (const [cx, cy] of [[-4,-3.5], [-4,3.5], [0,-4], [0,4], [6.5,-2], [6.5,2]]) {
      svgNode("circle", { cx, cy, r: 1.25, fill: "#f8f3d9" }, bug);
    }
    svgNode("path", { d: "M10-2.7 14 0 10 2.7Z", fill: "#c79648", stroke: "#805e35", "stroke-width": ".5" }, bug);
  }

  function drawBlockSymbol(node, block) {
    if (!["F", "L", "R"].includes(block)) return;
    const arrow = svgNode("svg", {
      class: "coding-direction-arrow", viewBox: "2 2 20 20", "aria-hidden": "true", focusable: "false",
    }, node);
    svgNode("path", {
      d: block === "F" ? "M12 19V4M8 8l4-4 4 4" : "M5 19v-7a4 4 0 0 1 4-4h10M15 4l4 4-4 4",
      fill: "none", stroke: "currentColor", "stroke-width": "2",
      "stroke-linecap": "round", "stroke-linejoin": "round",
      ...(block === "L" ? { transform: "translate(24 0) scale(-1 1)" } : {}),
    }, arrow);
  }

  function showBlockText(node, text) {
    const symbols = { "↑": "F", "↶": "L", "↷": "R" };
    node.replaceChildren(...(text || "").split(/([↑↶↷])/).map((part) => {
      const direction = symbols[part];
      if (!direction) return part;
      const icon = element("span", "coding-inline-arrow");
      icon.setAttribute("role", "img");
      icon.setAttribute("aria-label", textForBlock(direction));
      drawBlockSymbol(icon, direction);
      return icon;
    }));
  }

  function textForBlock(block) {
    if (typeof block === "string") return local(blockNames[block]);
    const text = block.repeat ? local(["Repeat", "Ismételd"]) + " ×" + block.repeat
      : block.if ? local(["If there's a rock ahead", "Ha kő van előtted"])
      : local(["While the next square is empty", "Amíg üres a következő mező"]);
    return text + " · " + block.steps.map(textForBlock).join(", ");
  }

  function blockTile(block, { filled, previous, countBody, active } = {}) {
    if (block === "?" && filled != null) {
      const shown = blockTile(filled, { active });
      shown.classList.add("coding-filled");
      return shown;
    }
    if (block === "?" && countBody) {
      return groupTile({ repeat: "?", steps: countBody }, { active });
    }
    if (typeof block === "string") {
      const node = element("span", "coding-block" + (block === "?" ? " coding-gap" : ""));
      drawBlockSymbol(node, block);
      if (active?.length === 0) node.classList.add("coding-highlight");
      node.setAttribute("role", "img");
      node.setAttribute("aria-label", textForBlock(block));
      if (block === "?" && previous) {
        const slot = element("span", "coding-repair-slot");
        const old = element("span", "coding-previous");
        drawBlockSymbol(old, previous);
        old.setAttribute("aria-label", local(["Replace the old block", "Cseréld ki a régi lapkát"]) + " · " + textForBlock(previous));
        slot.append(node, old);
        return slot;
      }
      return node;
    }
    return groupTile(block, { filled, previous, countBody, active });
  }

  function groupTile(block, { filled, previous, countBody, active }) {
    const group = element("span", "coding-block-group");
    group.dataset.kind = groupKind(block);
    const name = block.repeat ? "×" + block.repeat
      : block.if ? local(["If rock ahead", "Ha kő van előtte"]) : local(["While empty ahead", "Amíg üres előtte"]);
    const header = element("span", "coding-group-name", name);
    if (block.repeat === "?") header.classList.add("coding-count-gap");
    if (active?.length === 0) group.classList.add("coding-highlight");
    if (active?.length) group.classList.add("coding-active-group");
    const inner = element("span", "coding-group-body");
    inner.append(...block.steps.map((item, index) => blockTile(item, {
      filled, previous, countBody,
      active: active?.[0] === index ? active.slice(1) : null,
    })));
    group.append(header, inner);
    return group;
  }

  function boardArt(board, { points, guide, focusStart, live, selected, target, onPick, locked } = {}) {
    const { width, height, start, rocks = [], goal } = board;
    const side = 32;
    const node = element("div", "coding-map");
    node.style.setProperty("--coding-board-scale", Math.min(1, width / height));
    const svg = svgNode("svg", { viewBox: "0 0 " + width * side + " " + height * side, "aria-hidden": "true" }, node);
    const center = (value) => value * side + side / 2;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const picked = y * width + x === selected;
        const attrs = { x: x * side + 0.6, y: y * side + 0.6, width: side - 1.2, height: side - 1.2, rx: 5 };
        const watched = live?.next?.[0] === x && live.next[1] === y;
        svgNode("rect", {
          ...attrs, class: ["coding-square", picked ? "picked" : "", watched ? "watched" : ""].join(" "),
        }, svg);
      }
    }

    if (points?.length > 1) {
      svgNode("polyline", {
        points: points.map(([x, y]) => center(x) + "," + center(y)).join(" "),
        class: live ? "coding-route highlighted" : "coding-route",
      }, svg);
      for (const [x, y] of points.slice(1, -1)) {
        svgNode("circle", { cx: center(x), cy: center(y), r: 3, class: "coding-knot" }, svg);
      }
    }

    for (const [x, y] of rocks) {
      const stone = svgNode("g", { transform: "translate(" + center(x) + " " + center(y) + ")" }, svg);
      svgNode("path", { d: "M-9 5-7-4-1-8 7-5 10 5 5 8-7 8Z", fill: "#a7a998", stroke: "#777d70" }, stone);
      svgNode("path", { d: "m-7-4 5 2 3-6M-2-2 2 7", fill: "none", stroke: "#d2d3bb" }, stone);
    }

    const end = goal || target;
    if (end) {
      const arrived = sameCell(live?.cell, end);
      const place = arrived ? "translate(" + (center(end[0]) + 9) + " " + (center(end[1]) - 9) + ") scale(.55)"
        : "translate(" + center(end[0]) + " " + center(end[1]) + ")";
      svgNode("path", {
        transform: place,
        d: "M0-10 3-3 10-2 5 3 6 10 0 7-6 10-5 3-10-2-3-3Z",
        fill: "#efc360", stroke: "#ae7939", "stroke-width": "1.1",
      }, svg);
    }

    const atStart = sameCell(guide?.cell, start);
    const pose = live || (atStart ? guide : null);
    const robot = pose ? [...pose.cell, pose.direction] : start;
    if (guide && !atStart) {
      const marker = svgNode("g", { transform: placement(...guide.cell, guide.direction), class: "coding-guide-marker" }, svg);
      svgNode("circle", { r: 10.5, fill: "#fcf4d7", stroke: "#aa8142", "stroke-width": 1.3, "stroke-dasharray": "2 1.5" }, marker);
      svgNode("path", { d: "M-4 0H4M0-4 4 0 0 4", fill: "none", stroke: "#8d6935", "stroke-width": 1.6 }, marker);
    }

    drawKoja(svg, placement(...robot), focusStart || live || atStart);

    function placement(x, y, facing) {
      return "translate(" + center(x) + " " + center(y) + ") rotate(" + directions[facing] + ")";
    }

    const orientation = {
      N: ["up", "felfelé"], E: ["right", "jobbra"], S: ["down", "lefelé"], W: ["left", "balra"],
    };
    const position = (x, y) => local(["Row " + (y + 1) + ", column " + (x + 1),
      (y + 1) + ". sor, " + (x + 1) + ". oszlop"]);
    const summary = local(pose ? ["Koja is at ", "Koja helye: "] : ["Koja starts at ", "Koja innen indul: "]) +
      position(robot[0], robot[1]) + ". " + local(["Facing ", "Erre néz: "]) + local(orientation[robot[2]]) +
      (goal ? ". " + local(["Star at ", "A csillag helye: "]) + position(goal[0], goal[1]) : "");
    node.setAttribute("aria-label", summary);
    node.setAttribute("role", onPick ? "group" : "img");

    if (onPick) {
      const squares = element("div", "coding-map-options");
      squares.style.setProperty("--columns", width);
      for (let i = 0; i < width * height; i++) {
        const button = element("button", "coding-map-square");
        button.type = "button";
        button.disabled = locked;
        button.setAttribute("aria-label", position(i % width, Math.floor(i / width)));
        button.setAttribute("aria-pressed", String(selected === i));
        button.addEventListener("click", () => onPick(i));
        squares.append(button);
      }
      node.append(squares);
    }
    return node;
  }

  function renderTask(task, { selected, stage = 0, example = false, preview = false, locked = false, onPick, walkthrough } = {}) {
    const isDestination = model.destination(task);
    const mapIsAnswer = isDestination && Boolean(onPick);
    const correctChoice = task.choices?.[task.answer];
    const filled = isDestination ? null : example ? correctChoice : task.choices[selected];
    const countBody = task.choices?.length && task.choices.every((choice) => choice?.repeat &&
      JSON.stringify(choice.steps) === JSON.stringify(task.choices[0].steps)) ? task.choices[0].steps : null;
    const presentation = element("div", "coding-task-scene");
    if (mapIsAnswer) presentation.classList.add("coding-destination");
    if (task.boards.length > 1 && !walkthrough) {
      presentation.classList.add("coding-two-boards");
      if (task.boards.some((board) => board.width >= 6)) presentation.classList.add("coding-wide-pair");
    }
    if (task.boards.some((board) => board.width > 4 || board.height > 4)) presentation.classList.add("coding-wide-map");
    const maps = element("div", "coding-maps");
    let active = walkthrough?.frame.path;
    for (const [index, board] of task.boards.entries()) {
      if (walkthrough && index !== walkthrough.board) continue;
      const route = walkthrough?.trace || model.trace(board, task.program, correctChoice, stage > 0);
      let points = route.points;
      let live = walkthrough?.frame;
      const guide = !isDestination && stage > 1 ? route.gaps?.[0] : null;
      if (isDestination && !example) {
        const first = stage > 1 && route.frames?.find((frame) =>
          frame.type === "turn" || !task.hintThroughTurn && frame.type === "forward");
        if (first && !sameCell(first.cell, task.target)) {
          live = first;
          active ??= first.path;
        }
        points = null;
      }
      if (live) points = route.points.slice(0, live.pointCount);
      if (stage) {
        active ??= stage === 2 && Number.isInteger(task.focusBlock) ? [task.focusBlock] :
          route.gaps?.[0]?.path || [0];
      }
      const map = boardArt(board, {
        points, guide, live, focusStart: stage === 1,
        ...(isDestination ? {
          selected: example ? (walkthrough ? undefined : model.answer(task)) : selected,
          target: example && (!walkthrough || sameCell(live?.cell, task.target)) ? task.target : null,
          onPick: preview ? null : onPick, locked,
        } : {}),
      });
      if (task.boards.length > 1 && !preview) {
        const panel = element("div", "coding-map-panel");
        panel.append(element("span", "coding-map-name", index ? "B" : "A"), map);
        maps.append(panel);
      } else {
        maps.append(map);
      }
    }

    const work = element("div", "coding-task-program");
    const strip = element("div", "coding-program");
    strip.setAttribute("aria-label", local(["Program", "Útvonal lapkái"]));
    strip.setAttribute("role", "group");
    strip.append(...task.program.map((block, index) =>
      blockTile(block, { filled, countBody, previous: example ? null : task.previous,
        active: active?.[0] === index ? active.slice(1) : null })));
    work.append(strip);
    if (mapIsAnswer) presentation.append(work, maps);
    else presentation.append(maps, work);

    if (!isDestination && !example && !preview) {
      const choices = element("div", "coding-choices");
      choices.setAttribute("role", "group");
      choices.setAttribute("aria-label", local(["Answer choices", "Válaszlehetőségek"]));
      for (const [i, block] of task.choices.entries()) {
        const button = element("button", "button quiet coding-choice");
        button.type = "button";
        button.dataset.choice = i;
        if (typeof block !== "string") button.dataset.kind = groupKind(block);
        button.setAttribute("aria-label", textForBlock(block));
        button.setAttribute("aria-pressed", String(selected === i));
        button.disabled = locked;
        button.append(countBody ? element("span", "coding-repeat-choice", "×" + block.repeat) : blockTile(block));
        button.addEventListener("click", () => onPick(i));
        choices.append(button);
      }
      presentation.append(choices);
    }
    return presentation;
  }

  function preview(grade, number) {
    const lesson = model.getLesson(grade, number || 5) || model.lessons(grade).find(Boolean);
    const task = lesson?.example || lesson?.tasks[0];
    const wrapper = element("span", "coding-preview");
    wrapper.setAttribute("aria-hidden", "true");
    if (task) wrapper.append(renderTask(task, { preview: true, example: Boolean(lesson.example) }));
    return wrapper;
  }

  root.KojaCodingTrailVisuals = Object.freeze({ element, renderTask, preview, showBlockText });
})(window);
