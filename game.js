{
const $ = id => document.getElementById(id), esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const wait = ms => new Promise(r => setTimeout(r, ms));
const keep = { get(k, d) { try { return JSON.parse(localStorage.getItem("cards:" + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("cards:" + k, JSON.stringify(v)); } catch {} } };

// ---- 그림: 종족과 주문 속성마다 직접 그린 단순한 무늬 ----
const P = {
  야수: ["#9a5b2e", "M12 12c3 0 6 3 6 6s-3 3-6 2-6 1-6-2 3-6 6-6zM5 8a2 3 0 1 0 .1 0zM10 3a2 3 0 1 0 .1 0zM15 3a2 3 0 1 0 .1 0zM20 8a2 3 0 1 0 .1 0z"],
  용족: ["#b0382f", "M3 20C4 10 10 4 21 3c-3 3-3 5-3 7-3 0-4 2-4 5-3-1-5 1-5 4-2-1-4-1-6 1z"],
  정령: ["#d06a1f", "M12 2c5 6 7 9 7 13a7 7 0 0 1-14 0c0-3 2-5 4-6 0 2 1 3 2 3 2-3 0-6 1-10z"],
  언데드: ["#5d6f86", "M12 3a8 8 0 0 0-5 14v3h3v-2h1v2h2v-2h1v2h3v-3a8 8 0 0 0-5-14zM8 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM16 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"],
  악마: ["#6d3aa8", "M4 3c0 5 2 7 4 8h8c2-1 4-3 4-8 3 6 1 12-3 14l-5 4-5-4C3 15 1 9 4 3z"],
  기계: ["#4e7d86", "M10 2h4l.6 3 2.6 1.500 2.900-1 2 3.500-2.300 2v3l2.300 2-2 3.500-2.900-1-2.600 1.500-.6 3h-4l-.6-3-2.600-1.500-2.900 1-2-3.500 2.300-2v-3l-2.300-2 2-3.500 2.900 1L9.400 5zM12 8.500a3.500 3.500 0 1 0 .1 0z"],
  멀록: ["#2f8f7a", "M2 12c4-6 10-7 15-2l5-4v12l-5-4c-5 5-11 4-15-2zM7 10a1.300 1.300 0 1 0 .1 0z"],
  해적: ["#3d5f9c", "M12 2a3 3 0 0 1 1.500 5.600V10h4v2h-4v7c3 0 5-2 5.500-4l2 1c-1 4-5 6-9 6s-8-2-9-6l2-1c.500 2 2.500 4 5.500 4v-7h-4v-2h4V7.600A3 3 0 0 1 12 2z"],
  나가: ["#26778f", "M11 22v-8c-4 0-6-3-6-7V3l2 3v2c0 2 1 3 4 4V2l1-1 1 1v10c3-1 4-2 4-4V6l2-3v4c0 4-2 7-6 7v8z"],
  토템: ["#8d6a2c", "M7 2h10v6H7zM5 9h14v6H5zM7 16h10v6H7zM10 4v2h4V4zM9 11v2h2v-2zM13 11v2h2v-2z"],
  가시멧돼지: ["#a14b63", "M12 2l2 6 5-4-2 6 6 0-5 4 4 5-6-1-1 5-3-4-3 4-1-5-6 1 4-5-5-4 6 0-2-6 5 4z"],
  모두: ["#8a4fa0", "M12 2l3 7 7 .6-5.400 4.600 1.700 7L12 17.300 5.700 21.200l1.700-7L2 9.600 9 9z"],
  "": ["#76526f", "M12 3a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zM4 21c0-5 3-8 8-8s8 3 8 8z"],
  암흑: ["#5b2f86", "M15 2A10 10 0 1 0 22 15 8 8 0 0 1 15 2z"], 자연: ["#33784d", "M4 20C3 10 9 3 21 3c0 12-7 18-15 16 2-5 5-8 9-10-5 1-9 5-11 11z"],
  신성: ["#b98500", "M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM4 5l2-1 2 3-1 1zM17 16l1-1 2 3-1 2zM4 19l3-3 1 1-2 3zM16 7l3-3 1 1-3 3z"],
  화염: ["#c8471f", "M12 1c1 5 7 8 7 14a7 7 0 0 1-14 0c0-3 2-5 3-7 1 2 2 3 3 3 1-3 0-6 1-10z"], 비전: ["#a0428c", "M12 2l8 10-8 10-8-10zM12 7l-4 5 4 5 4-5z"],
  냉기: ["#2f7fb8", "M11 2h2v5l3-2 1 2-4 2.500v2l2-1 3-4 2 1-1 3 3 1-.5 2-4.500-.5-2 1 2 1 4.500-.5.5 2-3 1 1 3-2 1-3-4-2-1v2l4 2.500-1 2-3-2v5h-2v-5l-3 2-1-2 4-2.500v-2l-2 1-3 4-2-1 1-3-3-1 .5-2 4.500.5 2-1-2-1-4.500.5-.5-2 3-1-1-3 2-1 3 4 2 1v-2L7 7l1-2 3 2z"],
  지옥: ["#4f7a1e", "M4 3l5 6 3-7 3 7 5-6-2 12c-1 5-4 7-6 7s-5-2-6-7z"],
  spell: ["#6a6488", "M5 3h12a3 3 0 0 1 3 3v2h-4v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-2h3V5zM8 7v2h6V7zM8 11v2h6v-2z"],
  weapon: ["#66707c", "M20 2l2 2-11 12 2 2-2 2-3-3-4 4-2-2 4-4-3-3 2-2 2 2z"], location: ["#7d6a45", "M12 2l9 7v13h-6v-7H9v7H3V9z"], power: ["#6d3aa8", "M13 1L4 14h7l-2 9 11-14h-8z"]
};
const icon = (k, name) => { const p = P[k] || P[""]; return `style="background:${p[0]}"><svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${p[1]}"/></svg>`; };
const kindOf = c => c.kind === "minion" ? c.race : c.kind === "spell" ? c.school || "spell" : c.kind;

// ---- 작업자 두 개: 규칙(rule)과 생각(brain) ----
let rule, brain, brainOK, askId = 0, onAdvice = null, seq = 0;
const calls = new Map();
const spawn = (onReady, onLoad) => {
  const w = new Worker("worker.js", { type: "module" });
  w.onerror = e => fail(e.message || "작업자를 시작하지 못했어요");
  w.onmessage = ({ data: m }) => {
    if (m.load) onLoad?.(m.load);
    else if (m.ready) onReady(m);
    else if (m.fail) fail(m.fail);
    else if (m.id) { const [ok, no] = calls.get(m.id); calls.delete(m.id); m.error ? no(new Error(m.error)) : ok(m.out); }
    else if (m.ask === askId) onAdvice?.(m);
  };
  return w;
};
const call = (fn, ...args) => new Promise((ok, no) => { calls.set(++seq, [ok, no]); rule.postMessage({ id: seq, fn, args }); });
const fail = x => { if (!$("load").hidden) $("loadText").textContent = "준비하지 못했어요. 최신 크롬, 사파리, 엣지에서 새로고침해 주세요. (" + x + ")"; else say("문제가 생겼어요: " + x.slice(-160)); console.error(x); };
const ask = (ms, live, fn) => { onAdvice = fn; brain.postMessage({ ask: ++askId, src: V.src, ms, live }); };
const hush = () => { askId++; onAdvice = null; brain?.postMessage({ stop: 1 }); };

// ---- 덱 고르기 ----
let drag = null, decks = [], colors = {}, mine = 0, foe = 1, V = null, busy = false, game = 0;
const drawDecks = () => {
  for (const [id, now] of [["mine", mine], ["foe", foe]])
    $(id).innerHTML = decks.map((d, i) => `<button class="deck" data-i="${i}" aria-pressed="${i === now}"><b style="background:${esc(colors[d.cls] || "#ccc")}"></b><span>${esc(d.name)}</span></button>`).join("");
  $("cards").innerHTML = "";
  if ($("cardBox").open) showCards();
};
const showCards = async () => { const rows = await call("deck_cards", decks[mine].rows); $("cards").innerHTML = rows.map(c => `<div title="${esc(c.info)}">(${esc(c.cost)}) ${esc(c.name)} ×${esc(c.n)}</div>`).join(""); };
$("cardBox").ontoggle = () => $("cardBox").open && showCards();
$("mine").onclick = e => { const b = e.target.closest("[data-i]"); if (b) { mine = +b.dataset.i; drawDecks(); } };
$("foe").onclick = e => { const b = e.target.closest("[data-i]"); if (b) { foe = +b.dataset.i; drawDecks(); } };
$("level").value = keep.get("level", "1800");
$("level").onchange = () => keep.set("level", $("level").value);
$("addDeck").onclick = async () => {
  const code = $("code").value.trim(); if (!code) return $("codeMsg").textContent = "덱 코드를 먼저 붙여 넣으세요";
  const line = code.split("\n").find(x => /^AA/.test(x.trim())) || code, d = await call("read", line.trim());
  if (d.error) return $("codeMsg").textContent = d.error;
  const name = (code.match(/^###\s*(.+)/m) || [])[1] || `내가 넣은 ${d.ko} 덱 ${decks.filter(x => x.own).length + 1}`;
  decks.push({ name, ...d, own: 1 }); keep.set("decks", decks.filter(x => x.own)); mine = decks.length - 1; $("code").value = ""; $("codeMsg").textContent = "추가하고 내 덱으로 골랐어요"; drawDecks();
};
const show = id => { for (const x of ["load", "pick", "game"]) $(x).hidden = x !== id; };
$("start").onclick = async () => {
  if (busy) return; busy = true; $("start").disabled = true;
  keep.set("pair", [decks[mine].name, decks[foe].name]);
  try { hush(); game++; $("over").hidden = true; const v = await call("new", [[decks[mine].cls, decks[mine].rows], [decks[foe].cls, decks[foe].rows]]); show("game"); picked = new Set(); looked = false; set(v); say("바꿀 카드를 고르세요"); }
  finally { busy = false; $("start").disabled = false; }
};
$("menu").onclick = () => { hush(); show("pick"); $("back").hidden = !V || V.over; scrollTo(0, 0); };
$("back").onclick = () => { show("game"); next(); };

// ---- 그리기 ----
let looked = false, infos = {}, sel = null, picked = new Set(), tips = null, hintOn = keep.get("hint", false), peek = false;
const say = t => { $("say").textContent = t; };
const num = (cls, v, x = "") => `<i class="n ${cls} ${x}" style="font-style:normal">${esc(v)}</i>`;
const cardBody = c => `<div class="pic" ${icon(kindOf(c))}</div>${num("k", c.cost, c.dc < 0 ? "up" : "")}<b>${esc(c.name)}</b>${c.live ? `<div class="live${c.ready ? " on" : ""}">${esc(c.live.slice(0, 18))}</div>` : ""}<p>${esc(c.text)}</p>${c.tags[0] || c.swap ? `<span class="tag">${esc(c.tags[0] || c.swap)}</span>` : ""}${c.kind === "minion" || c.kind === "weapon" ? num("a", c.atk, c.ua ? "up" : "") + num("h", c.hp, c.uh ? "up" : "") : ""}`;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const keyOf = ref => `u:${ref[0]}:${ref[1]}`;

// 끄는 중에는 화면을 새로 그리지 않고 표시만 바꾼다. 손가락 아래 카드를 지우면 휴대폰에서 끌기가 끊긴다.
const remark = () => {
  const aims = new Set(sel?.stage === "aim" ? sel.cand.map(target).filter(Boolean).map(keyOf) : []);
  for (const e of document.querySelectorAll("#table [data-k]")) {
    const k = e.dataset.k; e.classList.toggle("sel", sel?.src === k); e.classList.toggle("aim", aims.has(k));
    if (sel) e.classList.remove("go", "ready");
  }
};
const draw = () => {
  if (!V) return;
  if (drag?.on) return remark();
  const aims = new Set(sel?.stage === "aim" ? sel.cand.map(target).filter(Boolean).map(keyOf) : []);
  const can = new Set(); infos = {};
  if (!sel) for (const a of V.legal) can.add(a[0] === "play" || a[0] === "prepare" ? "h:" + a[1] : a[0] === "power" || a[0] === "power2" ? a[0] : ["attack", "use", "cthun"].includes(a[0]) ? "u:0:" + a[1] : "");
  const mark = k => (sel?.src === k ? " sel" : "") + (aims.has(k) ? " aim" : can.has(k) ? " go" : "");
  for (const o of [0, 1]) {
    const p = V.p[o], hk = `u:${o}:-1`, pk = o ? "foepower" : "power";
    infos[pk] = p.power.info; if (p.weapon) infos["w:" + o] = p.weapon.info;
    p.quests.forEach((q, i) => infos[`q:${o}:${i}`] = q.info);
    infos[hk] = `${o ? "상대" : "나"} · ${p.ko}` + (p.weapon ? `\n무기: ${p.weapon.info}` : "");
    const mana = V.mull ? "" : `<div class="mana" title="마나">${Array.from({ length: Math.max(p.max, p.mana) }, (_, i) => `<i class="${i < p.mana ? "on" : "max"}"></i>`).join("")}</div>`;
    $("s" + o).innerHTML = `<div class="stat"><b>${o ? "상대" : "나"}</b> 마나 ${p.mana}/${p.max}${mana}<div class="bits">${esc(p.bits.join(" · "))}</div></div>
      <div class="mid">${p.weapon ? `<div class="wp" data-k="w:${o}">${esc(p.weapon.name.slice(0, 9))}${num("a", p.weapon.atk)}${num("h", p.weapon.hp)}</div>` : ""}
      <div class="hero${mark(hk)}${p.frozen ? " frozen" : ""}" data-k="${hk}" style="background:${esc(p.color)}">${esc(p.ko)}${p.atk ? num("a", p.atk) : ""}${num("h", p.hp, p.hurt ? "hurt" : "")}${p.armor ? num("s", p.armor) : ""}</div>
      <div class="pw${p.power.used ? " used" : ""}${o ? "" : mark("power")}" data-k="${pk}">${esc(p.power.name.slice(0, 12))}${p.power.passive ? "" : num("k", p.power.cost)}</div>
      ${p.power.second ? `<div class="pw${o ? "" : mark("power2")}" data-k="${o ? "" : "power2"}">흡혈귀의 입맞춤</div>` : ""}</div>
      <div class="stat r">손패 ${p.hand} · 덱 ${p.deck}${p.quests.map((q, i) => `<br><span class="small" data-k="q:${o}:${i}">${esc(q.text)}</span>`).join("")}</div>`;
    const slots = o === 0 && sel?.stage === "slot";
    const units = p.board.map((u, i) => {
      const k = `u:${o}:${i}`; infos[k] = u.info + (u.tags.length ? "\n상태: " + u.tags.join(", ") : "");
      return `<div class="u${u.loc ? " loc" : ""}${["taunt", "shield", "stealth", "dormant", "frozen"].map(x => u[x] ? " " + x : "").join("")}${mark(k)}" data-k="${k}" ${icon(u.loc ? "location" : u.race)}<span>${esc(u.name)}</span>${u.tags.length ? `<em>${esc(u.tags.join(" "))}</em>` : ""}${u.loc ? "" : num("a", u.atk, u.up ? "up" : "")}${num("h", u.hp, u.hurt ? "hurt" : u.big ? "up" : "")}</div>`;
    });
    $("b" + o).innerHTML = slots ? units.map((u, i) => `<div class="slot" data-k="slot:${i}"></div>` + u).join("") + `<div class="slot" data-k="slot:${units.length}"></div>` : units.join("");
  }
  const left = $("hand").scrollLeft;
  $("hand").innerHTML = V.mull ? "" : V.hand.map((c, i) => { const k = "h:" + i; infos[k] = c.info; return `<div class="c${c.ready && !sel ? " ready" : ""}${mark(k)}" data-k="${k}">${cardBody(c)}</div>`; }).join("");
  $("hand").scrollLeft = left; $("hand").classList.toggle("fits", $("hand").scrollWidth <= $("hand").clientWidth + 1);
  const my = V.turn === 0 && !V.over && !V.mull, idle = my && V.legal.every(a => a[0] === "end");
  $("end").textContent = my ? "턴 종료" : V.mull ? "준비" : "상대 턴"; $("end").className = my ? "main" + (idle ? " done" : "") : "wait"; $("end").disabled = !my || busy;
  $("log").innerHTML = V.log.map(l => `<div class="${l[0] === "▶" ? "m" : l[0] === "◀" ? "f" : ""}">${esc(l)}</div>`).join(""); $("log").scrollTop = 1e6;
  drawAsk(); drawTips();
  if (V.over && !busy && $("over").hidden && !looked) {
    $("over").hidden = false;
    $("over").innerHTML = `<div class="box"><p class="big" style="font-size:52px;color:${V.won ? "var(--go)" : "var(--hit)"}">${V.won ? "승리!" : V.draw ? "무승부" : "패배"}</p><p>${esc($("say").textContent)}</p><div class="row" style="justify-content:center"><button class="main" data-over="again">같은 덱으로 한 판 더</button><button data-over="menu">덱 고르기</button><button data-over="look">판 보기</button></div></div>`;
  }
};
$("over").onclick = e => { const x = e.target.dataset.over; if (x) { $("over").hidden = true; looked = true; } if (x === "again") $("start").click(); if (x === "menu") $("menu").click(); };

const choices = () => {                       // 지금 골라야 하는 선택지: [값, 제목, 설명, 무늬]
  if (V.legal.some(a => a[0] === "pick")) return V.legal.filter(a => a[0] === "pick").map(a => [a, ...V.info["pick:" + a[1]]]);
  if (sel?.stage !== "choice") return null;
  const seen = new Map();
  for (const a of sel.cand) { const c = choice(a); if (!seen.has(c)) seen.set(c, c === "attack" ? [c, "공격하기", "대상을 골라 공격합니다."] : [c, ...V.info[`${a[0]}:${a[1]}:${c}`]]); }
  return [...seen.values()];
};
const drawAsk = () => {
  const box = $("ask"); let html = "";
  if (V.mull) html = `<h2>${V.first ? "선공이에요" : "후공이에요"}</h2><p>바꿀 카드를 누르세요. 고른 카드는 다른 카드로 바뀝니다.</p><div class="opts">${V.hand.map((c, i) => `<button class="opt${picked.has(i) ? " x" : ""}" data-m="${i}" aria-pressed="${picked.has(i)}"><div class="pic" ${icon(kindOf(c))}</div><b>(${esc(c.cost)}) ${esc(c.name)}${c.kind === "minion" || c.kind === "weapon" ? ` ${c.atk}/${c.hp}` : ""}</b><span>${esc(c.text)}</span>${picked.has(i) ? "<b>바꾸기</b>" : ""}</button>`).join("")}</div><p><button class="main" data-m="ok">${picked.size ? picked.size + "장 바꾸고 시작" : "그대로 시작"}</button></p>`;
  else {
    const c = busy ? null : choices();
    if (c) html = `<h2>하나를 고르세요</h2><div class="opts">${c.map((x, i) => `<button class="opt" data-c="${i}"><b>${esc(x[1])}</b><span>${esc(x[2])}</span></button>`).join("")}</div><p class="row" style="justify-content:center"><button data-c="peek">전장 보기</button>${sel ? '<button data-c="no">취소</button>' : ""}</p>`;
    else peek = false;
  }
  box.innerHTML = html && `<div class="box">${html}</div>`; box.hidden = !html || peek; $("peek").hidden = !(html && peek);
};
$("peek").onclick = () => { peek = false; drawAsk(); };
$("ask").onclick = async e => {
  const b = e.target.closest("button"); if (!b || busy) return;
  const { m, c } = b.dataset;
  if (m === "ok") { busy = true; try { set(await call("mulligan", [...picked])); } finally { busy = false; draw(); } return next(); }
  if (m) { picked.has(+m) ? picked.delete(+m) : picked.add(+m); return drawAsk(); }
  if (c === "peek") { peek = true; return drawAsk(); }
  if (c === "no") { sel = null; return draw(); }
  if (c) { const v = choices()[+c][0]; if (Array.isArray(v)) return play(v); sel.cand = sel.cand.filter(a => choice(a) === v); sel.chosen = true; advance(); }
};
const drawTips = () => {
  $("hint").textContent = hintOn ? "추천수 켬" : "추천수 끔"; $("hint").setAttribute("aria-pressed", hintOn);
  $("tips").innerHTML = !hintOn ? `<h2>추천수</h2><p class="dim" style="margin:6px 0">꺼져 있어요. 켜면 AI가 보는 좋은 수와 승률을 알려 줘요.</p>` : V.turn || V.mull || V.over ? `<h2>추천수</h2><p class="dim" style="margin:6px 0">내 턴에 나와요.</p>` :
    !tips ? `<h2>추천수</h2><p class="dim" style="margin:6px 0">${brainOK ? "계산하고 있어요" : "AI를 불러오고 있어요"}</p>` :
    `<h2>추천수 <span class="dim small">${tips.more ? "계산 중" : "완료"}</span></h2>${tips.kill.length ? `<div class="kill">이번 턴에 이길 수 있어요\n${esc(tips.kill.map((t, i) => `${i + 1}. ${t}`).join("\n"))}</div>` : tips.rows.map(r => `<div class="tip"><span>${esc(r.text)}</span><b>${Math.round(r.rate * 100)}%</b><div><i style="width:${Math.max(2, Math.min(100, r.rate * 100))}%"></i></div></div>`).join("")}${tips.close && !tips.kill.length ? '<p class="dim small" style="margin:6px 0">1, 2번의 차이는 작아요.</p>' : ""}`;
  if (hintOn && tips?.rows[0] && !V.turn && !busy && !sel && innerWidth < 900) say(tips.kill.length ? "이번 턴에 이길 수 있어요! " + tips.kill[0] : `추천: ${tips.rows[0].text} (${Math.round(tips.rows[0].rate * 100)}%)`);
};
$("hint").onclick = () => { hintOn = !hintOn; keep.set("hint", hintOn); say(""); if (!hintOn && V.turn === 0) hush(); drawTips(); if (hintOn && !tips) think(); };
$("logBtn").onclick = () => $("panel").classList.add("open");
$("shut").onclick = () => $("panel").classList.remove("open");

// ---- 고르고 내기 ----
const choice = a => a[0] === "cthun" ? a[2][0] : a[0] === "play" && a[3] && typeof a[3][0] === "string" ? a[3][0] : a[0] === "attack" ? "attack" : null;
const target = a => a[0] === "attack" ? [1, a[2]] : a[0] === "power" || a[0] === "power2" ? a[1] : a[0] === "use" ? a[2] : a[0] === "cthun" ? a[2][1] || null : a[0] === "play" && a[3] ? typeof a[3][0] === "string" ? a[3][1] || null : a[3] : null;
const candidates = k => {
  const [t, a, b] = k.split(":");
  if (t === "h") return V.legal.filter(x => x[0] === "play" && x[1] === +a);
  if (t === "power" || t === "power2") return V.legal.filter(x => x[0] === t);
  if (t === "u" && a === "0") return V.legal.filter(x => ["attack", "use", "cthun"].includes(x[0]) && x[1] === +b);
  return [];
};
const start = k => {
  const cand = candidates(k), i = +k.split(":")[1], swap = k[0] === "h" && V.legal.find(a => a[0] === "prepare" && a[1] === i);
  inform(k, swap);
  if (!cand.length) {
    const why = k[0] === "h" ? V.hand[i]?.why : k === "power" ? V.p[0].power.why : k.startsWith("u:0:") ? V.p[0].board[+k.split(":")[2]]?.why : "";
    if (why && V.turn === 0 && !swap) say(why);
    sel = null; return false;
  }
  sel = { src: k, cand }; advance(true); return !!sel;
};
const advance = first => {                    // 남은 결정: 놓을 자리 → 선택지 → 대상 → 확인
  const c = sel.cand, card = sel.src[0] === "h" && V.hand[+sel.src.slice(2)];
  if (card && ["minion", "location"].includes(card.kind) && !sel.put) { sel.stage = "slot"; say("놓을 자리를 고르세요"); return draw(); }
  if (!sel.chosen && c.some(a => choice(a) && choice(a) !== "attack")) { sel.stage = "choice"; return draw(); }
  const direct = !card && c.find(a => !target(a));
  if (!direct && c.some(target)) { sel.cand = c.filter(target); sel.stage = "aim"; say("대상을 고르세요"); return draw(); }
  if (card && first) { sel.stage = "field"; say("전장을 누르거나 한 번 더 누르면 내요"); return draw(); }
  play(direct || c[0]);
};
const slotAt = x => [...$("b0").querySelectorAll(".u")].filter(u => { const r = u.getBoundingClientRect(); return r.left + r.width / 2 < x; }).length;
const tap = (k, x, dropped) => {              // 누르거나 끌어다 놓은 곳
  if (busy || !V || V.turn || V.over || V.mull) return k && inform(k);
  if (V.legal.some(a => a[0] === "pick")) return;
  const area = k && (k === "field" || k[0] === "u" || k.startsWith("slot"));
  if (sel) {
    const s = sel.stage;
    if (s === "aim" && k?.[0] === "u") { const hit = sel.cand.filter(a => keyOf(target(a)) === k); if (hit.length) return play(hit[0]); }
    if (s === "slot" && area) { const at = k.startsWith("slot") ? +k.slice(5) : slotAt(x); sel.cand = sel.cand.filter(a => a[2] === at); sel.put = true; if (sel.cand.length) return advance(); }
    if (s === "field" && (area || k === sel.src && !dropped)) { return play(sel.cand[0]); }
    const was = sel.src; sel = null; say("");
    if (k && k !== was && !dropped && k !== "field" && start(k)) return;
    return draw();
  }
  if (k && k !== "field" && !start(k)) draw();
};
const inform = (k, swap) => { const t = infos[k]; if (!t) return; $("info").innerHTML = (swap ? `<button data-swap="${swap[1]}">${esc(V.hand[swap[1]].swap || "준비")}</button>` : "") + esc(t); $("info").scrollTop = 0; };
$("info").onclick = e => { const i = e.target.dataset.swap; if (i !== undefined && !busy) play(["prepare", +i]); };
$("end").onclick = () => { if (!busy && V.turn === 0) play(["end"]); };

// 끌기: 놓은 곳에서 손을 떼면 누른 것과 같다
const keyAt = (x, y) => document.elementFromPoint(x, y)?.closest("[data-k]")?.dataset.k;
const spot = k => { const e = document.querySelector(`[data-k="${CSS.escape(k)}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const arrow = (a, b, color = "#ff6b57") => {
  if (!a) return $("arrow").innerHTML = "";
  const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 30, t = Math.atan2(b[1] - my, b[0] - mx), w = d => `${b[0] - 22 * Math.cos(t + d)} ${b[1] - 22 * Math.sin(t + d)}`;
  $("arrow").innerHTML = `<path d="M${a} Q${mx} ${my} ${b}" fill="none" stroke="#190e1c" stroke-width="11"/><path d="M${a} Q${mx} ${my} ${b}" fill="none" stroke="${color}" stroke-width="6"/><path d="M${b} L${w(.5)} L${w(-.5)}Z" fill="${color}"/>`;
};
$("table").addEventListener("pointerdown", e => {
  if (e.button || e.target.closest("button,#ask,#over,#info")) return;
  const k = e.target.closest("[data-k]")?.dataset.k; drag = { k, id: e.pointerId, x: e.clientX, y: e.clientY, on: false };
  try { $("table").setPointerCapture(e.pointerId); } catch {}
});
addEventListener("pointermove", e => {
  if (drag && e.pointerId !== drag.id) return;
  if (!drag) { if (e.pointerType === "mouse" && !sel) { const k = e.target.closest?.("[data-k]")?.dataset.k; if (k && k !== hovered) { hovered = k; if (infos[k]) inform(k, V?.turn === 0 && k[0] === "h" && V.legal.find(a => a[0] === "prepare" && a[1] === +k.slice(2))); } } return; }
  if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) {
    drag.on = true;
    if (drag.k && drag.k !== "field" && !busy && V && !V.turn && !V.over && !V.mull && sel?.src !== drag.k) { sel = null; if (!start(drag.k)) draw(); }
    if (!sel || sel.src !== drag.k || sel.stage === "choice") drag.dead = true;
  }
  if (!drag.on || drag.dead || !sel) return;
  const k = keyAt(e.clientX, e.clientY);
  if (sel.stage === "aim") arrow(spot(sel.src), [e.clientX, e.clientY], sel.cand.some(a => keyOf(target(a)) === k) ? "#b9f24a" : "#ff6b57");
  else { const g = $("ghost"); if (g.hidden) { g.hidden = false; g.innerHTML = `<div class="c go" style="width:92px;height:128px">${cardBody(V.hand[+sel.src.slice(2)])}</div>`; } g.style.left = e.clientX + "px"; g.style.top = e.clientY + "px"; }
});
let hovered = null;
const drop = e => {
  if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; arrow(); $("ghost").hidden = true;
  if (e.type === "pointercancel") { if (d.on) { sel = null; draw(); } return; }
  if (d.dead) return draw();
  tap(keyAt(e.clientX, e.clientY), e.clientX, d.on);
};
addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
addEventListener("contextmenu", e => { if (sel) { e.preventDefault(); sel = null; say(""); draw(); } });
addEventListener("keydown", e => { if (e.key === "Escape" && sel) { sel = null; say(""); draw(); } });

// ---- 진행 ----
const set = v => { V = v; sel = null; keep.set("save", v.over ? null : { src: v.src }); draw(); };
const think = () => { tips = null; if (!hintOn || !brainOK || V.turn || V.over || V.mull || $("game").hidden) return; const id = game; ask(4500, true, m => { if (m.error) return console.error(m.error); if (id === game) { tips = m; drawTips(); } }); };
const play = async a => {
  if (busy) return; busy = true; hush(); const id = game, foeMove = V.turn === 1; sel = null; tips = null; arrow(); say("");
  try {
    const was = {}; document.querySelectorAll('[data-k^="u:"]').forEach(e => { const r = e.getBoundingClientRect(); was[e.dataset.k] = [r.left + r.width / 2, r.top + r.height / 2]; });
    const { ev, view } = await call("act", a);
    if (id !== game) return;
    if (!ev) return set(view);
    const o = ev.who, from = was[`u:${o}:${["attack", "use", "cthun"].includes(a[0]) ? a[1] : -1}`], t = a[0] === "attack" ? [1 - o, a[2]] : target(a);
    if (foeMove && a[0] !== "end") {
      say("상대: " + ev.text);
      if (ev.card) $("shown").innerHTML = `<div class="c">${cardBody(ev.card)}</div>`;
      if (t && from && was[keyOf(t)]) arrow(from, was[keyOf(t)]);
      await wait(ev.card ? 1000 : 600);
      if (id !== game) return;
    }
    arrow(); $("shown").innerHTML = ""; set(view);
    for (const f of ev.fx) {
      const at = f.dead ? was[keyOf(f.at)] : spot(keyOf(f.at)); if (!at) continue;
      const d = document.createElement("div"); d.className = "f"; d.textContent = f.dead ? "✕" : (f.d > 0 ? "+" : "") + f.d; d.style.cssText = `left:${at[0]}px;top:${at[1]}px;color:${f.d > 0 ? "#b9f24a" : "#ff8d7d"}`;
      document.body.append(d); setTimeout(() => d.remove(), 1000);
    }
    if (foeMove && ev.fx.length) await wait(350);
  } catch (e) { fail(e.message); } finally { if (id === game) { busy = false; draw(); } }
  if (id === game) next();
};
const next = async () => {                    // 상대 차례면 상대가 두고, 내 차례면 추천수를 센다
  if (!V || V.over || V.mull || busy || $("game").hidden) return;
  if (V.turn === 0) return think();
  const id = game;
  if (V.only) return play(V.only);
  say(brainOK ? "상대가 생각하고 있어요" : "상대 AI를 불러오고 있어요");
  while (!brainOK) { await wait(200); if (id !== game) return; }
  ask(+$("level").value, false, async m => { if (id !== game || V.turn === 0 || m.more) return; onAdvice = null; if (m.error) console.error(m.error); play(m.best || await call("any_move")); });
};

rule = spawn(async m => {
  const d = await call("decks"); decks = d.decks.concat(keep.get("decks", [])); colors = d.colors;
  const pair = keep.get("pair", []); mine = Math.max(0, decks.findIndex(x => x.name === pair[0])); foe = decks.findIndex(x => x.name === pair[1]); if (foe < 0) foe = 1;
  $("netInfo").textContent = `스스로 ${m.games.toLocaleString("ko")}판을 두며 배웠어요.`;
  drawDecks();
  brain = spawn(() => { brainOK = true; if (V?.turn === 0) think(); drawTipsSafe(); });
  const save = keep.get("save");
  if (save) try { set(await call("restore", save.src)); show("game"); say("하던 판을 이어서 해요"); return next(); } catch (e) { console.error(e); keep.set("save", null); V = null; }
  show("pick");
}, x => $("bar").firstElementChild.style.width = x * 100 + "%");
const drawTipsSafe = () => V && drawTips();
}
