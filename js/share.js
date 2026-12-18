/** Field links: a whole board, marks, clock and hints packed into a short base64url string, and back. */

const SHARE_VERSION = 2;
const SHARE_VERSION_OLD = 1;
const SHARE_VERSION_BITS = 4;
const SHARE_SIDE_BITS = 5; // rows, columns, plan size, wolf row and column
const SHARE_HAWK_BITS = 2;
const SHARE_FEATURE_COUNT_BITS = 5;
const SHARE_FEATURE_TYPE_BITS = 3;
const SHARE_WIDTH_BITS = 5; // how many bits the free-size number after it takes
const SHARE_RUN_WIDTH_BITS = 4; // how many bits each patch key and run length take
const SHARE_GUESS_BITS = 2;
const SHARE_CHAR_BITS = 6;
const SHARE_CUT_SCALE = 1000;
const SHARE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const SHARE_HOLE_TYPES = ["water", "cave", "bunny", "hawk", "tree"];
const SHARE_FEATURE_TYPES = ["pond", "river", "trees", "wolf", "bunny", "hawk"];
const SHARE_GUESSES = [null, "x", "o"];
// Patch keys below this are hole kinds; from here up they are grass ranges, starting at the hole range id.
const SHARE_GRASS_KEY = SHARE_HOLE_TYPES.length;
const SHARE_DELL_FLOOR = -2;
const SHARE_V2_SIDE_BITS = 4; // rows and columns, up to 15
const SHARE_KIND_BITS = 3;
const SHARE_ID_WIDTH_BITS = 3; // how many bits each territory id takes
// Mark states as guess, locked, wrong, warn; any other mix goes out as the escape code plus its raw flags.
const SHARE_MARK_STATES = [
  [null, false, false, false],
  ["x", false, false, false],
  ["o", false, false, false],
  ["x", true, false, false],
  ["o", true, false, false],
  ["x", false, true, false],
  ["o", false, true, false],
  ["o", false, false, true],
];
const SHARE_MARK_ESCAPE = SHARE_MARK_STATES.length;
const SHARE_MARK_BITS = 3; // code for a marked cell, after its marked bit
const SHARE_MARK_RAW_BITS = 5;

function Share() {}

// Bits needed to hold any whole number up to max.
function shareBits(max) {
  return max > 0 ? max.toString(2).length : 0;
}

// data: a saved board (cells plus clock and hints). The won flag is left out so the friend gets to play it.
// Returns a saved-board shaped object, or null if the text is not a whole, sane field.
function shareDecodeV1(text) {
  try {
    let bits = "";
    for (let i = 0; i < text.length; i++) {
      const v = SHARE_ALPHABET.indexOf(text.charAt(i));
      if (v < 0) return null;
      bits += v.toString(2).padStart(SHARE_CHAR_BITS, "0");
    }
    let pos = 0;
    function take(width) {
      if (pos + width > bits.length) throw new Error("short field");
      const v = width ? parseInt(bits.slice(pos, pos + width), 2) : 0;
      pos += width;
      return v;
    }
    function takeNumber() {
      return take(take(SHARE_WIDTH_BITS));
    }
    take(SHARE_VERSION_BITS);
    const rows = take(SHARE_SIDE_BITS);
    const cols = take(SHARE_SIDE_BITS);
    const size = take(SHARE_SIDE_BITS);
    if (!rows || !cols || !size) return null;
    const count = rows * cols;
    const wolfShown = !!take(1);
    const wolfRow = take(SHARE_SIDE_BITS) - 1;
    const wolfCol = take(SHARE_SIDE_BITS) - 1;
    if (wolfRow >= rows || wolfCol >= cols || (wolfRow < 0) !== (wolfCol < 0)) return null;
    const hawkCode = take(SHARE_HAWK_BITS);
    if (hawkCode > 2) return null;
    const features = [];
    const featureCount = take(SHARE_FEATURE_COUNT_BITS);
    for (let i = 0; i < featureCount; i++) {
      const type = SHARE_FEATURE_TYPES[take(SHARE_FEATURE_TYPE_BITS)];
      if (!type) return null;
      const item = { type: type };
      const featureSize = takeNumber();
      if (featureSize) item.size = featureSize;
      features.push(item);
    }
    const elapsedMs = takeNumber() * 1000;
    const hintCount = takeNumber();
    const hintCut = takeNumber() / SHARE_CUT_SCALE;
    if (!(hintCut > 0)) return null;

    const cells = [];
    const keyBits = take(SHARE_RUN_WIDTH_BITS);
    const runBits = take(SHARE_RUN_WIDTH_BITS);
    while (cells.length < count) {
      const key = take(keyBits);
      const length = take(runBits) + 1;
      if (cells.length + length > count) return null;
      if (key < SHARE_GRASS_KEY && !SHARE_HOLE_TYPES[key]) return null;
      for (let i = 0; i < length; i++) {
        cells.push({
          type: key < SHARE_GRASS_KEY ? SHARE_HOLE_TYPES[key] : "grass",
          dellId: key < SHARE_GRASS_KEY ? Grid.HOLE_DELL : key - SHARE_GRASS_KEY + SHARE_DELL_FLOOR,
          spriteId: null,
          guessId: null,
          wrong: false,
          warn: false,
          locked: false,
        });
      }
    }

    const spotBits = shareBits(count - 1);
    const foxes = takeNumber();
    if (foxes > count) return null;
    for (let i = 0; i < foxes; i++) {
      const spot = take(spotBits);
      if (spot >= count) return null;
      cells[spot].spriteId = "o";
    }

    for (let i = 0; i < count; i++) {
      if (!take(1)) continue;
      const guess = take(SHARE_GUESS_BITS);
      if (guess >= SHARE_GUESSES.length) return null;
      cells[i].guessId = SHARE_GUESSES[guess];
      cells[i].locked = !!take(1);
      cells[i].wrong = !!take(1);
      cells[i].warn = !!take(1);
    }
    if (bits.length - pos >= SHARE_CHAR_BITS) return null;

    return {
      n: rows,
      cols: cols,
      wolfShown: wolfShown,
      wolfRow: wolfRow,
      wolfCol: wolfCol,
      hawk: hawkCode === 1 ? "L" : hawkCode === 2 ? "R" : null,
      plan: { size: size, features: features },
      cells: cells,
      elapsedMs: elapsedMs,
      hintCount: hintCount,
      hintCut: hintCut,
    };
  } catch (err) {
    return null;
  }
};

