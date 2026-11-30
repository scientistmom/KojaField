(function (root) {
  "use strict";

  const catalog = Object.freeze(
    [
      {
        id: "winter-snowballs",
        name: "Snowballs",
        nameHu: "Hógolyók",
        price: 8,
        size: 82,
        category: "little",
      },
      {
        id: "winter-lantern",
        name: "Winter lantern",
        nameHu: "Téli lámpás",
        price: 16,
        size: 85,
        category: "little",
      },
      {
        id: "winter-sled",
        name: "Wooden sled",
        nameHu: "Faszánkó",
        price: 24,
        size: 110,
        category: "little",
      },
      {
        id: "winter-snowman",
        name: "Snowman",
        nameHu: "Hóember",
        price: 34,
        size: 112,
        category: "feature",
      },
      {
        id: "winter-tree",
        name: "Snowy fir tree",
        nameHu: "Behavazott fenyő",
        price: 54,
        size: 127,
        category: "feature",
      },
      {
        id: "winter-robin",
        name: "Robin feeder",
        nameHu: "Vörösbegy etetője",
        price: 68,
        size: 115,
        category: "feature",
      },
      {
        id: "winter-hare",
        name: "Snow hare",
        nameHu: "Havasi nyúl",
        price: 42,
        size: 105,
        category: "feature",
      },
      {
        id: "winter-fox",
        name: "Red fox",
        nameHu: "Vörös róka",
        price: 82,
        size: 128,
        category: "feature",
      },
      {
        id: "winter-pond",
        name: "Skating pond",
        nameHu: "Korcsolyató",
        price: 115,
        size: 183,
        category: "landmark",
      },
      {
        id: "winter-slide",
        name: "Sledding hill",
        nameHu: "Szánkódomb",
        price: 150,
        size: 181,
        category: "landmark",
      },
      {
        id: "winter-cabin",
        name: "Log cabin",
        nameHu: "Rönkház",
        price: 225,
        size: 190,
        category: "landmark",
      },
      {
        id: "winter-land",
        name: "More snowy land",
        nameHu: "Új havas kertrész",
        price: 180,
        size: 200,
        category: "land",
      },
    ].map(({ size, ...item }) =>
      Object.freeze({ ...item, width: size, height: size, theme: "winter" }),
    ),
  );
  const items = new Map(catalog.map((item) => [item.id, item]));
  const escapes = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  const escape = (value) =>
    String(value).replace(/[&<>"']/g, (character) => escapes[character]);
  const safeId = (value) => String(value).replace(/[^a-zA-Z0-9_-]/g, "");
  let serial = 0;

  function snowBase(p, wide = false) {
    return `<ellipse cx="80" cy="139" rx="${wide ? 67 : 49}" ry="7" fill="#4e7b90" opacity=".15"/>
      <path d="M${wide ? 11 : 25} 138Q27 132 38 133Q49 126 68 132Q85 129 94 133Q120 128 ${wide ? 149 : 135} 138Q104 149 54 145Q29 144 ${wide ? 11 : 25} 138Z" fill="url(#${p}-snow)" stroke="#adc8d3" stroke-width="1.3"/>`;
  }

  function snowballs(p) {
    return `${snowBase(p)}
      <g stroke="#91b1bf" stroke-width="1.65" fill="url(#${p}-snow)">
        <path d="M43 119C38 107 48 92 61 89c12-3 25 5 27 17 4 14-8 26-22 26-11 1-20-5-23-13Z"/>
        <path d="M79 121c-2-13 8-26 21-26 15-1 25 9 25 22 1 13-9 22-24 22-11 0-21-7-22-18Z"/>
      </g>
      <path d="M50 109q4-10 13-12m24 17q4-9 13-11" fill="none" stroke="#fffefa" stroke-linecap="round" stroke-width="3"/>
      <g data-winter-piece="rolling-snowball">
        <path d="M62 88c-5-13 3-31 17-34 14-4 30 8 31 23 2 14-10 25-24 25-12 1-21-5-24-14Z" fill="url(#${p}-snow)" stroke="#91b1bf" stroke-width="1.65"/>
        <path d="M68 77q5-12 16-13" fill="none" stroke="#fffefa" stroke-linecap="round" stroke-width="3"/>
      </g>
      <g data-winter-effect="snowball-powder" fill="#fffefa" stroke="#a8bfcc" stroke-width=".7" opacity="0">
        <circle cx="116" cy="88" r="2.6"/><circle cx="123" cy="98" r="3.6"/><circle cx="132" cy="103" r="2.3"/><circle cx="117" cy="107" r="1.6"/>
      </g>
      <path d="M32 132h9m87 1h6m-89 8h10" stroke="#bbd0d8" stroke-width="1.5" stroke-linecap="round"/>`;
  }

  function lantern(p) {
    return `${snowBase(p)}
      <circle cx="80" cy="84" r="52" fill="url(#${p}-glow)" opacity=".8" data-winter-motion="glow" data-winter-piece="lantern-warm"/>
      <path d="M67 49V36a13 13 0 0 1 26 0v13" fill="none" stroke="#4b6267" stroke-width="5"/>
      <path d="M70 48V38a10 10 0 1 1 20 0v10" fill="none" stroke="#93aab0" stroke-width="1.5"/>
      <path d="M54 65h52l-4 57H58Z" fill="url(#${p}-honey)" stroke="#5e7176" stroke-width="3" data-winter-piece="lantern-glass"/>
      <g data-winter-piece="lantern-warm">
        <path d="M58 71h8l3 45h-7m35-45h5l-4 45h-3" fill="#fff5c6" opacity=".65"/>
        <path d="M79 111c-12 0-12-11-5-17 2-2 5-7 5-13 9 6 16 15 12 23-2 4-6 7-12 7Z" fill="#fff6cb" stroke="#d39e52" stroke-width="1.5" data-winter-motion="glow"/>
        <path d="M80 108q-7-4 0-13 7 8 2 13" fill="#fffdf0"/>
      </g>
      <path d="M64 65l5 55m27-55-5 55M80 68v12" stroke="#5c7175" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M47 64l18-18h30l18 18v6H47Zm6 58h54l7 9q-34 9-68 0Z" fill="#647f85" stroke="#4c666e" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M52 62q12-10 19-15l18 1q4 4 12 6l8 9q-14 3-29 2-15 4-28-3Z" fill="url(#${p}-snow)" stroke="#b5cdd6" stroke-width="1.4"/>
      <path d="M56 125q24-4 48 0" fill="none" stroke="#b0c6ce" stroke-width="2" stroke-linecap="round"/>`;
  }

  function sled(p) {
    return `${snowBase(p, true)}
      <path data-winter-effect="sled-track" d="M19 134q32 0 52-3M25 140q39 0 58-4" fill="none" stroke="#98b7c7" stroke-width="1.6" stroke-linecap="round" opacity="0"/>
      <g data-winter-piece="sled">
      <path d="M28 112l-7 13q-3 7 8 8l81-1q18 0 27-16m-94 10 80 2q14 0 21-16" stroke="#764e4a" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="m35 107-7 19m24-14-7 18m57-30-7 23m25-27-8 21" stroke="#9b6861" stroke-width="4" stroke-linecap="round"/>
      <path d="m24 108 32-25 76-1q8 1 8 5l-24 25q-4 5-14 5H33q-12 0-9-9Z" fill="url(#${p}-wood)" stroke="#885f4c" stroke-width="2" stroke-linejoin="round"/>
      <path d="m31 106 83-1m-74-6 84-1m-74-6 83-2m-94 22 69 1" stroke="#ebc9a2" stroke-width="2" stroke-linecap="round"/>
      <path d="M57 88l-27 25m48-26-27 28m54-29-26 29" stroke="#ac7450" stroke-width="1.3" opacity=".65"/>
      <path d="m31 109 80 2 20-18m-69 30 27-1" fill="none" stroke="#b46a69" stroke-width="3" stroke-linecap="round"/>
      <path d="M122 109q16 0 21-10 10-6 14 0-4 12-20 22" fill="none" stroke="#b48d65" stroke-width="2.3" stroke-linecap="round"/>
      <circle cx="119" cy="111" r="2" fill="#d3a55d"/>
      </g>
      <path d="M28 138h43m21 2h27" stroke="#acc6d3" stroke-width="1.4" stroke-linecap="round"/>`;
  }

  function snowman(p) {
    return `${snowBase(p)}
      <g fill="none" stroke="#896956" stroke-width="3.7" stroke-linecap="round">
        <path d="M60 107 37 89m5 4-1-11m4 15-12 1"/>
        <path data-winter-piece="snowman-arm" d="M94 104 117 81m-5 6-2-12m2 13 10-3"/>
      </g>
      <path d="M48 124q2-28 32-28 28 1 31 28 0 16-32 18-31-1-31-18Z" fill="url(#${p}-snow)" stroke="#89a9b7" stroke-width="1.7"/>
      <path d="M54 99q0-24 26-27 26 4 27 27-2 17-27 17-24 0-26-17Z" fill="url(#${p}-snow)" stroke="#89a9b7" stroke-width="1.7"/>
      <ellipse cx="80" cy="65" rx="23" ry="23" fill="url(#${p}-snow)" stroke="#89a9b7" stroke-width="1.7"/>
      <path d="M56 62q6-10 15-12m-15 70q4-12 13-15" fill="none" stroke="#fffdf7" stroke-width="3" stroke-linecap="round"/>
      <path d="M58 49q-1-23 18-25 18-3 24 23-20-5-42 2Z" fill="#527e83" stroke="#426b75" stroke-width="1.6"/>
      <path d="M65 43q5-12 12-13m3 0q7 4 12 12" stroke="#85a5a4" fill="none" stroke-width="1.8"/>
      <path d="M57 46q20-8 44 0l1 7q-22-5-46 0Z" fill="#719798" stroke="#436f79" stroke-width="1.6"/>
      <circle cx="78" cy="22" r="6" fill="#e7b886" stroke="#bc9171" stroke-width="1.1"/>
      <circle cx="71" cy="63" r="2.2" fill="#485b61"/><circle cx="85" cy="62" r="2.2" fill="#485b61"/>
      <path d="M77 66q7-2 20 4l-18 2Z" fill="#d88e58" stroke="#ab6544" stroke-width="1" stroke-linejoin="round"/>
      <path d="M72 73q7 7 13 2" fill="none" stroke="#60777b" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="66" cy="69" r="3.4" fill="#dd9a99" opacity=".52"/>
      <path d="M62 84q17 8 34-3l4 7q-18 12-39 3Z" fill="#bf6b71" stroke="#984f56" stroke-width="1.4"/>
      <g data-winter-motion="scarf">
        <path d="M91 87q8 3 11 19l-8 5q-2-13-9-19Z" fill="#bd6970" stroke="#934e55" stroke-width="1.2"/>
        <path d="m91 93 7-3m-5 8 7-3m-5 8 7-3m-7 10 1 3m1-4 2 3m0-4 2 2" stroke="#f2bdaf" stroke-width="1.1" stroke-linecap="round"/>
      </g>
      <path d="M66 86q12 5 22 2" stroke="#e7a797" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <g fill="#617275"><circle cx="78" cy="99" r="2.3"/><circle cx="80" cy="109" r="2.3"/><circle cx="80" cy="121" r="2.3"/></g>`;
  }

  function tree(p) {
    return `${snowBase(p, true)}
      <path d="M74 112h12v25q-6 4-12 0Z" fill="url(#${p}-wood)" stroke="#8e6c53" stroke-width="1.4"/>
      <path d="M80 37q12 47 53 78-8 6-21 0l3 9q-11 0-21-6l-1 10q-7 0-15-8-8 9-18 8l2-8q-12 5-22 1l7-8q-13 4-20-3 36-18 53-73Z" fill="url(#${p}-pine)" stroke="#4b736e" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M79 62q13 23 49 50-11 2-22-6-6 9-16 0-6 9-15 0-11 10-18 2-15 7-22 2 26-19 44-48Z" fill="url(#${p}-snow)" stroke="#a3c1c9" stroke-width="1.1"/>
      <path d="M80 22q8 34 41 65-8 5-19 0l2 8q-13 0-23-9-8 10-20 10l1-8q-13 5-24 1 27-21 42-67Z" fill="url(#${p}-pine)" stroke="#48766c" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M80 39q12 27 34 45-10 2-17-4-7 7-15 0-6 6-14 0-11 6-22 5 21-17 34-46Z" fill="url(#${p}-snow)" stroke="#a3c1c9" stroke-width="1.15"/>
      <path d="M80 13q9 28 29 47-9 3-17-3v7q-8-1-12-7-7 7-12 7l1-6q-8 4-17 4 18-19 28-49Z" fill="url(#${p}-pine)" stroke="#48766c" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M80 15q7 24 24 41-10 0-13-5-4 6-11 1-3 5-11 1-8 6-12 5 15-19 23-43Z" fill="url(#${p}-snow)" stroke="#a3c1c9" stroke-width="1.25"/>
      <g fill="#e4bb73" stroke="#a28762" stroke-width=".65" data-winter-motion="lights">
        <circle cx="79" cy="58" r="2.2"/><circle cx="61" cy="87" r="2.4"/><circle cx="94" cy="89" r="2.4"/><circle cx="73" cy="111" r="2.5"/><circle cx="111" cy="114" r="2.4"/>
      </g>
      <g data-winter-effect="tree-twinkle" fill="none" stroke="#f2cf88" stroke-width="1.6" stroke-linecap="round" opacity="0">
        <path d="M98 48v10m-5-5h10"/><path d="M50 77v10m-5-5h10"/><path d="M119 104v8m-4-4h8"/>
      </g>
      <path d="M80 24 73 41m9 26-4 7m-4 23-5 6" stroke="#fffdf8" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M106 134q10-8 20-3m-87 6q8-8 15-5" fill="none" stroke="#b3cdd6" stroke-width="1.5" stroke-linecap="round"/>`;
  }

  function robin(p) {
    return `${snowBase(p)}
      <path d="M80 90v46" stroke="#8b6850" stroke-width="9" stroke-linecap="round"/>
      <path d="M79 99v34" stroke="#c9a47c" stroke-width="2" stroke-linecap="round"/>
      <path d="M44 83V59m72 24V59" stroke="#b08b62" stroke-width="4"/>
      <path d="M34 63 79 32l47 30-7 7-40-24-39 24Z" fill="url(#${p}-wood)" stroke="#80614c" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="m33 61 43-33q3-3 9 1l46 31q-10 4-19-3-9 2-17-9-13-2-15-7-10 8-19 9-10 12-28 11Z" fill="url(#${p}-snow)" stroke="#9cb8c1" stroke-width="1.4"/>
      <path d="M38 86q38-11 82 0l-4 12q-43 9-73 0Z" fill="url(#${p}-wood)" stroke="#8b6a50" stroke-width="1.8"/>
      <ellipse cx="79" cy="86" rx="38" ry="7" fill="#d8b388" stroke="#a28665" stroke-width="1.4"/>
      <g fill="#9b7a5b">
        <ellipse cx="51" cy="87" rx="2.1" ry="1.3" transform="rotate(-24 51 87)"/><ellipse cx="61" cy="83" rx="1.9" ry="1.15" transform="rotate(17 61 83)"/><ellipse cx="72" cy="87" rx="2.1" ry="1.2"/><ellipse cx="66" cy="88" rx="1.5" ry="1"/>
      </g>
      <path d="M89 81v7m10-8 2 7" stroke="#795f50" stroke-width="1.7" stroke-linecap="round"/>
      <g data-winter-robin="bird">
        <path d="M101 74q8-2 21-1l-12 9-11 1Z" fill="#a17a65" stroke="#826354" stroke-width="1.2" data-winter-motion="robin"/>
        <path d="M80 79q-5-5-5-11 0-10 10-12 11-1 13 9 3 3 7 8 7 8-5 10-11 4-20-4Z" fill="#af8c75" stroke="#846755" stroke-width="1.4"/>
        <path d="M81 62q-8 6-5 15 1 6 11 6 2-6 5-9-7-4-8-12Z" fill="#ca765b"/>
        <path d="M88 77q7-7 15-4l3 5q-10 6-18-1Z" fill="#bc9b84"/>
        <path d="m76 66-7 3 8 2" fill="#c79b60" stroke="#826354" stroke-width=".8"/>
        <circle cx="83" cy="63" r="1.6" fill="#485452"/>
      </g>
      <path d="M48 94q11 3 19 2m37 0 7-1" fill="none" stroke="#edcba1" stroke-width="1.5" stroke-linecap="round"/>`;
  }

  function pond(p) {
    return `${snowBase(p, true)}
      <path d="M12 108q4-13 17-20c17-13 28-10 43-17 15-8 39-5 51 3q24 13 25 29c4 21-20 31-45 35-31 8-66 3-82-8-10-7-13-14-9-22Z" fill="url(#${p}-snow)" stroke="#90b2c2" stroke-width="2"/>
      <path d="M18 110q6-13 25-22c12-6 23-5 36-12 12-7 28-5 43 3 14 7 21 17 19 25-6 25-47 30-73 31-25-1-56-8-50-25Z" fill="url(#${p}-ice)" stroke="#8db5c4" stroke-width="1.5"/>
      <path d="M34 114q10-12 37-20m-23 29q15-5 28-15m17 16q22-9 31-20" stroke="#e3f6f6" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path data-winter-effect="pond-trace" d="M39 114q23 14 39 2c14-13-12-21-20-10s20 26 58 8" pathLength="1" fill="none" stroke="#f4fcfa" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
      <g data-winter-effect="pond-glint" fill="none" stroke="#f9fffd" stroke-width="1.6" stroke-linecap="round" opacity="0">
        <path d="M52 94v11m-5.5-5.5h11"/><path d="M104 106v9m-4.5-4.5h9"/>
      </g>
      <path d="m86 84-4 10 8-2 7 7m-7-7 3-6m18 25-7-2-1 6" fill="none" stroke="#9ec9d6" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M12 114q12 21 54 24 49 1 72-18m-15-42q-12-4-17-12" fill="none" stroke="#fffefa" stroke-width="2" stroke-linecap="round" opacity=".85"/>
      <path d="M115 92v-27l13 1 10-5v17l-20-5" fill="#b97877" stroke="#936265" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M114 66v29" stroke="#926f58" stroke-width="3" stroke-linecap="round"/>
      <path d="M120 71h10m-5-4v8" stroke="#f6d6b4" stroke-width="1.1"/>
      <path d="M33 87V74m3 12 4-10m-10 13-5-8" stroke="#9b9a7f" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M24 91q7-3 14-2m92 34 7-5" fill="none" stroke="#bed4de" stroke-width="1.6" stroke-linecap="round"/>`;
  }

  function slide(p) {
    return `${snowBase(p, true)}
      <path d="M15 129c15-6 22-20 28-37 7-22 21-32 33-31 19-1 26 18 32 37 8 23 24 31 41 36-18 12-96 17-134-5Z" fill="url(#${p}-snow)" stroke="#86adbf" stroke-width="2"/>
      <path d="M38 127q16-6 25-28 8-22 16-24c10 4 11 19 21 33 11 15 26 23 39 25-20 7-58 10-94 5Z" fill="url(#${p}-ice)" opacity=".72"/>
      <path d="M55 128q14-10 17-24 5-20 10-25m6 12q8 28 33 39m-90 4q16-4 22-13" fill="none" stroke="#e9f8f8" stroke-width="2" stroke-linecap="round"/>
      <path d="m45 104 8-2m-14 10 8-2m-14 10 8-2m-14 9 8-2" stroke="#afcad5" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M52 69v-24" stroke="#896e57" stroke-width="3" stroke-linecap="round"/>
      <path d="M51 46q13-4 21 1l-4 5 4 5q-14-1-21 1Z" fill="#d89c70" stroke="#a47562" stroke-width="1.2"/>
      <path d="M55 49q5-1 11 0" stroke="#f3d3a7" stroke-width="1.4" stroke-linecap="round"/>
      <g data-winter-piece="hill-sled">
        <g transform="translate(99 108) rotate(28)">
          <path d="M-9 2q-3 5 4 5H13q5 0 6-5M-3 1v5M12 0v5" stroke="#79535a" fill="none" stroke-width="1.7" stroke-linecap="round"/>
          <path d="M-9 0q19-6 28-1l-3 3-24 1Z" fill="#ba6f73" stroke="#92545d" stroke-width="1.25"/>
          <path d="M-5 0l18-1" stroke="#e6a698" stroke-width="1" stroke-linecap="round"/>
        </g>
      </g>
      <path data-winter-effect="hill-track" d="M81 75q11 32 23 43 9 10 28 13" fill="none" stroke="#f7fdfa" stroke-width="2.2" stroke-linecap="round" opacity="0"/>
      <path d="M22 131q11 5 20 3m82 3 12-1" stroke="#aec8d3" fill="none" stroke-width="1.5" stroke-linecap="round"/>`;
  }

  function fox(p) {
    return `${snowBase(p, true)}
      <g data-winter-animal-body="fox">
        <g data-winter-tail="fox">
          <path d="M75 108C60 116 62 128 41 132 22 137 11 127 10 113 21 118 32 113 42 106 54 98 64 98 75 108Z" fill="#bd6547" stroke="#784e42" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M36 111c-10 5-16 6-26 2 1 14 12 24 31 19-6-2-8-9-5-21Z" fill="#f2dfc6" stroke="#9d775e" stroke-width="1.15" stroke-linejoin="round"/>
          <path d="M41 112q11-8 22-7" fill="none" stroke="#dd8d5d" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        <g data-winter-paw="back" fill="#886051" stroke="#6c5148" stroke-width="1.45">
          <path d="M66 116q-3 7-4 15l9 1q5 1 5 4H56q-4-2-2-7l3-15Z"/>
        </g>
        <g data-winter-paw="front" fill="#8a5a4c" stroke="#6c5148" stroke-width="1.45">
          <path d="M106 110q1 8 4 19l7 2q4 1 5 4h-17q-3 0-4-5l-4-16Z"/>
        </g>
        <path d="M59 113q-3-8 4-16 11-13 31-13 12 0 23 8l4 10q-8 16-29 18-24 3-33-7Z" fill="#c8754e" stroke="#784e42" stroke-width="1.7"/>
        <path d="M64 104q7-12 25-15 11-1 21 5-11-1-21 1-12 2-25 9Z" fill="#e49964" opacity=".8"/>
        <path d="M77 114q10-4 17-10 6-9 12-11l10 9q-3 10-16 14-10 5-23 4Z" fill="#efd6b9" opacity=".82"/>
        <g data-winter-paw="back">
          <path d="M71 106q11-3 13 7-6 9-8 18l9 1q4 1 4 5H69q-4-1-3-5 0-8 5-16" fill="#b86d4e" stroke="#845044" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M67 128q6 1 9 3l9 1q4 1 4 5H69q-4-1-3-5Z" fill="#695448"/>
        </g>
        <g data-winter-paw="front">
          <path d="M112 104q-3 9-3 26l9 2q4 1 5 5h-17q-4 0-5-5l2-20" fill="#ba6b4c" stroke="#845044" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M102 125q4 1 7 4l9 3q4 1 5 5h-17q-4 0-5-5Z" fill="#695448"/>
        </g>
        <path d="M116 77q-4-8-1-18 8 1 13 13Z" fill="#b76a4f" stroke="#784e42" stroke-width="1.5"/>
        <path d="M101 92q-1-7 6-15-1-13-6-23 11 2 19 17 12 1 18 9 3 3 11 5l5 4q0 6-8 8l-17 6q-7 2-17-4l-7 4 1-6-6 1Z" fill="#d58756" stroke="#784e42" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M107 59l3 16 6-4Z" fill="#f0b28d" stroke="#a05d4c" stroke-width="1" stroke-linejoin="round"/>
        <path d="M114 90q7-4 14-2l10 5q4 1 12-3 2 7-10 9l-11 4q-7 2-17-4l-7 4 2-7 4 1Z" fill="#f3ddc4"/>
        <path d="M113 98q7 7 16 5l16-5q7-2 8-7" fill="none" stroke="#784e42" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M146 86q5-1 8 2 2 3-1 5l-6-1q-2-1-1-6Z" fill="#574a45"/>
        <path d="M125 80q4-3 7 0" fill="none" stroke="#a55f4a" stroke-width="1.3" stroke-linecap="round"/>
        <circle cx="130" cy="84" r="2.15" fill="#514a44"/><circle cx="130.7" cy="83.4" r=".66" fill="#fff5d7"/>
      </g>`;
  }

  function hare(p) {
    return `${snowBase(p)}
      <g data-winter-animal-body="hare">
        <g data-winter-tail="hare">
          <path d="M56 109q-1-9-9-9-5-2-8 3-5 2-3 8-2 6 7 9 9 2 15-6Z" fill="#eef4f3" stroke="#7c98a4" stroke-width="1.6"/>
          <path d="M42 112q5 4 11 4" fill="none" stroke="#c1d4db" stroke-width="1.5" stroke-linecap="round"/>
        </g>
        <g data-winter-paw="back">
          <path d="M63 124q-5 2-7 8-1 4 8 5l19-1q4-3-2-5l-7-8Z" fill="#9fbac7" stroke="#7893a0" stroke-width="1.4"/>
        </g>
        <g data-winter-paw="front">
          <path d="M109 115q5 1 4 9l2 8 7 2q2 2-1 3h-13q-5-1-7-12Z" fill="#a4bdc8" stroke="#7893a0" stroke-width="1.4"/>
        </g>
        <path d="M49 117q-5-15 6-25 14-13 35-7 10 4 18 14l7 11q-1 13-15 16-13 3-25 4-18-1-26-13Z" fill="url(#${p}-snow)" stroke="#7895a2" stroke-width="1.6"/>
        <path d="M51 107q9-22 30-18m-24 8q5-4 9-4" fill="none" stroke="#fffefa" stroke-width="2" stroke-linecap="round"/>
        <path d="M55 120q11 8 26 6l22-3q-17 10-36 5Z" fill="#aac3cd" opacity=".62"/>
        <g data-winter-paw="back">
          <path d="M75 105q9-4 15 3 5 9-7 18l-4 5 9 2q7 3 4 5H69q-10-2-4-10l5-7" fill="url(#${p}-snow)" stroke="#7895a2" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M82 135v2m4-2v2" stroke="#95aeb9" stroke-width="1.25" stroke-linecap="round"/>
        </g>
        <g data-winter-paw="front">
          <path d="M102 113q4 0 6 5l4 13 8 2q3 2 2 4h-17q-5-1-6-11l-3-6" fill="url(#${p}-snow)" stroke="#7895a2" stroke-width="1.45" stroke-linecap="round"/>
          <path d="M114 135v2m4-2v2" stroke="#95aeb9" stroke-width="1.2" stroke-linecap="round"/>
        </g>
        <g data-winter-ear="rear">
          <path d="M107 88q-15-16-18-38-4-17 3-18 9-1 16 22 4 15 6 30Z" fill="#abc2cb" stroke="#748f9c" stroke-width="1.65"/>
          <path d="M91 33q-4 4-1 16l3 7q4 2 10-3-5-20-12-20Z" fill="#6d818b"/>
          <path d="M94 51q4 4 7 12l6 16" fill="none" stroke="#d8aaa9" stroke-width="2.4" stroke-linecap="round"/>
        </g>
        <g data-winter-ear="front">
          <path d="M108 86q0-20 4-43 5-22 11-20 7 3 4 21-2 22-10 43Z" fill="url(#${p}-snow)" stroke="#748f9c" stroke-width="1.65"/>
          <path d="M123 23q7 3 4 20-3 2-7-1-3-1-5-6 3-14 8-13Z" fill="#6d818b"/>
          <path d="M122 42q-1 16-7 32" fill="none" stroke="#d6a8a9" stroke-width="3.3" stroke-linecap="round"/>
          <path d="M119 50q-1 11-5 17" fill="none" stroke="#eed3cb" stroke-width="1.25" stroke-linecap="round"/>
        </g>
        <path d="M99 103q-4-9 4-16 7-7 19-4 10 2 15 10l5 3q3 5-4 9-6 8-18 8-13 0-21-10Z" fill="url(#${p}-snow)" stroke="#7895a2" stroke-width="1.65"/>
        <path d="M107 91q5-5 11-4" fill="none" stroke="#fffefa" stroke-width="2" stroke-linecap="round"/>
        <path d="M127 101q4-3 10 0 1 5-5 7-7 1-5-7Z" fill="#fffaf4"/>
        <path d="M138 96q5-1 5 2-1 3-4 3l-2-2Z" fill="#826b71"/>
        <path d="M137 103q-2 3-5 2m1-3-9-1m8 3-7 2" fill="none" stroke="#90a3aa" stroke-width="1" stroke-linecap="round"/>
        <circle cx="124" cy="94" r="2.15" fill="#58646c"/><circle cx="124.5" cy="93.3" r=".64" fill="#fffcf4"/>
      </g>`;
  }

  function cabin(p) {
    const logRows = [88, 98, 108, 118, 128].map(
      (y, index) =>
        `<path d="M31 ${y}H94" stroke="${index % 2 ? "#966641" : "#a5734b"}" stroke-width="10" stroke-linecap="round"/>
        <path d="M32 ${y - 2}h59" stroke="#d5a57a" stroke-width="1.65" stroke-linecap="round" opacity=".75"/>
        <path d="M94 ${y}l42-13" stroke="${index % 2 ? "#7e5b44" : "#926749"}" stroke-width="9" stroke-linecap="round"/>
        <path d="M98 ${y - 3}l37-11" stroke="#b48860" stroke-width="1.5" stroke-linecap="round" opacity=".75"/>
        <ellipse cx="94" cy="${y}" rx="${index % 2 ? 4.8 : 5.8}" ry="4.75" fill="#d0a476" stroke="#875e46" stroke-width="1.15"/>
        <path d="M95 ${y - 1.9}q3 3-1 3.5-2 0-2-1.4" fill="none" stroke="#ab7e58" stroke-width=".85" stroke-linecap="round"/>`,
    );
    return `${snowBase(p, true)}
      <path d="M27 81 58 54l37 21v62H27Z" fill="#be8b61" stroke="#795941" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M95 78l43-15v58l-43 16Z" fill="#976e4f" stroke="#795941" stroke-width="1.5"/>
      ${logRows.join("")}
      <path d="M37 77h45m-38-7h32m-25-7h16" fill="none" stroke="#9b6b49" stroke-width="1.65" stroke-linecap="round"/>
      <path d="m108 43 1-20 9-4 10 5-1 24-10 3Z" fill="#9c786f" stroke="#765a58" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="m111 30 8 3 7-3m-15 6 8 3 7-3" fill="none" stroke="#c09a8e" stroke-width="1"/>
      <path d="m106 22 11-5 12 4v5l-11 4-12-4Z" fill="url(#${p}-snow)" stroke="#94b2bf" stroke-width="1.25"/>
      <g data-winter-motion="smoke" fill="none" opacity=".56" stroke="#a2bfc9" stroke-width="2.2" stroke-linecap="round">
        <path d="M120 17c-8-6 2-9 8-10"/>
        <path d="M126 12c6-1 9-3 8-7" opacity=".58"/>
      </g>
      <g data-winter-effect="cabin-puff" fill="#dee9ec" stroke="#a6c2ca" stroke-width="1.2" opacity="0">
        <path d="M115 17q-2-5 3-7 1-4 6-5 4-1 6 3 5-1 6 3 1 4-6 5-7 5-15 1Z"/>
      </g>
      <path d="M16 83 57 42l45-15 47 39-10 9-44 15-38-36-34 35Z" fill="#688188" stroke="#526b73" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M14 80 52 41q4-4 9-6l38-13q5-2 9 2l42 39q-4 8-17 11-8 4-14 4-13 9-25 8l-36-37q-3 1-9 8L28 79q-8 6-14 1Z" fill="url(#${p}-snow)" stroke="#9cb7c3" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M63 39 102 76m-34-36 30-11m7 3 35 32M52 47 22 76" fill="none" stroke="#fffefa" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M86 68q7 5 10 12m29-6 10-5" stroke="#bdd4dd" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M112 94l15-4v15l-15 4Z" fill="#634b3f" stroke="#685041" stroke-width="2" stroke-linejoin="round"/>
      <path d="M114 96l11-3v10l-11 3Z" fill="#f0c789" opacity=".65"/>
      <path d="M35 93h19v19H35Z" fill="#6a4f3d" stroke="#72523c" stroke-width="2" stroke-linejoin="round"/>
      <path d="M38 96h13v13H38Z" fill="url(#${p}-honey)" data-winter-motion="glow"/>
      <path d="M44.5 96v13M38 102.5h13" stroke="#a77654" stroke-width="1.35"/>
      <path d="M33 113q10-3 24 0l-2 3H34Z" fill="#e8f2f4" stroke="#a3bcc8" stroke-width=".9"/>
      <path d="M62 135v-26q0-9 10-9 10 0 10 9v26Z" fill="#775c48" stroke="#634b3d" stroke-width="1.65"/>
      <path d="M65 132v-23q0-6 7-6 6 0 7 6v24m-8-27v26" fill="none" stroke="#ac8968" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="77" cy="119" r="1.5" fill="#f1c47f"/>
      <path d="M57 136q6-4 16-3 9-1 15 4l-1 5-30 1Z" fill="url(#${p}-snow)" stroke="#9ebbc6" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M66 144q7-2 14 0m-47-7q7-2 15-1" fill="none" stroke="#b3cbd3" stroke-width="1.2" stroke-linecap="round"/>
      <circle cx="72" cy="145" r="1" fill="transparent" data-winter-spot="door"/>
      `;
  }

  function land(p) {
    return `<ellipse cx="80" cy="130" rx="67" ry="9" fill="#4f7b8a" opacity=".15"/>
      <path d="M14 109q15-28 66-28t66 28v13q-27 25-66 25-43 0-66-25Z" fill="#a8a29a" stroke="#859caa" stroke-width="1.6"/>
      <path d="M15 113q22 24 65 26 43-2 65-26v10q-25 21-65 21-46-2-65-21Z" fill="#bdafa0"/>
      <path d="M14 109q13-26 66-27 51 0 66 27-16 23-66 23-50-1-66-23Z" fill="url(#${p}-snow)" stroke="#9ebdca" stroke-width="1.5"/>
      <path d="M16 109q23 21 63 18 44 2 66-18" fill="none" stroke="#fffefa" stroke-width="2" stroke-linecap="round"/>
      <path d="M38 108q6-5 16-2m57 3 13-2m-20-7h8" fill="none" stroke="#aac8d6" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M80 39v56M53 67h54" stroke="#d9e9e7" stroke-width="10" stroke-linecap="round"/>
      <path d="M80 39v56M53 67h54" stroke="#5e8e84" stroke-width="6" stroke-linecap="round"/>`;
  }

  const artwork = new Map([
    ["winter-snowballs", snowballs],
    ["winter-lantern", lantern],
    ["winter-sled", sled],
    ["winter-snowman", snowman],
    ["winter-tree", tree],
    ["winter-robin", robin],
    ["winter-hare", hare],
    ["winter-fox", fox],
    ["winter-pond", pond],
    ["winter-slide", slide],
    ["winter-cabin", cabin],
    ["winter-land", land],
  ]);

  function markup(id, { uid, label, small = false } = {}) {
    const item = items.get(id);
    if (!item) return "";
    const p = "winter-" + (safeId(uid || "") || ++serial);
    const title = label === undefined ? item.name : label;
    const access = title
      ? `role="img" aria-label="${escape(title)}"`
      : 'aria-hidden="true"';
    return `<svg class="garden-item-art${small ? " garden-item-art--small" : ""}" viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" data-garden-item="${id}" ${access}>
      <defs>
        <linearGradient id="${p}-snow" x1=".18" y1="0" x2=".61" y2="1"><stop stop-color="#fffefa"/><stop offset=".47" stop-color="#edf6f4"/><stop offset="1" stop-color="#b5d0df"/></linearGradient>
        <linearGradient id="${p}-honey" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff7c7"/><stop offset=".66" stop-color="#f1cc85"/><stop offset="1" stop-color="#d58a59"/></linearGradient>
        <radialGradient id="${p}-glow"><stop stop-color="#ffdfa0" stop-opacity=".83"/><stop offset="1" stop-color="#ffdfa0" stop-opacity="0"/></radialGradient>
        <linearGradient id="${p}-wood" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#dfbc94"/><stop offset="1" stop-color="#ac805e"/></linearGradient>
        <linearGradient id="${p}-pine" x1="0" y1="0" x2=".82" y2="1"><stop stop-color="#8eaea1"/><stop offset="1" stop-color="#507b72"/></linearGradient>
        <linearGradient id="${p}-ice" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d4eeef"/><stop offset=".55" stop-color="#b0d6e2"/><stop offset="1" stop-color="#7fb2c7"/></linearGradient>
      </defs>
      ${artwork.get(id)(p)}
    </svg>`;
  }

  const api = Object.freeze({ catalog, markup });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.KojaWinterItems = api;
})(typeof window !== "undefined" ? window : globalThis);
