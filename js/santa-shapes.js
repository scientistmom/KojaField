(function (root) {
  "use strict";

  const words = (en, hu) => ({ en, hu });
  const empty = words("", "");
  const ink = "#527451";
  const gold = "#a77837";
  const ribbon = "#f4dc9f";
  const ribbonTop = "#f8e6b2";
  const ribbonShade = "#e7c784";
  const ribbonEdge = "#b88846";
  const halfBand = .08;
  const wrapping = [
    ["#d39591", "#b56f73", "#e8b5a7", "#885759"],
    ["#abc7ce", "#80a5ac", "#cae0de", "#61858b"],
    ["#c9b5cc", "#a999b2", "#ddcede", "#867291"],
  ];
  const plain = ["#c4d7b6", "#a8c19e", "#e0ead5", ink];
  const flats = {
    circle: {
      label: words("Circle", "Kör"), boundary: "M96 55a36 36 0 1 1-72 0 36 36 0 1 1 72 0Z",
      strip: "M60 21V89M26 55h68", corners: [],
      clue: words("Look for a curved edge all the way round, with no corners.", "A széle körben ívelt, és nincs csúcsa."),
    },
    triangle: {
      label: words("Triangle", "Háromszög"), boundary: "M60 16 106 88H14Z",
      strip: "M60 24v63M29 66h62", corners: [[60,16],[106,88],[14,88]],
      clue: words("Look for three straight sides and three corners.", "Három egyenes oldala és három csúcsa van."),
    },
    square: {
      label: words("Square", "Négyzet"), boundary: "M26 21H94V89H26Z",
      strip: "M60 23v64M28 55h64", corners: [[26,21],[94,21],[94,89],[26,89]],
      clue: words("Look for four sides that are all the same length.", "Mind a négy oldala egyforma hosszú."),
    },
    rectangle: {
      label: words("Rectangle", "Téglalap"), boundary: "M12 30H108V80H12Z",
      strip: "M60 32v46M14 55h92", corners: [[12,30],[108,30],[108,80],[12,80]],
      clue: words("Look for two long sides and two short sides.", "Keresd a két hosszú és a két rövid oldalt!"),
    },
  };
  const flatKeys = Object.keys(flats);
  const W = 120, H = 108;

  function svg(width, height, drawing, model) {
    const optionWidth = model.endsWith("-option") ? "width:min(100%,58px);" : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-model="${model}" viewBox="0 0 ${width} ${height}"
      width="${width}" height="${height}" style="display:block;${optionWidth}max-width:100%;height:auto;margin-inline:auto">${drawing}</svg>`;
  }

  function point(x, y, size = 3.3) {
    return `<circle cx="${x}" cy="${y}" r="${size}" fill="#edcf88" stroke="${gold}" stroke-width="1.1"/>`;
  }

  function line(a, b, color, width = 2, dashed = false, mark = "") {
    return `<path d="M${a.join(" ")}L${b.join(" ")}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dashed ? ' stroke-dasharray="4 3"' : ""}${mark}/>`;
  }

  function polygon(points, fill, outline = "none", width = 1.8) {
    return `<polygon points="${points.map(pair => pair.join(",")).join(" ")}" fill="${fill}" stroke="${outline}" stroke-width="${width}" stroke-linejoin="round"/>`;
  }

  function bow(transform) {
    return `<g transform="${transform}" data-santa-gift-bow="true" stroke="${ribbonEdge}" stroke-width="1.1" stroke-linejoin="round">
      <path d="M-2 1Q-6 5-13 7l4 1-2 4Q-4 8 0 3Q4 8 11 12l-2-4 4-1Q6 5 2 1Z" fill="${ribbonShade}"/>
      <path d="M0 1C-5 3-13 1-15-4S-13-12-8-10Q-3-8 0-1C3-8 6-10 9-10c5-1 8 3 6 7S5 3 0 1Z" fill="${ribbonTop}"/>
      <path d="M-3 0q-4-5-9-6m15 6q4-5 9-6" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy=".8" rx="3.3" ry="2.9" fill="${ribbon}"/>
    </g>`;
  }

  function faceBow(x, y, turn = 0, scale = .78) {
    return bow(`translate(${x} ${y}) rotate(${turn}) scale(${scale})`);
  }

  function flatDrawing(kind, variant, gift, stage = 0) {
    const { boundary, corners, strip } = flats[kind];
    const colors = gift ? wrapping[variant] : plain;
    const face = `<path d="${boundary}" fill="${colors[0]}" stroke="${colors[3]}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const wrap = gift ? `<path d="${strip}" fill="none" stroke="${ribbon}" stroke-width="5"/>` +
      faceBow(60, kind === "triangle" ? 66 : 55) : "";
    const trace = stage ? `<path d="${boundary}" fill="none" stroke="${gold}" stroke-width="2.6"${stage === 1 ? ' stroke-dasharray="4 3"' : ""}/>` : "";
    const marks = stage === 2 ? corners.map(([x, y]) => point(x, y)).join("") : "";
    return face + wrap + trace + marks;
  }

  function flatQuestion(kind, variant) {
    const { clue } = flats[kind];
    return {
      prompt: empty,
      visual: svg(W, H, flatDrawing(kind, variant, true), "santa-flat-gift"),
      visualLabel: clue,
      answer: kind,
      choices: matchChoices(kind, flatKeys, variant).map(key => ({
        value: key, label: flats[key].label, visual: svg(W, H, flatDrawing(key, 0, false), "santa-shape-option"),
      })),
      hints: [
        { text: words("Follow the edge of the parcel.", "Kövesd a csomag körvonalát!"), visual: svg(W, H, flatDrawing(kind, variant, true, 1), "santa-flat-gift") },
        { text: clue, visual: svg(W, H, flatDrawing(kind, 0, false, 2), "santa-shape-option") },
      ],
    };
  }

  function matchChoices(kind, keys, variant) {
    const pairs = [["square", "rectangle"], ["cube", "cuboid"]];
    const chosen = [kind];
    const conflicts = (a, b) => a === b || pairs.some(pair => pair.includes(a) && pair.includes(b));
    for (let i = 0; i < keys.length && chosen.length < 3; i++) {
      const other = keys[(variant + i) % keys.length];
      if (chosen.every(key => !conflicts(key, other))) chosen.push(other);
    }
    return chosen.sort((a, b) => keys.indexOf(a) - keys.indexOf(b));
  }

  function prism(base, faceShape, depth = [24, -15]) {
    const n = base.length;
    const vertices = [...base, ...base.map(([x, y]) => [x + depth[0], y + depth[1]])];
    const faces = [base.map((_, i) => i), base.map((_, i) => i + n)];
    const visible = [];
    base.forEach(([x, y], i) => {
      const next = (i + 1) % n;
      const [nextX, nextY] = base[next];
      if ((nextX - x) * depth[1] - (nextY - y) * depth[0] < 0) visible.push(faces.length);
      faces.push([i, next, next + n, i + n]);
    });
    return { vertices, faces, visible: [...visible, 0], flatFaces: [faceShape, faceShape, ...Array(n).fill(faceShape === "square" ? "square" : "rectangle")] };
  }

  function regularCorners(n) {
    return Array.from({ length: n }, (_, i) => {
      const angle = i * 2 * Math.PI / n - Math.PI / 2;
      return [Math.round(49 + 33 * Math.cos(angle)), Math.round(63 + 33 * Math.sin(angle))];
    });
  }

  const polyhedra = {
    cube: prism([[22,37],[77,37],[77,92],[22,92]], "square"),
    cuboid: prism([[11,48],[88,48],[88,91],[11,91]], "rectangle"),
    triangularPrism: prism([[46,25],[81,89],[12,89]], "triangle", [22,-13]),
    pyramid: {
      vertices: [[61,11],[15,76],[61,100],[107,76],[61,53]],
      faces: [[0,1,2],[0,2,3],[0,3,4],[0,4,1],[1,2,3,4]], visible: [0,1],
      flatFaces: ["square","triangle","triangle","triangle","triangle"],
    },
    tetrahedron: {
      vertices: [[59,12],[17,83],[68,99],[104,67]],
      faces: [[0,1,2],[0,2,3],[0,3,1],[1,2,3]], visible: [0,1],
      flatFaces: Array(4).fill("triangle"),
    },
    pentagonalPrism: prism(regularCorners(5), "pentagon", [26,-13]),
    hexagonalPrism: prism(regularCorners(6), "hexagon", [24,-15]),
  };
  const solidNames = {
    cube: words("Cube", "Kocka"),
    cuboid: words("Rectangular prism", "Téglatest"),
    cylinder: words("Cylinder", "Henger"),
    cone: words("Cone", "Kúp"),
    sphere: words("Sphere", "Gömb"),
    triangularPrism: words("Triangular prism", "Háromszög alapú hasáb"),
    pyramid: words("Square pyramid", "Négyzet alapú gúla"),
    tetrahedron: words("Triangular pyramid", "Háromszög alapú gúla"),
    pentagonalPrism: words("Pentagonal prism", "Ötszög alapú hasáb"),
    hexagonalPrism: words("Hexagonal prism", "Hatszög alapú hasáb"),
  };
  const solids = ["cube","cuboid","cylinder","cone","sphere"];
  const solidClues = {
    cube: words("All the faces are squares.", "Minden lapja négyzet."),
    cuboid: words("The parcel is longer than it is tall.", "A csomag hosszabb, mint amilyen magas."),
    cylinder: words("Both ends are flat and round.", "Mindkét vége lapos és kerek."),
    cone: words("It has a round base and a pointed tip.", "Az alja kerek, a teteje hegyes."),
    sphere: words("It is round in every direction.", "Minden irányban kerek."),
  };

  function edgeList(faces) {
    const pairs = new Set(faces.flatMap(face => face.map((vertex, i) =>
      [vertex, face[(i + 1) % face.length]].sort((a, b) => a - b).join("-"))));
    return [...pairs].map(pair => pair.split("-").map(Number));
  }

  function mix(a, b, t) {
    return a.map((n, i) => Math.round((n + (b[i] - n) * t) * 100) / 100);
  }

  function bandPoints([a, b, c, d], start, end) {
    return [mix(a, b, start), mix(a, b, end), mix(d, c, end), mix(d, c, start)];
  }

  function faceBand(face, color) {
    return polygon(bandPoints(face, .5 - halfBand, .5 + halfBand), color);
  }

  const across = ([a, b, c, d]) => [b, c, d, a];

  function lidBow([a, b, c, d]) {
    const center = mix(mix(a, b, .5), mix(d, c, .5), .5);
    const tangent = (start, end, scale) => {
      const dx = end[0] - start[0];
      const dy = end[1] - start[1];
      const length = Math.hypot(dx, dy);
      return [dx * scale / length, dy * scale / length];
    };
    const [ux, uy] = tangent(a, b, .86);
    const [vx, vy] = tangent(d, a, .85);
    return bow(`matrix(${ux} ${uy} ${vx} ${vy} ${center[0]} ${center[1]})`);
  }

  function edgeCrossings(face, axis, target) {
    return face.flatMap((a, i) => {
      const b = face[(i + 1) % face.length];
      const start = a[axis];
      const end = b[axis];
      if (start === end || target < Math.min(start, end) || target > Math.max(start, end)) return [];
      return [mix(a, b, (target - start) / (end - start))[1 - axis]];
    });
  }

  function panelStripe(panel, axis, start, end) {
    const base = panel[0][axis];
    const span = panel[1][axis] - base;
    return bandPoints(panel, (start - base) / span, (end - base) / span);
  }

  function tiedPrismRibbon(front, lid, side) {
    const x = Math.round(mix(lid[0], lid[1], .28)[0]);
    const heights = front.map(([, y]) => y);
    const y = (Math.min(...heights) + Math.max(...heights)) / 2;
    const lidStripe = panelStripe(lid, 0, x - 4, x + 4);
    const sideStripe = panelStripe(side, 1, y - 4, y + 4);
    const [topLeft, topRight] = lidStripe;
    const [sideTop, sideBottom] = sideStripe;
    const bottomEdge = ([atX]) => [atX, Math.max(...edgeCrossings(front, 0, atX))];
    const leftEdge = ([, atY]) => [Math.min(...edgeCrossings(front, 1, atY)), atY];
    const upright = [topLeft, topRight, bottomEdge(topRight), bottomEdge(topLeft)];
    const crosswise = [leftEdge(sideTop), sideTop, sideBottom, leftEdge(sideBottom)];
    return {
      bands: polygon(lidStripe, ribbonTop) + polygon(sideStripe, ribbonShade) +
        polygon(upright, ribbon) + polygon(crosswise, ribbon),
      knot: faceBow(x, y, -7, .88),
    };
  }

  function wrapPolyhedron(kind, faces) {
    const [lid] = faces;
    const front = faces.at(-1);
    const walls = faces.slice(0, -1);
    if (kind === "cube" || kind === "cuboid") {
      return {
        bands: faceBand(lid, ribbonTop) + faceBand(across(lid), ribbonTop) +
          faceBand(front, ribbon) + faceBand(across(walls[1]), ribbonShade),
        knot: lidBow(lid),
      };
    }
    if (kind === "pentagonalPrism" || kind === "hexagonalPrism") return tiedPrismRibbon(front, lid, walls[1]);
    if (kind === "triangularPrism") {
      const [a, b] = lid;
      const high = mix(a, b, .5 - halfBand);
      const low = mix(a, b, .5 + halfBand);
      const oppositeEdge = ([, y]) => [Math.min(...edgeCrossings(front, 1, y)), y];
      const faceStrip = polygon([oppositeEdge(high), high, low, oppositeEdge(low)], ribbon);
      return {
        bands: faceStrip + walls.map((wall, index) =>
          faceBand(across(wall), index === 0 ? ribbonTop : ribbonShade)).join("") +
          faceBand(lid, ribbonTop),
        knot: lidBow(lid),
      };
    }
    const ribbonLevel = 2 / 3;
    const upper = ribbonLevel - .06;
    const lower = ribbonLevel + .06;
    const [apex, baseLeft, baseRight] = faces[0];
    const center = mix(apex, mix(baseLeft, baseRight, .5), ribbonLevel);
    const tilt = Math.round(Math.atan2(baseRight[1] - baseLeft[1], baseRight[0] - baseLeft[0]) * 180 / Math.PI);
    return {
      bands: faces.map(([tip, left, right], index) => polygon([
        mix(tip, left, upper), mix(tip, right, upper), mix(tip, right, lower), mix(tip, left, lower),
      ], index === 0 ? ribbonTop : ribbonShade)).join(""),
      knot: faceBow(...center, tilt, .74),
    };
  }

  function polyDrawing(kind, variant, gift, stage = 0, property = "") {
    const { vertices, faces, visible } = polyhedra[kind];
    const colors = gift ? wrapping[variant] : plain;
    const visibleFaces = visible.map(i => faces[i]);
    const visibleEdges = new Set(edgeList(visibleFaces).map(pair => pair.join("-")));
    const edges = edgeList(faces);
    let drawing = "";
    visibleFaces.forEach((face, index) => {
      const corners = face.map(i => vertices[i]);
      const fill = stage === 1 && property === "faces" && index === visibleFaces.length - 1
        ? "#f8e3b4" : colors[index === visibleFaces.length - 1 ? 0 : index === 0 ? 2 : 1];
      drawing += polygon(corners, fill);
    });
    const wrap = gift && stage === 0 ? wrapPolyhedron(kind, visibleFaces.map(face => face.map(i => vertices[i]))) : null;
    if (wrap) drawing += wrap.bands;
    const focused = edges.find(pair => visibleEdges.has(pair.join("-")));
    edges.forEach(pair => {
      const hidden = !visibleEdges.has(pair.join("-"));
      const highlight = property === "edges" && (stage === 2 || stage === 1 && pair === focused);
      if (hidden && stage < 2) return;
      drawing += line(vertices[pair[0]], vertices[pair[1]], highlight ? gold : colors[3],
        highlight ? 3 : 1.8, hidden, highlight ? ' data-shape-edge="true"' : "");
    });
    if (wrap) drawing += wrap.knot;
    if (property === "vertices" && stage) {
      const corners = stage === 2 ? vertices : [vertices[0]];
      drawing += corners.map(([x, y]) => `<g data-shape-vertex="true">${point(x,y,4.1)}</g>`).join("");
    }
    return drawing;
  }

  function curvedDrawing(kind, variant, gift) {
    const [front, shade, top, outline] = gift ? wrapping[variant] : plain;
    if (kind === "sphere") {
      return `<circle cx="60" cy="54" r="38" fill="${front}" stroke="${outline}" stroke-width="2"/>
        <path d="M34 27Q19 50 34 74q19 21 43 12Q40 106 22 61Q18 40 34 27Z" fill="${shade}"/>
        <path d="M38 35q9-10 23-10" fill="none" stroke="${top}" stroke-width="4" stroke-linecap="round"/>` +
        (gift ? `<path d="M23 61q37 20 74 0M60 18q23 37 0 74" fill="none" stroke="${ribbon}" stroke-width="5"/>` +
          faceBow(60, 18, -6, .72) : "");
    }
    if (kind === "cylinder") {
      return `<path d="M23 29v55c0 16 74 16 74 0V29" fill="${front}" stroke="${outline}" stroke-width="2"/>
        <path d="M23 32q5 4 11 6v53q-7-2-11-7Z" fill="${shade}"/>
        <ellipse cx="60" cy="29" rx="37" ry="12" fill="${top}" stroke="${outline}" stroke-width="2"/>` +
        (gift ? `<path d="M24 57q36 19 72 0M60 41v54" fill="none" stroke="${ribbon}" stroke-width="5"/>
          <path d="M24 29h72M60 17v24" fill="none" stroke="${ribbonTop}" stroke-width="5"/>` +
          bow("translate(60 29) scale(.86 .68)") : "");
    }
    return `<path d="M60 11 17 83q43 29 86 0Z" fill="${front}" stroke="${outline}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M60 15 35 92q-11-5-17-9Z" fill="${shade}"/>` +
      (gift ? `<path d="M32 61q28 14 56 0M60 17v79" fill="none" stroke="${ribbon}" stroke-width="4.5"/>` +
        faceBow(60, 13, -6, .68) : "");
  }

  function solidDrawing(kind, variant, gift) {
    return polyhedra[kind] ? polyDrawing(kind, variant, gift) : curvedDrawing(kind, variant, gift);
  }

  function solidCue(kind, variant, parcel) {
    if (polyhedra[kind]) return polyDrawing(kind, variant, true, 1, "faces");
    if (kind === "cylinder") return parcel + `<ellipse cx="60" cy="29" rx="37" ry="12" fill="none" stroke="${gold}" stroke-width="2.5"/>`;
    if (kind === "cone") return parcel + point(60,11,4.5);
    return parcel + `<circle cx="60" cy="54" r="38" fill="none" stroke="${gold}" stroke-width="2.6" stroke-dasharray="4 3"/>`;
  }

  function solidQuestion(kind, variant) {
    const parcel = solidDrawing(kind, variant, true);
    const bare = solidDrawing(kind, 0, false);
    const pair = parcel + `<path d="M123 53h20l-6-6m6 6-6 6" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>` +
      `<g transform="translate(145 0)">${bare}</g>`;
    return {
      prompt: empty, visual: svg(W,H,parcel,"santa-solid-gift"), visualLabel: solidClues[kind], answer: kind,
      choices: matchChoices(kind, solids, variant).map(key => ({
        value: key, label: solidNames[key], visual: svg(W,H,solidDrawing(key, 0, false),"santa-solid-option"),
      })),
      hints: [
        { text: words("Look at the part of the parcel we've highlighted.", "Nézd meg a csomag kiemelt részét!"), visual: svg(W,H,solidCue(kind,variant,parcel),"santa-solid-gift") },
        { text: solidClues[kind], visual: svg(265,H,pair,"santa-solid-pair") },
      ],
    };
  }

  function faceTile(shape) {
    if (shape === "rectangle") return [[5,12],[48,12],[48,43],[5,43]];
    if (shape === "square") return [[9,10],[45,10],[45,46],[9,46]];
    const n = shape === "triangle" ? 3 : shape === "pentagon" ? 5 : 6;
    return Array.from({ length: n }, (_, i) => {
      const angle = i * 2 * Math.PI / n - Math.PI / 2;
      return [Math.round(27 + 23 * Math.cos(angle)), Math.round(28 + 23 * Math.sin(angle))];
    });
  }

  function facePieces(kind) {
    const { flatFaces } = polyhedra[kind];
    const columns = Math.min(4, flatFaces.length);
    const pieces = flatFaces.map((shape, i) => `<g data-santa-flat-face="true" transform="translate(${i % columns * 56} ${Math.floor(i / columns) * 56})">${polygon(faceTile(shape),plain[2],ink)}</g>`);
    return svg(columns * 56, Math.ceil(flatFaces.length / columns) * 56, pieces.join(""), "santa-face-pieces");
  }

  const properties = {
    faces: {
      prompt: words("How many flat faces does the parcel have?", "Hány síklapja van a csomagnak?"),
      first: words("Start with the highlighted face. Some faces are hidden.", "Kezdd a kiemelt lappal! Néhány lap takarásban van."),
      second: words("Count the faces laid out separately.", "Számold meg a külön kirajzolt lapokat!"),
      count: model => model.faces.length,
    },
    edges: {
      prompt: words("How many edges does the parcel have?", "Hány éle van a csomagnak?"),
      first: words("Two faces meet at an edge. Find the marked one.", "Két lap egy élben találkozik. Nézd meg a kiemelt élt!"),
      second: words("Follow each line from corner to corner. Dashed lines mark hidden edges.", "Kövesd az éleket csúcstól csúcsig! A szaggatott vonalak a takart éleket mutatják."),
      count: model => edgeList(model.faces).length,
    },
    vertices: {
      prompt: words("How many corners does the parcel have?", "Hány csúcsa van a csomagnak?"),
      first: words("Edges meet at the marked corner.", "A kiemelt csúcsban élek találkoznak."),
      second: words("Count the marked corners, including the hidden ones.", "Számold meg a megjelölt csúcsokat! A takart csúcsok is számítanak."),
      count: model => model.vertices.length,
    },
  };

  function propertyExamplePanels(kind, variant) {
    const shape = polyhedra[kind];
    const names = {
      faces: words("faces", "lap"),
      edges: words("edges", "él"),
      vertices: words("corners", "csúcs"),
    };
    return Object.keys(names).map(property => {
      const count = properties[property].count(shape);
      return {
        visual: property === "faces" ? facePieces(kind)
          : svg(W, H, polyDrawing(kind, variant, true, 2, property), "santa-polyhedron"),
        label: words(count + " " + names[property].en, count + " " + names[property].hu),
      };
    });
  }

  function countProperty(kind, property, variant, worked = false) {
    const { prompt, first, second, count } = properties[property];
    const visual = worked && property === "faces"
      ? svg(300,H,polyDrawing(kind,variant,true) + `<g transform="translate(124 11) scale(.76)">${facePieces(kind)}</g>`,"santa-worked-faces")
      : svg(W,H,polyDrawing(kind,variant,true,worked ? 2 : 0,property),"santa-polyhedron");
    return {
      prompt, answer: count(polyhedra[kind]),
      visual,
      visualLabel: solidNames[kind],
      ...(worked && property === "edges" ? { examplePanels: propertyExamplePanels(kind, variant) } : {}),
      hints: [
        { text: first, visual: svg(W,H,polyDrawing(kind,variant,true,1,property),"santa-polyhedron") },
        { text: second, visual: property === "faces" ? facePieces(kind) : svg(W,H,polyDrawing(kind,variant,true,2,property),"santa-polyhedron") },
      ],
    };
  }

  function bank(keys) {
    return keys.flatMap(kind => wrapping.map((_, color) => [kind,color]));
  }
  const shapeKeys = Object.keys(polyhedra);
  const lessons = [
    {
      title: words("Gift outlines", "Ajándékok körvonala"),
      instruction: words("Choose the shape that matches the parcel.", "Válaszd ki a csomag formáját!"),
      make: flatQuestion, worked: ["triangle",0],
      variants: bank(flatKeys).filter(([kind,color]) => kind !== "triangle" || color !== 0),
      explanation: words("The parcel has three sides and three corners. Match it to the triangle.", "A csomagnak három oldala és három csúcsa van. A háromszöget válaszd!"),
    },
    {
      title: words("Shapes of the parcels", "Milyen alakú a csomag?"),
      instruction: words("Choose the solid that matches the parcel.", "Melyik test alakja illik a csomaghoz?"),
      make: solidQuestion, worked: ["cylinder",0],
      variants: bank(solids).filter(([kind,color]) => kind !== "cylinder" || color !== 0),
      explanation: words("The parcel has two round, flat ends. It is a cylinder.", "A csomag két vége lapos és kerek. Henger alakú."),
    },
    {
      title: words("Faces of the parcels", "A csomagok lapjai"),
      instruction: empty, make: (kind, variant, worked) => countProperty(kind,"faces",variant,worked), worked: ["cube",0,true],
      variants: bank(shapeKeys).filter(([kind,color]) => kind !== "cube" || color !== 0),
      explanation: words("A cube has six square faces. Count the hidden faces too.", "A kockának hat négyzetlapja van. A takart lapokat is számold meg!"),
      preview: (kind, variant) => svg(W,H,polyDrawing(kind,variant,true),"santa-polyhedron"),
    },
    {
      title: words("Faces, edges and corners", "Lapok, élek és csúcsok"),
      instruction: empty, make: countProperty, worked: ["triangularPrism","edges",0,true],
      variants: shapeKeys.flatMap(kind => Object.keys(properties).map((property,index) => [kind,property,index]))
        .filter(([kind,property]) => kind !== "triangularPrism" || property !== "edges"),
      explanation: words("Dashed lines mark hidden edges. Include the hidden faces, edges and corners when you count.",
        "A szaggatott vonalak takart éleket jelölnek. Számoláskor a takart lapok, élek és csúcsok is számítanak."),
      preview: (kind, property, variant) => svg(W,H,polyDrawing(kind,variant,true,2,property),"santa-polyhedron"),
    },
  ];

  root.KojaSantaShapes = Object.freeze({ lesson: grade => lessons[Number(grade) - 1] || null });
})(window);