// Version 2 keeps only the board: size, ground, wolf, hidden foxes, and progress when there is any.
Share.encode = function (data) {
  let bits = "";
  function put(value, width) {
    if (!width) return;
    bits += (value >>> 0).toString(2).padStart(width, "0").slice(-width);
  }
  function putNumber(value) {
    put(shareBits(value), SHARE_WIDTH_BITS);
    put(value, shareBits(value));
  }
  const rows = data.n | 0;
  const cols = data.cols | 0 || rows;
  const count = rows * cols;
  put(SHARE_VERSION, SHARE_VERSION_BITS);
  put(rows, SHARE_V2_SIDE_BITS);
  put(cols, SHARE_V2_SIDE_BITS);

  // A patch is a hole kind, or a grass territory by its id.
  function patchOf(cell) {
    return cell.type === "grass" ? "grass" + cell.dellId : cell.type;
  }
  let maxId = 0;
  for (let i = 0; i < count; i++) {
    if (data.cells[i].type === "grass") maxId = Math.max(maxId, data.cells[i].dellId - SHARE_DELL_FLOOR);
  }
  const idBits = shareBits(maxId);
  put(idBits, SHARE_ID_WIDTH_BITS);

  // Each cell says whether it matches the cell to its left or above; otherwise it starts a patch and names its kind.
  for (let i = 0; i < count; i++) {
    const cell = data.cells[i];
    const r = Math.floor(i / cols);
    const c = i % cols;
    const hasLeft = c > 0;
    const hasAbove = r > 0;
    const left = hasLeft ? patchOf(data.cells[i - 1]) : null;
    const above = hasAbove ? patchOf(data.cells[i - cols]) : null;
    const mine = patchOf(cell);
    if (i === 0) {
      // The first cell only names its kind.
    } else if (hasLeft && hasAbove && left !== above) {
      if (mine === left) {
        put(0, 1);
        continue;
      }
      if (mine === above) {
        put(2, 2);
        continue;
      }
      put(3, 2);
    } else {
      const near = hasLeft ? left : above;
      if (mine === near) {
        put(0, 1);
        continue;
      }
      put(1, 1);
    }
    if (cell.type === "grass") {
      put(SHARE_GRASS_KEY, SHARE_KIND_BITS);
      put(cell.dellId - SHARE_DELL_FLOOR, idBits);
    } else {
      put(Math.max(0, SHARE_HOLE_TYPES.indexOf(cell.type)), SHARE_KIND_BITS);
    }
  }

  // The wolf sits on one cave cell, so its spot and whether it shows are kept only when there is a cave.
  let hasCave = false;
  for (let i = 0; i < count; i++) {
    if (data.cells[i].type === "cave") hasCave = true;
  }
  if (hasCave) {
    const spot = data.wolfRow >= 0 && data.wolfCol >= 0 ? data.wolfRow * cols + data.wolfCol : count;
    put(spot, shareBits(count));
    put(data.wolfShown ? 1 : 0, 1);
  }

  // One hidden fox per row needs only its column; anything else falls back to a list of spots.
  let onePerRow = true;
  for (let r = 0; r < rows; r++) {
    let found = 0;
    for (let c = 0; c < cols; c++) {
      if (data.cells[r * cols + c].spriteId) found++;
    }
    if (found !== 1) onePerRow = false;
  }
  put(onePerRow ? 1 : 0, 1);
  if (onePerRow) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (data.cells[r * cols + c].spriteId) put(c, shareBits(cols - 1));
      }
    }
  } else {
    let foxes = 0;
    for (let i = 0; i < count; i++) {
      if (data.cells[i].spriteId) foxes++;
    }
    putNumber(foxes);
    for (let i = 0; i < count; i++) {
      if (data.cells[i].spriteId) put(i, shareBits(count - 1));
    }
  }

  // A board with no marks, no clock and no hints is fresh, so none of that is stored.
  let progress = (data.elapsedMs || 0) >= 1000 || (data.hintCount | 0) > 0 || (data.hintCut > 0 && data.hintCut < 1);
  for (let i = 0; i < count; i++) {
    const cell = data.cells[i];
    if (cell.guessId || cell.locked || cell.wrong || cell.warn) progress = true;
  }
  put(progress ? 1 : 0, 1);
  if (progress) {
    putNumber(Math.max(0, Math.round((data.elapsedMs || 0) / 1000)));
    putNumber(data.hintCount | 0);
    putNumber(Math.max(1, Math.round((data.hintCut > 0 ? data.hintCut : 1) * SHARE_CUT_SCALE)));

    // Each cell spends one bit when it has no mark, and a code for its state when it has one.
    for (let i = 0; i < count; i++) {
      const cell = data.cells[i];
      const guess = cell.guessId === "w" ? "o" : cell.guessId || null;
      let state = SHARE_MARK_ESCAPE;
      for (let k = 0; k < SHARE_MARK_STATES.length; k++) {
        const m = SHARE_MARK_STATES[k];
        if (m[0] === guess && m[1] === !!cell.locked && m[2] === !!cell.wrong && m[3] === !!cell.warn) state = k;
      }
      if (state === 0) {
        put(0, 1);
        continue;
      }
      put(1, 1);
      if (state < SHARE_MARK_ESCAPE) {
        put(state - 1, SHARE_MARK_BITS);
      } else {
        put(SHARE_MARK_ESCAPE - 1, SHARE_MARK_BITS);
        put(Math.max(0, SHARE_GUESSES.indexOf(guess)) * 8 + (cell.locked ? 4 : 0) + (cell.wrong ? 2 : 0) + (cell.warn ? 1 : 0), SHARE_MARK_RAW_BITS);
      }
    }
  }

  while (bits.length % SHARE_CHAR_BITS) bits += "0";
  let out = "";
  for (let i = 0; i < bits.length; i += SHARE_CHAR_BITS) {
    out += SHARE_ALPHABET.charAt(parseInt(bits.slice(i, i + SHARE_CHAR_BITS), 2));
  }
  return out;
};

