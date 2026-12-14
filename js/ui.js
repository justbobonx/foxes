/** HUD, overlays, and DOM wiring. Game keeps board state. */

const HUD_TOP_MIN = 52;
const HUD_BOT_MIN = 56;
const SHARE_TEXT = "SHARE";
const COPIED_TEXT = "link copied";
const COPIED_MS = 1500;
const QUICK_DASH = "--";

function iconFor(feature) {
  const sz = feature.size | 0 || 1;
  if (feature.type === "pond") {
    if (sz >= 3) return { src: "images/pond_lg.png", w: 48, h: 32 };
    return { src: "images/pond.png", w: 32, h: 32 };
  }
  if (feature.type === "river") {
    if (sz === 2) return { src: "images/stream-lg.png", w: 42, h: 32 };
    return { src: "images/stream.png", w: 32, h: 32 };
  }
  if (feature.type === "trees") {
    if (sz >= 5) return { src: "images/trees_lg.png", w: 59, h: 32 };
    if (sz >= 3) return { src: "images/trees_md.png", w: 45, h: 32 };
    return { src: "images/trees.png", w: 32, h: 32 };
  }
  const spec = FEATURE_CATALOG[feature.type];
  return { src: (spec && spec.icon) || Ui.UNKNOWN_ICON, w: 32, h: 32 };
}

function Ui() {
  this.canvas = document.getElementById("board");
  this.ctx = this.canvas.getContext("2d");
  this.elOs = document.getElementById("os-count");
  this.elStars = document.getElementById("score-stars");
  this.elScore = document.getElementById("score-level");
  this.elHud = document.getElementById("hud");
  this.elHudBottom = document.getElementById("hud-bottom");
  this.elWinScore = document.getElementById("win-score");
  this.elWinTime = document.getElementById("win-time");
  this.elWinHints = document.getElementById("win-hints");
  this.btnMenu = document.getElementById("btn-menu");
  this.btnReset = document.getElementById("btn-reset");
  this.btnClear = document.getElementById("btn-clear");
  this.btnGiveUp = document.getElementById("btn-give-up");
  this.btnShare = document.getElementById("btn-share");
  this.btnCheck = document.getElementById("btn-check");
  this.btnWhy = document.getElementById("btn-why");
  this.btnStart = document.getElementById("btn-start");
  this.btnStartQuick = document.getElementById("btn-start-quick");
  this.elStartUrlRow = document.getElementById("start-url-row");
  this.btnStartUrl = document.getElementById("btn-start-url");
  this.btnStartUrlClear = document.getElementById("btn-start-url-clear");
  this.btnHelp = document.getElementById("btn-help");
  this.elStart = document.getElementById("start-screen");
  this.elMenu = document.getElementById("menu-screen");
  this.elWin = document.getElementById("win-screen");
  this.btnWinNew = document.getElementById("btn-win-new");
  this.btnWinShare = document.getElementById("btn-win-share");
  this.elPlan = document.getElementById("plan-screen");
  this.elPlanRow = document.getElementById("plan-row");
  this.btnPlanBack = document.getElementById("btn-plan-back");
  this.elStory = document.getElementById("story-screen");
  this.elStorySlot = document.getElementById("story-slot");
  this.elFind = document.getElementById("find-screen");
  this.elFindFoxes = document.getElementById("find-foxes");
  this.elFindPath = document.getElementById("find-path");
  this.onPlanPick = null;
  this.onStoryContinue = null;
}

Ui.UNKNOWN_ICON = "images/unknown.png";

// Clock text for a span of time: hours only once there are any, then minutes and seconds.
Ui.clockText = function (ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const s = total % 60;
  const m = Math.floor(total / 60) % 60;
  const h = Math.floor(total / 3600);
  const pad = function (n) {
    return (n < 10 ? "0" : "") + n;
  };
  return h ? h + ":" + pad(m) + ":" + pad(s) : m + ":" + pad(s);
};

Ui.prototype.winOpen = function () {
  return !!(this.elWin && !this.elWin.hidden);
};

