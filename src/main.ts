import { danger } from "./render/danger";
import { sidearm } from "./render/sidearm";
import { cabin } from "./render/cabin";
import { actors } from "./render/actors";
import { Game } from "./simulation/game";
import { letters, hz, gear } from "./config/rules";
const canvas = document.querySelector("canvas")!,
  ui = document.querySelector("main")!;
const view = cabin(canvas),
  models = actors(view),
  prop = sidearm(view);
const keys = new Set<string>();
document.addEventListener("keydown", (e) => {
  if (playing && locked() && game.roam && !e.ctrlKey && !e.metaKey && !e.altKey)
    keys.add(e.code);
});
document.addEventListener("keyup", (e) => keys.delete(e.code));
const axis = (pos: string, neg: string) =>
  Number(keys.has(pos)) - Number(keys.has(neg));
let game = new Game(),
  right = false,
  left = false,
  start = 0,
  playing = false;
function locked() {
  return document.pointerLockElement === canvas;
}
document.onmousemove = (e) => {
  if (locked() && playing) {
    const r = view.camera.rotation;
    r.y += e.movementX * 0.003 * sensitivity;
    r.x = Math.max(-1, Math.min(1, r.x + e.movementY * 0.003 * sensitivity));
  }
};
canvas.oncontextmenu = (e) => {
  if (locked()) e.preventDefault();
};
canvas.onmousedown = (e) => {
  if (!locked()) return;
  if (e.button === 2) right = true;
  if (e.button === 0 && !right) {
    left = true;
    view.camera.getViewMatrix(true);
    game.shoot(models.pick(game.weapon === 2));
  }
};
document.onmouseup = (e) => {
  if (e.button === 2) {
    right = false;
    game.cancelRepair();
  }
  if (e.button === 0) left = false;
};

import {
  save,
  read,
  record,
  ranked,
  backup,
  restore,
  warning,
} from "./persistence/records";
import { channel, standings, place } from "./leaderboard/display";
let runId = "",
  alias = "AAA";
const admin = new URLSearchParams(location.search).has("operator");
function initials() {
  activity = performance.now();
  ui.innerHTML =
    '<article><small>Three initials · local leaderboard</small><div class="initials">' +
    [...alias]
      .map(
        (l, i) =>
          "<div>" +
          button("up" + i, "▲") +
          "<h2>" +
          l +
          "</h2>" +
          button("dn" + i, "▼") +
          "</div>",
      )
      .join("") +
    "</div>" +
    button("save", "Save score") +
    (admin ? button("challenge", "Developer run") : "") +
    button("home", "Cancel") +
    "</article>";
}
import { sprintOptions, sprintSeconds } from "./config/rules";
import { Visit, exportTurns, nominate } from "./persistence/booth";
const visit = new Visit();
let personal = 0;
const seconds = sprintSeconds(
  new URLSearchParams(location.search).get("seconds"),
);
function finishVisit() {
  if (visit.finish(game, performance.now()) === false)
    console.warn("Timing storage unavailable");
}
window.addEventListener("pagehide", finishVisit);
import { sound, unlock } from "./audio/effects";
function option(key: string, fallback: number) {
  try {
    const s = localStorage.getItem("htn:" + key);
    return s !== null && Number.isFinite(+s)
      ? Math.max(0, Math.min(2, +s))
      : fallback;
  } catch {
    return fallback;
  }
}
let sensitivity = Math.max(0.25, option("look", 1)),
  volume = option("volume", 0.5),
  lastHud = "",
  feedback = "",
  until = 0;
function settings() {
  activity = performance.now();
  ui.className = "panel";
  ui.innerHTML =
    '<article><small>Mouse & audio</small><p>Look sensitivity <input id="look" type="range" min="0.25" max="2" step=".05" value="' +
    sensitivity +
    '"></p><p>Volume <input id="volume" type="range" min="0" max="1" step=".05" value="' +
    volume +
    '"></p>' +
    button("home", "Done") +
    "</article>";
}
ui.onchange = (e) => {
  const el = e.target as HTMLSelectElement;
  if (el.id === "seconds") {
    const url = new URL(location.href);
    url.searchParams.set("seconds", el.value);
    location.assign(url);
  }
};
ui.oninput = (e) => {
  if ((e.target as HTMLElement).id === "seconds") return;
  activity = performance.now();
  const input = e.target as HTMLInputElement;
  if (input.id === "look") sensitivity = +input.value;
  else volume = +input.value;
  try {
    localStorage.setItem("htn:" + input.id, input.value);
  } catch {
    return;
  }
};
function effects() {
  feedback = "";
  until = 0;
  lastHud = "";
  game.signal = (event, w) => {
    const pan =
      w === undefined
        ? 0
        : Math.sin((w * Math.PI) / 2 - view.camera.rotation.y);
    if (!interrupted) sound(event, pan, volume);
    if (event === "fire") {
      prop.fire(game.tick);
      return;
    }
    feedback = {
      kill: "✦",
      hit: "×",
      break: "! " + letters[w ?? 0],
      repair: "✓",
      damage: "− HP",
      upgrade: "◆",
    }[event];
    until = game.tick + (event === "break" || event === "damage" ? 32 : 12);
  };
}
let roam = new URLSearchParams(location.search).has("roam"),
  endless = false,
  interrupted = 0,
  activity = 0;