// Picks the decoder by the version in the first bits, so links shared in the old format still open.
Share.decode = function (text) {
  if (typeof text !== "string" || !text.length) return null;
  const first = SHARE_ALPHABET.indexOf(text.charAt(0));
  if (first < 0) return null;
  const version = first >> (SHARE_CHAR_BITS - SHARE_VERSION_BITS);
  if (version === SHARE_VERSION_OLD) return shareDecodeV1(text);
  if (version !== SHARE_VERSION) return null;
  try {
    let bits = "";
    for (let i = 0; i < text.length; i++) {
      const v = SHARE_ALPHABET.indexOf(text.charAt(i));
      if (v < 0) return null;
      bits += v.toString(2).padStart(SHARE_CHAR_BITS, "0");
    }
    let pos = 0;
    function take(width) {
      if (pos + width > bits.length) throw new Error("short field");
      const v = width ? parseInt(bits.slice(pos, pos + width), 2) : 0;
      pos += width;
      return v;
    }
    function takeNumber() {
      return take(take(SHARE_WIDTH_BITS));
    }
    take(SHARE_VERSION_BITS);
    const rows = take(SHARE_V2_SIDE_BITS);
    const cols = take(SHARE_V2_SIDE_BITS);
    if (!rows || !cols) return null;
    const count = rows * cols;
    const idBits = take(SHARE_ID_WIDTH_BITS);
    const cells = [];
    function patchOf(cell) {
      return cell.type === "grass" ? "grass" + cell.dellId : cell.type;
    }
    let hasCave = false;
    let hawk = null;
    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const hasLeft = c > 0;
      const hasAbove = r > 0;
      let from = -1;
      let fresh = i === 0;
      if (i > 0) {
        const left = hasLeft ? patchOf(cells[i - 1]) : null;
        const above = hasAbove ? patchOf(cells[i - cols]) : null;
        if (hasLeft && hasAbove && left !== above) {
          if (!take(1)) from = i - 1;
          else if (!take(1)) from = i - cols;
          else fresh = true;
        } else if (!take(1)) {
          from = hasLeft ? i - 1 : i - cols;
        } else {
          fresh = true;
        }
      }
      const cell = { type: "grass", dellId: 0, spriteId: null, guessId: null, wrong: false, warn: false, locked: false };
      if (fresh) {
        const kind = take(SHARE_KIND_BITS);
        if (kind === SHARE_GRASS_KEY) {
          cell.dellId = take(idBits) + SHARE_DELL_FLOOR;
        } else if (SHARE_HOLE_TYPES[kind]) {
          cell.type = SHARE_HOLE_TYPES[kind];
          cell.dellId = Grid.HOLE_DELL;
        } else {
          return null;
        }
      } else {
        cell.type = cells[from].type;
        cell.dellId = cells[from].dellId;
      }
      if (cell.type === "cave") hasCave = true;
      if (cell.type === "hawk" && !hawk) hawk = c === 0 ? "L" : "R";
      cells.push(cell);
    }

    let wolfShown = false;
    let wolfRow = -1;
    let wolfCol = -1;
    if (hasCave) {
      const spot = take(shareBits(count));
      wolfShown = !!take(1);
      if (spot > count) return null;
      if (spot < count) {
        wolfRow = Math.floor(spot / cols);
        wolfCol = spot % cols;
      }
    }

    if (take(1)) {
      for (let r = 0; r < rows; r++) {
        const c = take(shareBits(cols - 1));
        if (c >= cols) return null;
        cells[r * cols + c].spriteId = "o";
      }
    } else {
      const foxes = takeNumber();
      if (foxes > count) return null;
      for (let i = 0; i < foxes; i++) {
        const spot = take(shareBits(count - 1));
        if (spot >= count) return null;
        cells[spot].spriteId = "o";
      }
    }

    let elapsedMs = 0;
    let hintCount = 0;
    let hintCut = 1;
    if (take(1)) {
      elapsedMs = takeNumber() * 1000;
      hintCount = takeNumber();
      hintCut = takeNumber() / SHARE_CUT_SCALE;
      if (!(hintCut > 0)) return null;
      for (let i = 0; i < count; i++) {
        if (!take(1)) continue;
        const state = take(SHARE_MARK_BITS) + 1;
        if (state < SHARE_MARK_STATES.length) {
          cells[i].guessId = SHARE_MARK_STATES[state][0];
          cells[i].locked = SHARE_MARK_STATES[state][1];
          cells[i].wrong = SHARE_MARK_STATES[state][2];
          cells[i].warn = SHARE_MARK_STATES[state][3];
        } else if (state === SHARE_MARK_ESCAPE) {
          const raw = take(SHARE_MARK_RAW_BITS);
          if (raw >> 3 >= SHARE_GUESSES.length) return null;
          cells[i].guessId = SHARE_GUESSES[raw >> 3];
          cells[i].locked = !!(raw & 4);
          cells[i].wrong = !!(raw & 2);
          cells[i].warn = !!(raw & 1);
        } else {
          return null;
        }
      }
    }
    if (bits.length - pos >= SHARE_CHAR_BITS) return null;

    // A shared board has no plan of its own; it goes straight to play.
    return {
      n: rows,
      cols: cols,
      wolfShown: wolfShown,
      wolfRow: wolfRow,
      wolfCol: wolfCol,
      hawk: hawk,
      plan: { size: rows, features: [] },
      cells: cells,
      elapsedMs: elapsedMs,
      hintCount: hintCount,
      hintCut: hintCut,
    };
  } catch (err) {
    return null;
  }
};