Ui.prototype.planOpen = function () {
  return !!(this.elPlan && !this.elPlan.hidden);
};

Ui.prototype.storyOpen = function () {
  return !!(this.elStory && !this.elStory.hidden);
};

Ui.prototype.menuOpen = function () {
  return !!(this.elMenu && !this.elMenu.hidden);
};

Ui.prototype.hideWin = function () {
  if (this.elWin) this.elWin.hidden = true;
};

Ui.prototype.showWin = function () {
  if (this.elWin) this.elWin.hidden = false;
};

Ui.prototype.hideMenu = function () {
  if (this.elMenu) this.elMenu.hidden = true;
};

Ui.prototype.showMenu = function () {
  if (this.elMenu) this.elMenu.hidden = false;
};

Ui.prototype.hideStart = function () {
  if (this.elStart) this.elStart.hidden = true;
  TitleField.stop();
};

Ui.prototype.showStart = function () {
  if (this.elStart) this.elStart.hidden = false;
  TitleField.start(document.getElementById("title-field"));
};

Ui.prototype.showPlan = function () {
  if (this.elPlan) this.elPlan.hidden = false;
};

Ui.prototype.hidePlan = function () {
  if (!this.elPlan || this.elPlan.hidden) return false;
  this.elPlan.hidden = true;
  return true;
};

Ui.prototype.showStory = function () {
  if (this.elStory) this.elStory.hidden = false;
};

Ui.prototype.hideStory = function () {
  if (!this.elStory || this.elStory.hidden) return false;
  this.elStory.hidden = true;
  return true;
};

Ui.prototype.findOpen = function () {
  return !!(this.elFind && !this.elFind.hidden);
};

Ui.prototype.showFind = function () {
  if (this.elFind) this.elFind.hidden = false;
};

Ui.prototype.showWhy = function () {
  if (this.btnWhy) this.btnWhy.hidden = false;
};

Ui.prototype.hideWhy = function () {
  if (this.btnWhy) this.btnWhy.hidden = true;
};

Ui.prototype.hideFind = function () {
  if (this.elFind) this.elFind.hidden = true;
  if (this.elFindFoxes) this.elFindFoxes.innerHTML = "";
  if (this.elFindPath) this.elFindPath.textContent = "";
};

Ui.prototype.setFindFoxes = function (count) {
  if (!this.elFindFoxes) return;
  const want = count | 0;
  let have = this.elFindFoxes.childNodes.length;
  while (have < want) {
    const img = document.createElement("img");
    img.src = "images/fox.png";
    img.width = TILE;
    img.height = TILE;
    img.alt = "";
    this.elFindFoxes.appendChild(img);
    have++;
  }
};

Ui.prototype.setFindPath = function (path) {
  if (this.elFindPath) this.elFindPath.textContent = path || "";
};

Ui.prototype.hudPad = function () {
  function barHeight(el, fallback) {
    if (!el) return fallback;
    const h = Math.ceil(el.getBoundingClientRect().height);
    return h > 0 ? h : fallback;
  }
  return {
    top: Math.max(HUD_TOP_MIN, barHeight(this.elHud, HUD_TOP_MIN)),
    bot: Math.max(HUD_BOT_MIN, barHeight(this.elHudBottom, HUD_BOT_MIN)),
  };
};

Ui.prototype.paintWin = function (scoreText, timeText, hintsText) {
  if (this.elWinScore) this.elWinScore.textContent = scoreText;
  if (this.elWinTime) this.elWinTime.textContent = timeText;
  if (this.elWinHints) this.elWinHints.textContent = hintsText;
};

// Tells the player the link is on the clipboard by swapping the share button's label for a moment.
Ui.prototype.flashCopied = function (btn) {
  if (!btn) return;
  btn.textContent = COPIED_TEXT;
  clearTimeout(btn.copiedTimer);
  btn.copiedTimer = setTimeout(function () {
    btn.textContent = SHARE_TEXT;
  }, COPIED_MS);
};