const clock = (ticks: number) =>
  Math.floor(ticks / hz / 60) +
  ":" +
  String(Math.floor(ticks / hz) % 60).padStart(2, "0");
const button = (id: string, label: string) =>
  '<button id="' + id + '">' + label + "</button>";
const mode = () => (roam ? "Free Move" : endless ? "Endless" : "Event Sprint");
function home(message = "") {
  finishVisit();
  personal = 0;
  runId = "";
  activity = 0;
  playing = false;
  interrupted = 0;
  keys.clear();
  prop.hide();
  view.camera.position.set(0, 1.65, 0);
  view.camera.rotation.set(0, -0.29, 0);
  models.sync(new Game());
  ui.className = "home";
  ui.innerHTML = `<header><strong>◈ &nbsp; HTN &nbsp; / &nbsp; ARCADE</strong><span>● &nbsp; Alpha — Work in Progress</span></header>
<section><small>◆ &nbsp; NIGHT WATCH &nbsp; / &nbsp; ${mode()}</small>
<h1>HOLD THE<br><em>NIGHT</em></h1>
<p>${endless ? "How long can you survive?" : (roam ? 170 : seconds) + " seconds. Four windows. One record."}</p>
${button("start", roam ? "Start Free Move" : endless ? "Start Endless" : "Start Sprint")} ${button("mode", roam ? "Event Sprint" : endless ? "Event Sprint" : "Endless")}
${roam ? '<p class="move">W A S D &nbsp; · &nbsp; Move around the cabin</p>' : '<div class="move">' + button("roam", "Free Move · WASD ▶") + "</div>"}
<p class="note">${message}</p>
<div class="keys"><b>◧</b> Left click · Fire &nbsp;&nbsp; <b>◨</b> Hold right · Place wood</div></section>
<aside>${standings(endless, false, roam, seconds)}</aside><footer><a href="${import.meta.env.BASE_URL}leaderboard${import.meta.env.BASE_URL === "/" ? "" : "/"}${roam ? "?roam" : endless ? "?endless" : "?seconds=" + seconds}" target="_blank" rel="noopener">↗ Live board</a><div>${button("settings", "Settings")} ${admin ? button("export", "Scores") + button("import", "Import") + button("times", "Times") + '<select aria-label="Sprint duration" id="seconds">' + sprintOptions.map((s) => "<option " + (s === seconds ? "selected" : "") + ' value="' + s + '">' + s + " s</option>").join("") + "</select>" : ""}</div></footer>`;
}
async function capture() {
  try {
    unlock();
    await canvas.requestPointerLock();
  } catch {
    if (!playing) home("Click again to allow mouse capture.");
  }
}
function hud() {
  lastHud = "";
  ui.className = "hud";
  ui.innerHTML =
    '<header></header><div id="warning"></div><div id="bearing" hidden></div><div id="reticle">+</div><div id="alert"></div><footer></footer>';
}
function update() {
  const g = game,
    w = view.aim();
  const mark = g.tick < until ? feedback : "+";
  const nearest = danger(g, view.camera.rotation.y);
  const ring = ui.querySelector<HTMLElement>("#bearing")!;
  ring.hidden = !nearest;
  if (nearest) {
    ring.style.transform = "rotate(" + nearest.angle + "rad)";
    ring.classList.toggle("critical", nearest.priority === 3);
  }
  const threat = nearest ? nearest.label + " · " + letters[nearest.wall] : "";
  const signature = [
    threat,
    g.wave,
    Math.floor(g.tick / 60),
    g.score,
    g.combo,
    g.hp,
    g.ammo,
    Math.ceil(g.reload / 6),
    g.fix,
    g.progress,
    g.crate,
    w,
    ...g.boards,
    g.active.length,
    g.serial,
    mark,
  ].join("/");
  if (signature === lastHud) return;
  lastHud = signature;
  ui.classList.toggle("wounded", g.hp <= 30);
  ui.style.setProperty("--hp", g.hp + "%");
  ui.style.setProperty("--ammo", (100 * g.ammo) / gear[g.weapon].ammo + "%");
  const reticle = ui.querySelector<HTMLElement>("#reticle")!;
  const warning = mark.startsWith("!") || mark === "− HP";
  const duplicate = nearest && mark === "! " + letters[nearest.wall];
  ui.querySelector("#warning")!.textContent = [
    threat,
    warning && !duplicate ? mark : "",
  ]
    .filter(Boolean)
    .join("   /   ");
  reticle.textContent = warning ? "+" : mark;
  reticle.style.color = mark === "+" ? "white" : "#ffad45";
  const label =
    g.tick < 5 * hz
      ? "GET READY"
      : !endless && g.tick % (g.limit / 5) < 5 * hz
        ? "NEXT WAVE " +
          g.wave +
          " · " +
          Math.ceil((5 * hz - (g.tick % (g.limit / 5))) / hz) +
          "s"
        : "WAVE " + g.wave;
  ui.querySelector("header")!.innerHTML =
    "<strong>" +
    (roam ? "WASD · " : "") +
    label +
    "</strong><time>" +
    clock(endless ? g.tick : g.limit - g.tick + hz - 1) +
    "</time><strong>" +
    g.score +
    " PTS" +
    (g.combo > 1 ? " &nbsp; ×" + g.combo : "") +
    "</strong>";
  ui.querySelector("footer")!.innerHTML =
    "<strong>♥ " +
    g.hp +
    "</strong><div>" +
    g.boards
      .map(
        (n, i) =>
          '<span class="' +
          (i === w ? "focus " : "") +
          (n < 3 ? "danger" : "") +
          (nearest?.wall === i ? " threatened" : "") +
          '">' +
          letters[i] +
          " " +
          (n ? "▮".repeat(n) + "·".repeat(3 - n) : "OPEN") +
          (g.active.some((e) => e.wall === i) ? " !" : "") +
          "</span>",
      )
      .join("") +
    "</div><strong>" +
    gear[g.weapon].name +
    " · " +
    g.ammo +
    "</strong>";
  ui.querySelector("#alert")!.textContent = g.reload
    ? "RELOADING · " + (g.reload / hz).toFixed(1) + "s"
    : g.fix >= 0
      ? "REPAIR · PLACING WOOD " + Math.floor((g.progress * 100) / hz) + "%"
      : g.crate >= 0
        ? "SHOOT GOLD BOX · " +
          letters[g.crate] +
          " / " +
          (gear[g.reward]?.name ?? "+25 HP")
        : w >= 0
          ? "WINDOW " +
            letters[w] +
            (g.boards[w] < 3 ? " · HOLD RIGHT TO PLACE WOOD" : " · 3/3")
          : "";
}
function results() {
  const g = game;
  runId = visit.id;
  personal = Math.max(personal, g.score);
  alias = "AAA";
  const rows = ranked(read(), endless, roam, seconds);
  activity = performance.now();
  ui.className = "panel";
  ui.innerHTML = `<article><small>${mode()} / ${g.status === "won" ? "SURVIVED" : "OVERRUN"}</small><h2>${g.score} PTS</h2>
<div class="stats">${Object.entries({
    Wave: g.wave,
    Kills: g.kills,
    Headshots: g.heads,
    Aim: g.shots ? g.accuracy.toFixed(1) + "%" : "N/A",
    Reaction: g.reaction,
    Awareness: g.awareness,
    Attended: g.responses.length + "/" + g.incidents,
    Combo: g.bestCombo,
    Time: clock(g.tick),
    Damage: g.damage,
    Repairs: g.repairs,
    Cleared: g.cleared,
  })
    .map(([k, v]) => "<div>" + k + "<strong>" + v + "</strong></div>")
    .join("")}</div>
<p>Personal best (this visit) ${personal} · Local record ${rows[0]?.score ?? "—"} · Place #${place(rows, record(g, runId, alias))}</p>${button("enter", "Enter initials")}${button("home", "Skip")}</article>`;
}
ui.onclick = (e) => {
  const id = (e.target as HTMLElement).closest("button")?.id;
  if (id === "settings") settings();
  if (id === "export") backup();
  if (id === "times") exportTurns();
  if (id === "import")
    restore(() => {
      channel?.postMessage("refresh");
      if (ui.classList.contains("home")) home();
    });
  if (id === "enter") initials();
  if (id && /^(up|dn)[012]$/.test(id)) {
    const i = Number(id[2]),
      a = [...alias];
    a[i] = String.fromCharCode(
      65 + ((a[i].charCodeAt(0) - 65 + (id.startsWith("up") ? 1 : 25)) % 26),
    );
    alias = a.join("");
    initials();
  }
  if ((id === "save" || (admin && id === "challenge")) && runId) {
    if (
      id === "challenge" &&
      !confirm(
        "Confirm that this is an authentic developer playtest and set this run as the local challenge?",
      )
    )
      return;
    const r = record(game, runId, alias);
    save(r);
    visit.saved = true;
    const challengeFailed = id === "challenge" && (!!warning || !nominate(r));
    runId = "";
    channel?.postMessage("refresh");
    void navigator.storage?.persist?.().catch(() => false);
    activity = performance.now();
    ui.innerHTML =
      "<article><small>" +
      alias +
      " · #" +
      place(ranked(read(), endless, roam, seconds), r) +
      " · " +
      ((warning || "Saved") +
        (challengeFailed ? " · Challenge unavailable" : "")) +
      "</small><h2>" +
      game.score +
      " PTS</h2>" +
      standings(endless, false, roam, seconds) +
      button("start", "Play again") +
      button("home", "Lobby") +
      "</article>";
  }
  if (id === "start" || id === "resume") void capture();
  if (id === "roam") {
    roam = true;
    endless = false;
    void capture();
  }
  if (id === "mode") {
    endless = !roam && !endless;
    roam = false;
    home();
  }
  if (id === "exit") game.status = "abandoned";
  if (id === "home" || id === "exit") home();
};
function clearInput() {
  keys.clear();
  right = left = false;
  game.cancelRepair();
}
document.onpointerlockchange = () => {
  clearInput();
  if (locked()) {
    if (!playing) {
      finishVisit();
      game = new Game(endless, roam, seconds);
      prop.hide();
      view.camera.position.set(0, 1.65, 0);
      effects();
      start = performance.now();
      visit.begin(start);
      playing = true;
      view.camera.rotation.setAll(0);
    }
    interrupted = 0;
    activity = 0;
    hud();
  } else if (playing) {
    interrupted = performance.now();
    ui.className = "panel";
    ui.innerHTML =
      "<article><small>Clock running · return within 20s</small><br>" +
      button("resume", "Resume") +
      button("exit", "Abandon") +
      "</article>";
  }
};
window.addEventListener("blur", () => {
  clearInput();
  if (locked()) document.exitPointerLock();
});
canvas.addEventListener("webglcontextlost", () => {
  game.status = "abandoned";
  finishVisit();
  playing = false;
  activity = 0;
  if (locked()) document.exitPointerLock();
  ui.className = "panel";
  ui.innerHTML =
    '<article>Graphics interrupted. <a href="./">Reload</a></article>';
});
home();
view.engine.runRenderLoop(() => {
  const now = performance.now();
  if (activity && now - activity > 25000) home();
  if (playing) {
    const target = Math.floor(((now - start) * hz) / 1000);
    if (
      (interrupted && now - interrupted > 20000) ||
      target - game.tick > hz * 21
    ) {
      game.status = "abandoned";
      if (locked()) document.exitPointerLock();
      home("Run abandoned");
      return;
    }
    while (game.tick < target && game.status === "live") {
      game.step(
        right ? view.aim() : -1,
        axis("KeyD", "KeyA"),
        axis("KeyW", "KeyS"),
        view.camera.rotation.y,
      );
      view.camera.position.x = game.playerX;
      view.camera.position.z = game.playerZ;
      if (left && game.weapon === 1 && game.cool <= 0 && !game.reload)
        game.shoot(models.pick());
    }
    models.sync(game);
    prop.sync(game);
    if (game.status !== "live") {
      prop.hide();
      playing = false;
      if (locked()) document.exitPointerLock();
      if (interrupted) {
        game.status = "abandoned";
        home("Run abandoned");
      } else results();
    } else if (!interrupted) update();
  }
  view.scene.render();
});