Ui.prototype.paintScore = function (view) {
  if (this.elStars) this.elStars.textContent = "\u2605 " + view.cleared;
  if (this.elScore) {
    const pct = Math.round(view.hintCut * 100) + "%";
    if (view.hintCount > 0) {
      this.elScore.innerHTML = pct + '  <span class="bad">(H: ' + view.hintCount + ")</span>";
    } else {
      this.elScore.textContent = pct;
    }
  }
  if (this.elOs) this.elOs.textContent = view.marked + "/" + view.size;
  if (this.btnCheck) this.btnCheck.textContent = view.marked >= view.size ? "CHECK" : "HINT";
};

Ui.prototype.paintExtraRow = function (el, features, forest) {
  el.innerHTML = "";
  for (let i = 0; i < features.length; i++) {
    const feature = features[i];
    const state = forest.stateOf(feature.type);
    const info = iconFor(feature);
    const img = document.createElement("img");
    img.src = state === "seen" ? info.src : Ui.UNKNOWN_ICON;
    img.width = info.w;
    img.height = info.h;
    img.alt = "";
    el.appendChild(img);
  }
  el.hidden = !el.childNodes.length;
};

Ui.prototype.makeCard = function (card, forest, index) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "plan-card" + (card.locked ? " locked" : "") + (card.plan.features.length ? "" : " no-extras");
  btn.setAttribute("data-index", String(index));

  const size = document.createElement("div");
  size.className = "plan-size";
  const img = document.createElement("img");
  img.src = "images/sizes.png";
  img.width = 32;
  img.height = 32;
  img.alt = "";
  const n = document.createElement("span");
  n.textContent = card.locked && card.plan.size > forest.maxN
    ? "?"
    : String(card.plan.size);
  size.appendChild(img);
  size.appendChild(n);
  btn.appendChild(size);

  // A quick card has its size's record where the extras would be.
  if (card.stats) {
    const lines = document.createElement("div");
    lines.className = "plan-stats";
    // Two lines: best and average time side by side, then the average hint score.
    const rows = {
      times: {
        BEST: card.stats.bestMs ? Ui.clockText(card.stats.bestMs) : QUICK_DASH,
        AVG: card.stats.wins ? Ui.clockText(card.stats.avgMs) : QUICK_DASH,
      },
      score: {
        "AVG H": card.stats.wins ? Math.round(card.stats.avgScore * 100) + "%" : QUICK_DASH,
      },
    };
    for (const key in rows) {
      const line = document.createElement("div");
      line.className = "plan-stat";
      for (const label in rows[key]) {
        const name = document.createElement("span");
        name.className = "plan-stat-lbl";
        name.textContent = label;
        const value = document.createElement("span");
        value.className = "plan-stat-val";
        value.textContent = rows[key][label];
        line.appendChild(name);
        line.appendChild(value);
      }
      lines.appendChild(line);
    }
    btn.appendChild(lines);
  } else {
    const extras = document.createElement("div");
    extras.className = "plan-extras";
    const rowA = document.createElement("div");
    rowA.className = "plan-extra-row";
    const rowB = document.createElement("div");
    rowB.className = "plan-extra-row";
    const raw = card.plan.features || [];
    const ponds = [];
    const list = [];
    for (let i = 0; i < raw.length; i++) {
      const f = raw[i];
      if (f && f.type === "pond") {
        ponds.push({ type: "pond", size: f.size | 0 || 1 });
      } else {
        list.push(f);
      }
    }
    while (ponds.length > 2) {
      ponds.sort(function (a, b) {
        return (a.size | 0) - (b.size | 0);
      });
      const a = ponds.shift();
      const b = ponds.shift();
      ponds.push({ type: "pond", size: (a.size | 0) + (b.size | 0) });
    }
    for (let i = 0; i < ponds.length; i++) list.push(ponds[i]);
    const rank = { trees: 0, pond: 1, river: 2 };
    list.sort(function (a, b) {
      const aa = rank[a && a.type] != null ? rank[a.type] : 3;
      const bb = rank[b && b.type] != null ? rank[b.type] : 3;
      return aa - bb;
    });
    const count = list.length;
    let split;
    if (count <= 2) split = [count, 0];
    else if (count === 3) split = [2, 1];
    else if (count === 4) split = [2, 2];
    else if (count === 5) split = [3, 2];
    else split = [Math.ceil(count / 2), Math.floor(count / 2)];
    this.paintExtraRow(rowA, list.slice(0, split[0]), forest);
    this.paintExtraRow(rowB, list.slice(split[0]), forest);
    extras.appendChild(rowA);
    extras.appendChild(rowB);
    btn.appendChild(extras);
  }

  const foot = document.createElement("span");
  foot.className = "plan-select";
  if (card.stats) {
    const star = document.createElement("span");
    star.className = "plan-cost-star";
    star.textContent = "\u2605";
    const wins = document.createElement("span");
    wins.className = "plan-cost-n";
    wins.textContent = String(card.stats.wins);
    foot.appendChild(star);
    foot.appendChild(wins);
  } else if (card.locked) {
    const target = card.costTarget > 0 ? card.costTarget : forest.needStars();
    if (!target) {
      foot.textContent = "locked";
    } else {
      const star = document.createElement("span");
      star.className = "plan-cost-star";
      star.textContent = "\u2605";
      const cost = document.createElement("span");
      cost.className = "plan-cost-n";
      cost.textContent = String(target) + " [" + String(forest.stars) + "]";
      foot.appendChild(star);
      foot.appendChild(cost);
    }
  } else {
    foot.textContent = "SELECT";
  }
  btn.appendChild(foot);

  const self = this;
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (card.locked || !self.onPlanPick) return;
    self.onPlanPick(card, index);
  });
  return btn;
};

Ui.prototype.paintPlans = function (cards, forest) {
  if (!this.elPlanRow) return;
  this.elPlanRow.innerHTML = "";
  for (let i = 0; i < cards.length; i++) {
    this.elPlanRow.appendChild(this.makeCard(cards[i], forest, i));
  }
};

Ui.prototype.paintStory = function (page) {
  if (!this.elStorySlot || !page) return;
  this.elStorySlot.innerHTML = "";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "story-card";

  if (page.image) {
    const img = document.createElement("img");
    img.className = "story-art";
    img.src = page.image;
    img.width = page.sizex || 64;
    img.height = page.sizey || 64;
    img.alt = "";
    btn.appendChild(img);
  }

  if (page.text) {
    const body = document.createElement("div");
    body.className = "story-text";
    body.textContent = page.text;
    btn.appendChild(body);
  }

  const foot = document.createElement("span");
  foot.className = "story-continue";
  foot.textContent = "TAP TO CONTINUE";
  btn.appendChild(foot);

  this.elStorySlot.appendChild(btn);
};

Ui.prototype.bind = function (handlers) {
  const on = function (el, ev, fn) {
    if (el && fn) el.addEventListener(ev, fn);
  };
  this.onPlanPick = handlers.planPick || null;
  this.onStoryContinue = handlers.storyContinue || null;
  on(this.btnStart, "click", handlers.start);
  on(this.btnStartQuick, "click", handlers.quick);
  on(this.btnStartUrl, "click", handlers.startUrl);
  on(this.btnStartUrlClear, "click", handlers.clearUrl);
  on(this.btnHelp, "click", handlers.help);
  on(this.btnPlanBack, "click", function (e) {
    e.stopPropagation();
    if (handlers.planBack) handlers.planBack();
  });
  on(this.btnMenu, "click", handlers.menu);
  on(this.btnReset, "click", handlers.reset);
  on(this.btnClear, "click", handlers.clear);
  on(this.btnGiveUp, "click", handlers.giveUp);
  on(this.btnShare, "click", handlers.share);
  on(this.btnWinNew, "click", handlers.winNew);
  on(this.btnWinShare, "click", handlers.winShare);
  on(this.btnCheck, "click", handlers.check);
  on(this.btnWhy, "click", handlers.why);
  on(this.elMenu, "click", handlers.menuBackdrop);
  if (this.elStory) {
    this.elStory.addEventListener("click", function () {
      if (this.storyOpen() && this.onStoryContinue) this.onStoryContinue();
    }.bind(this));
  }
};
