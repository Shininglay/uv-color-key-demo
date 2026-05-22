const DEFAULT_ROWS = 6;
const DEFAULT_COLS = 6;
const MIN_MATRIX_SIDE = 2;
const MAX_MATRIX_SIDE = 16;
const LOG10_2 = Math.log10(2);
const SECONDS_PER_YEAR = 365.25 * 24 * 60 * 60;
const DEFAULT_PALETTE = [
  { name: "红", hex: "#ef3340" },
  { name: "橙", hex: "#ff8f1c" },
  { name: "黄", hex: "#ffe45e" },
  { name: "绿", hex: "#2fb344" },
  { name: "青", hex: "#00a6a6" },
  { name: "蓝", hex: "#246bfe" },
  { name: "紫", hex: "#7d3cff" },
  { name: "品红", hex: "#d936a6" },
  { name: "白", hex: "#f5f1de" },
];

const STORAGE_KEY = "uv-color-key-lab-v1";

const state = {
  rows: DEFAULT_ROWS,
  cols: DEFAULT_COLS,
  palette: structuredClone(DEFAULT_PALETTE),
  selectedColor: 0,
  viewMode: "color",
  bwThreshold: 142,
  target: [],
  dualTarget: [],
  scan: [],
  sim: [],
  locked: Array(DEFAULT_ROWS * DEFAULT_COLS).fill(false),
  currentLockIndex: 0,
  attempts: 0,
  running: false,
  lastComparison: null,
  stream: null,
  leakKnownCells: 0,
  attemptsPerSecond: 1,
  processTrials: 28,
  processAttempts: 600,
  processData: null,
  processLive: null,
  processAnimating: false,
  alarmHours: 24,
  attackElapsedHours: 0,
  alarmTriggered: false,
  rotationCount: 0,
  solventMap: [],
  dualVerifiedA: false,
  dualVerifiedB: false,
  phoneStep: 0,
  phonePlaying: false,
  phoneTimer: null,
};

const els = {
  matchStatus: document.querySelector("#matchStatus"),
  unlockUrl: document.querySelector("#unlockUrl"),
  bwThreshold: document.querySelector("#bwThreshold"),
  bwThresholdLabel: document.querySelector("#bwThresholdLabel"),
  rowCount: document.querySelector("#rowCount"),
  colCount: document.querySelector("#colCount"),
  applyMatrixSize: document.querySelector("#applyMatrixSize"),
  appTitle: document.querySelector("#appTitle"),
  generateTarget: document.querySelector("#generateTarget"),
  copyTargetToScan: document.querySelector("#copyTargetToScan"),
  compareNow: document.querySelector("#compareNow"),
  openUrl: document.querySelector("#openUrl"),
  autoOpen: document.querySelector("#autoOpen"),
  targetCode: document.querySelector("#targetCode"),
  targetHash: document.querySelector("#targetHash"),
  entropyMetric: document.querySelector("#entropyMetric"),
  matchMetric: document.querySelector("#matchMetric"),
  targetGrid: document.querySelector("#targetGrid"),
  scanGrid: document.querySelector("#scanGrid"),
  palette: document.querySelector("#palette"),
  resetPalette: document.querySelector("#resetPalette"),
  imageInput: document.querySelector("#imageInput"),
  startCamera: document.querySelector("#startCamera"),
  snapCamera: document.querySelector("#snapCamera"),
  scanCanvas: document.querySelector("#scanCanvas"),
  clearScan: document.querySelector("#clearScan"),
  cameraVideo: document.querySelector("#cameraVideo"),
  captureCanvas: document.querySelector("#captureCanvas"),
  scanQuality: document.querySelector("#scanQuality"),
  simulationGrid: document.querySelector("#simulationGrid"),
  resetSimulation: document.querySelector("#resetSimulation"),
  stepSimulation: document.querySelector("#stepSimulation"),
  runSimulation: document.querySelector("#runSimulation"),
  randomScan: document.querySelector("#randomScan"),
  attemptTime: document.querySelector("#attemptTime"),
  attemptCount: document.querySelector("#attemptCount"),
  lockedCount: document.querySelector("#lockedCount"),
  fullTime: document.querySelector("#fullTime"),
  simDualTime: document.querySelector("#simDualTime"),
  leakChart: document.querySelector("#leakChart"),
  leakKnownCells: document.querySelector("#leakKnownCells"),
  leakKnownCellsLabel: document.querySelector("#leakKnownCellsLabel"),
  attemptRate: document.querySelector("#attemptRate"),
  leakFullTime: document.querySelector("#leakFullTime"),
  leakBwTime: document.querySelector("#leakBwTime"),
  leakDualTime: document.querySelector("#leakDualTime"),
  leakBwOdds: document.querySelector("#leakBwOdds"),
  leakBucketSummary: document.querySelector("#leakBucketSummary"),
  leakNote: document.querySelector("#leakNote"),
  processChart: document.querySelector("#processChart"),
  processStatus: document.querySelector("#processStatus"),
  processTrials: document.querySelector("#processTrials"),
  processTrialsLabel: document.querySelector("#processTrialsLabel"),
  processAttempts: document.querySelector("#processAttempts"),
  processAttemptsLabel: document.querySelector("#processAttemptsLabel"),
  processAttemptNow: document.querySelector("#processAttemptNow"),
  processBestNow: document.querySelector("#processBestNow"),
  processTimeNow: document.querySelector("#processTimeNow"),
  redrawProcess: document.querySelector("#redrawProcess"),
  playProcess: document.querySelector("#playProcess"),
  exportProcess: document.querySelector("#exportProcess"),
  processCaption: document.querySelector("#processCaption"),
  defenseStatus: document.querySelector("#defenseStatus"),
  ambientGrid: document.querySelector("#ambientGrid"),
  leakStateGrid: document.querySelector("#leakStateGrid"),
  uvStateGrid: document.querySelector("#uvStateGrid"),
  leakStateBits: document.querySelector("#leakStateBits"),
  uvStateBits: document.querySelector("#uvStateBits"),
  alarmHours: document.querySelector("#alarmHours"),
  attackElapsed: document.querySelector("#attackElapsed"),
  rotationCount: document.querySelector("#rotationCount"),
  simulateDayAttack: document.querySelector("#simulateDayAttack"),
  rotateSolventKey: document.querySelector("#rotateSolventKey"),
  resetDefense: document.querySelector("#resetDefense"),
  solventMap: document.querySelector("#solventMap"),
  verifyStateA: document.querySelector("#verifyStateA"),
  verifyStateB: document.querySelector("#verifyStateB"),
  resetDualAuth: document.querySelector("#resetDualAuth"),
  regenerateStateB: document.querySelector("#regenerateStateB"),
  stateAGrid: document.querySelector("#stateAGrid"),
  stateBGrid: document.querySelector("#stateBGrid"),
  stateAStatus: document.querySelector("#stateAStatus"),
  stateBStatus: document.querySelector("#stateBStatus"),
  singleAuthEntropy: document.querySelector("#singleAuthEntropy"),
  dualAuthEntropy: document.querySelector("#dualAuthEntropy"),
  equivSingleArea: document.querySelector("#equivSingleArea"),
  hashStorageCompare: document.querySelector("#hashStorageCompare"),
  dualAuthNote: document.querySelector("#dualAuthNote"),
  phoneDemoStatus: document.querySelector("#phoneDemoStatus"),
  singleColorAreaGrid: document.querySelector("#singleColorAreaGrid"),
  singleBwAreaGrid: document.querySelector("#singleBwAreaGrid"),
  dualColorAreaGridA: document.querySelector("#dualColorAreaGridA"),
  dualColorAreaGridB: document.querySelector("#dualColorAreaGridB"),
  dualBwAreaGrid: document.querySelector("#dualBwAreaGrid"),
  singleAreaBits: document.querySelector("#singleAreaBits"),
  singleBwCells: document.querySelector("#singleBwCells"),
  singleBwSquare: document.querySelector("#singleBwSquare"),
  singleAreaRatio: document.querySelector("#singleAreaRatio"),
  dualAreaBits: document.querySelector("#dualAreaBits"),
  dualBwCells: document.querySelector("#dualBwCells"),
  dualBwSquare: document.querySelector("#dualBwSquare"),
  dualAreaRatio: document.querySelector("#dualAreaRatio"),
  securityEntropyNote: document.querySelector("#securityEntropyNote"),
  singleAreaTitle: document.querySelector("#singleAreaTitle"),
  phoneScreen: document.querySelector("#phoneScreen"),
  phoneStepLabel: document.querySelector("#phoneStepLabel"),
  phoneDots: document.querySelector("#phoneDots"),
  playPhoneDemo: document.querySelector("#playPhoneDemo"),
  nextPhoneStep: document.querySelector("#nextPhoneStep"),
  resetPhoneDemo: document.querySelector("#resetPhoneDemo"),
};

const canvasContext = els.captureCanvas.getContext("2d", { willReadFrequently: true });
const leakChartContext = els.leakChart.getContext("2d");
const processChartContext = els.processChart.getContext("2d");

function cellCount() {
  return state.rows * state.cols;
}

function matrixLabel() {
  return `${state.rows}x${state.cols}`;
}

function clampInteger(value, min, max, fallback) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function applyMatrixColumns(container, cols = state.cols) {
  container.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
}

function allMatrixContainers() {
  return [
    els.ambientGrid,
    els.leakStateGrid,
    els.uvStateGrid,
    els.stateAGrid,
    els.stateBGrid,
    els.targetGrid,
    els.scanGrid,
    els.simulationGrid,
    els.singleColorAreaGrid,
    els.dualColorAreaGridA,
    els.dualColorAreaGridB,
  ];
}

function secureRandomColorIndex() {
  const bytes = new Uint8Array(1);
  const secureCrypto = globalThis.crypto;
  while (true) {
    if (secureCrypto?.getRandomValues) {
      secureCrypto.getRandomValues(bytes);
    } else {
      bytes[0] = Math.floor(Math.random() * 256);
    }
    if (bytes[0] < 252) return bytes[0] % state.palette.length;
  }
}

function randomMatrix() {
  return Array.from({ length: cellCount() }, secureRandomColorIndex);
}

function emptyMatrix() {
  return Array(cellCount()).fill(null);
}

function matrixToCode(matrix) {
  return matrix.map((value) => (value === null ? "x" : String(value))).join("");
}

async function sha256(text) {
  if (!globalThis.crypto?.subtle) {
    return "当前文件模式不支持 SHA-256 指纹";
  }
  const data = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Some file:// contexts block storage; the app should still remain interactive.
  }
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const value = Number.parseInt(clean, 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function readableTextColor(hex) {
  return luminance(hex) > 150 ? "#17201d" : "#ffffff";
}

function formatCandidatesFromBits(bits) {
  if (bits <= 0.0001) return "1";
  const log10 = bits * Math.log10(2);
  const value = 10 ** log10;
  if (log10 < 6) return Math.round(value).toLocaleString("zh-CN");
  return `约 ${value.toExponential(2)}`;
}

function normalizedAttemptRate() {
  return Math.max(0.001, Number(state.attemptsPerSecond) || 1);
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "-";
  if (seconds === 0) return "0 秒";
  if (seconds < 1) return "小于 1 秒";
  if (seconds < 60) return `${seconds.toFixed(seconds < 10 ? 1 : 0)} 秒`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(1)} 分钟`;
  if (seconds < 86400) return `${(seconds / 3600).toFixed(1)} 小时`;
  if (seconds < SECONDS_PER_YEAR) return `${(seconds / 86400).toFixed(1)} 天`;
  const years = seconds / SECONDS_PER_YEAR;
  if (years < 1000000) return `${years.toLocaleString("zh-CN", { maximumFractionDigits: 1 })} 年`;
  return `约 ${years.toExponential(2)} 年`;
}

function formatDurationFromLogSeconds(logSeconds) {
  if (logSeconds <= 0) return "小于 1 秒";
  if (logSeconds < 12) return formatDuration(10 ** logSeconds);
  const logYears = logSeconds - Math.log10(SECONDS_PER_YEAR);
  if (logYears < 6) return formatDuration(10 ** logSeconds);
  return `约 10^${logYears.toFixed(1)} 年`;
}

function formatExhaustiveTimeFromBits(bits) {
  if (bits <= 0.0001) return "立即";
  const logSeconds = bits * LOG10_2 - Math.log10(normalizedAttemptRate());
  return formatDurationFromLogSeconds(logSeconds);
}

function colorForCell(value) {
  if (value === null || value === undefined) return null;
  return state.palette[value]?.hex ?? "#ffffff";
}

function paletteBuckets() {
  const byIndex = state.palette.map((item) =>
    luminance(item.hex) >= state.bwThreshold ? "light" : "dark",
  );
  return {
    byIndex,
    dark: byIndex.filter((bucket) => bucket === "dark").length,
    light: byIndex.filter((bucket) => bucket === "light").length,
  };
}

function targetBucketStats(buckets) {
  return state.target.reduce(
    (stats, value) => {
      if (value === null || value === undefined) return stats;
      const bucket = buckets.byIndex[value];
      stats[bucket] += 1;
      stats.entropy += Math.log2(Math.max(1, buckets[bucket]));
      return stats;
    },
    { dark: 0, light: 0, entropy: 0 },
  );
}

function remainingFullEntropy(knownCells) {
  return Math.max(0, cellCount() - knownCells) * Math.log2(state.palette.length);
}

function singleStateEntropy() {
  return cellCount() * Math.log2(state.palette.length);
}

function dualStateEntropy() {
  return singleStateEntropy() * 2;
}

function remainingBwEntropy(knownCells, totalBwEntropy) {
  const unknownRatio = Math.max(0, cellCount() - knownCells) / cellCount();
  return totalBwEntropy * unknownRatio;
}

function remainingDualEntropy(knownCells, totalBwEntropy) {
  return remainingBwEntropy(knownCells, totalBwEntropy) + singleStateEntropy();
}

function shuffledIndices() {
  const indices = Array.from({ length: cellCount() }, (_, index) => index);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

function knownMask(knownCells) {
  const mask = Array(cellCount()).fill(false);
  shuffledIndices()
    .slice(0, knownCells)
    .forEach((index) => {
      mask[index] = true;
    });
  return mask;
}

function sampleProcessMatch(scenario, mask, buckets) {
  let matched = 0;
  state.target.forEach((value, index) => {
    if (mask[index]) {
      matched += 1;
      return;
    }
    if (scenario === "full") {
      if (Math.random() < 1 / state.palette.length) matched += 1;
      return;
    }
    const bucket = buckets.byIndex[value];
    if (Math.random() < 1 / Math.max(1, buckets[bucket])) matched += 1;
  });
  return matched;
}

function processTrajectory(scenario, attempts, knownCells, buckets) {
  const mask = knownMask(knownCells);
  const points = [mask.filter(Boolean).length];
  let best = points[0];
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    best = Math.max(best, sampleProcessMatch(scenario, mask, buckets));
    points.push(best);
  }
  return points;
}

function buildProcessData() {
  const buckets = paletteBuckets();
  const knownCells = Math.min(cellCount(), Math.max(0, state.leakKnownCells));
  const trials = Math.max(4, state.processTrials);
  const attempts = Math.max(1, state.processAttempts);
  const fullRuns = Array.from({ length: trials }, () =>
    processTrajectory("full", attempts, knownCells, buckets),
  );
  const bwRuns = Array.from({ length: trials }, () =>
    processTrajectory("bw", attempts, knownCells, buckets),
  );
  return { attempts, bwRuns, fullRuns, knownCells, trials };
}

function averageLast(runs) {
  const values = runs.map((run) => run[run.length - 1]);
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function invalidateProcessData() {
  state.processData = null;
  state.processLive = null;
  state.processAnimating = false;
}

function makeSolventMap() {
  const shifted = Array.from({ length: state.palette.length }, (_, index) => index);
  for (let i = shifted.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shifted[i], shifted[j]] = [shifted[j], shifted[i]];
  }
  return shifted.map((to, from) => ({ from, to }));
}

function ensureSolventMap() {
  if (!state.solventMap.length) {
    state.solventMap = makeSolventMap();
  }
}

function resetMatricesForSize() {
  state.target = randomMatrix();
  state.dualTarget = randomMatrix();
  state.scan = emptyMatrix();
  state.sim = emptyMatrix();
  state.locked = Array(cellCount()).fill(false);
  state.currentLockIndex = 0;
  state.attempts = 0;
  state.lastComparison = null;
  state.dualVerifiedA = false;
  state.dualVerifiedB = false;
  state.phoneStep = 0;
  state.leakKnownCells = Math.min(state.leakKnownCells, cellCount());
  invalidateProcessData();
  stopPhoneDemo();
}

function applyMatrixSizeFromInputs() {
  const rows = clampInteger(els.rowCount.value, MIN_MATRIX_SIDE, MAX_MATRIX_SIDE, state.rows);
  const cols = clampInteger(els.colCount.value, MIN_MATRIX_SIDE, MAX_MATRIX_SIDE, state.cols);
  if (rows === state.rows && cols === state.cols) return;
  state.rows = rows;
  state.cols = cols;
  resetMatricesForSize();
  renderAll();
  saveState();
}

function renderMatrixMetadata() {
  const entropy = singleStateEntropy();
  els.appTitle.textContent = `${matrixLabel()} 九色物理密钥识别原型`;
  els.rowCount.value = String(state.rows);
  els.colCount.value = String(state.cols);
  els.leakKnownCells.max = String(cellCount());
  els.securityEntropyNote.textContent =
    `${matrixLabel()} 九色组合空间为 9^${cellCount()}，约 ${entropy.toFixed(1)} bit。它可以作为物理令牌、访问控制或密钥分片原型，但不等同于 256 bit 比特币私钥。`;
  els.singleAreaTitle.textContent = `一个 ${matrixLabel()} 九色矩阵`;
}

function renderAmbientGrid() {
  applyMatrixColumns(els.ambientGrid);
  els.ambientGrid.replaceChildren();
  Array.from({ length: cellCount() }).forEach(() => {
    const cell = document.createElement("div");
    cell.className = "cell";
    els.ambientGrid.appendChild(cell);
  });
}

function renderLeakStateGrid(buckets) {
  applyMatrixColumns(els.leakStateGrid);
  els.leakStateGrid.replaceChildren();
  state.target.forEach((value) => {
    const cell = document.createElement("div");
    cell.className = "cell bw";
    const bucket = buckets.byIndex[value];
    const bw = bucket === "light" ? "#ffffff" : "#000000";
    cell.style.background = bw;
    cell.style.color = "transparent";
    els.leakStateGrid.appendChild(cell);
  });
}

function renderUvStateGrid() {
  applyMatrixColumns(els.uvStateGrid);
  els.uvStateGrid.replaceChildren();
  state.target.forEach((value) => {
    const cell = document.createElement("div");
    cell.className = "cell";
    const hex = colorForCell(value);
    cell.style.background = hex;
    cell.style.color = readableTextColor(hex);
    cell.textContent = String(value + 1);
    els.uvStateGrid.appendChild(cell);
  });
}

function renderSolventMap() {
  ensureSolventMap();
  els.solventMap.replaceChildren();
  state.solventMap.forEach(({ from, to }) => {
    const item = document.createElement("div");
    item.className = "solvent-step";
    const fromDot = document.createElement("span");
    fromDot.className = "solvent-dot";
    fromDot.style.background = state.palette[from]?.hex ?? "#ffffff";
    const arrow = document.createElement("span");
    arrow.className = "solvent-arrow";
    arrow.textContent = "->";
    const toDot = document.createElement("span");
    toDot.className = "solvent-dot";
    toDot.style.background = state.palette[to]?.hex ?? "#ffffff";
    item.append(fromDot, arrow, toDot);
    els.solventMap.appendChild(item);
  });
}

function ensureDualTarget() {
  if (!state.dualTarget.length) {
    state.dualTarget = randomMatrix();
  }
}

function renderStaticKeyGrid(container, matrix) {
  applyMatrixColumns(container);
  container.replaceChildren();
  matrix.forEach((value) => {
    const cell = document.createElement("div");
    cell.className = "cell";
    const hex = colorForCell(value);
    cell.style.background = hex;
    cell.style.color = readableTextColor(hex);
    cell.textContent = String(value + 1);
    container.appendChild(cell);
  });
}

function renderDualAuthPanel() {
  ensureDualTarget();
  const singleEntropy = singleStateEntropy();
  const dualEntropy = dualStateEntropy();
  const equivalentCells = Math.ceil(dualEntropy / Math.log2(state.palette.length));
  const areaRatio = equivalentCells / cellCount();
  renderStaticKeyGrid(els.stateAGrid, state.target);
  renderStaticKeyGrid(els.stateBGrid, state.dualTarget);

  els.stateAStatus.textContent = state.dualVerifiedA ? "已通过" : "等待验证";
  els.stateBStatus.textContent = state.dualVerifiedB ? "已通过" : "等待验证";
  els.verifyStateA.disabled = state.dualVerifiedA;
  els.verifyStateB.disabled = !state.dualVerifiedA || state.dualVerifiedB;
  els.singleAuthEntropy.textContent = `${singleEntropy.toFixed(1)} bit`;
  els.dualAuthEntropy.textContent = `${dualEntropy.toFixed(1)} bit`;
  els.equivSingleArea.textContent = `${equivalentCells} 格，约 ${areaRatio.toFixed(1)}x 面积`;
  els.hashStorageCompare.textContent = "单态 32B / 双态 64B";
  els.dualAuthNote.textContent =
    `按每秒 ${normalizedAttemptRate().toLocaleString("zh-CN")} 次试错，单态穷举耗时 ${formatExhaustiveTimeFromBits(singleEntropy)}，双态穷举耗时 ${formatExhaustiveTimeFromBits(dualEntropy)}。如果后端只存 SHA-256 指纹，双态数字存储多 32B；它真正节省的是达到同等安全时所需的物理格子面积。`;
}

function equivalentBlackWhite(bits) {
  const minCells = Math.ceil(bits);
  const side = Math.ceil(Math.sqrt(minCells));
  const squareCells = side * side;
  return {
    minCells,
    side,
    squareCells,
    ratio: squareCells / cellCount(),
  };
}

function renderAreaColorGrid(container, matrix) {
  renderStaticKeyGrid(container, matrix);
}

function renderBwEquivalentGrid(container, equivalent) {
  container.replaceChildren();
  container.style.gridTemplateColumns = `repeat(${equivalent.side}, minmax(0, 1fr))`;
  Array.from({ length: equivalent.squareCells }).forEach((_, index) => {
    const cell = document.createElement("span");
    cell.className = "bw-equivalent-cell";
    if (index >= equivalent.minCells) {
      cell.style.background = "#eef2ef";
    } else {
      cell.style.background = (index + Math.floor(index / equivalent.side)) % 2 ? "#ffffff" : "#111716";
    }
    container.appendChild(cell);
  });
}

function renderAreaEquivalence() {
  ensureDualTarget();
  const singleEntropy = singleStateEntropy();
  const dualEntropy = dualStateEntropy();
  const singleEquivalent = equivalentBlackWhite(singleEntropy);
  const dualEquivalent = equivalentBlackWhite(dualEntropy);

  renderAreaColorGrid(els.singleColorAreaGrid, state.target);
  renderAreaColorGrid(els.dualColorAreaGridA, state.target);
  renderAreaColorGrid(els.dualColorAreaGridB, state.dualTarget);
  renderBwEquivalentGrid(els.singleBwAreaGrid, singleEquivalent);
  renderBwEquivalentGrid(els.dualBwAreaGrid, dualEquivalent);

  els.singleAreaBits.textContent = `${singleEntropy.toFixed(1)} bit`;
  els.singleBwCells.textContent = `${singleEquivalent.minCells} 格`;
  els.singleBwSquare.textContent = `${singleEquivalent.side}x${singleEquivalent.side}`;
  els.singleAreaRatio.textContent = `${singleEquivalent.ratio.toFixed(1)}x`;
  els.dualAreaBits.textContent = `${dualEntropy.toFixed(1)} bit`;
  els.dualBwCells.textContent = `${dualEquivalent.minCells} 格`;
  els.dualBwSquare.textContent = `${dualEquivalent.side}x${dualEquivalent.side}`;
  els.dualAreaRatio.textContent = `${dualEquivalent.ratio.toFixed(1)}x`;
}

function makePhoneMatrix(matrix) {
  const grid = document.createElement("div");
  grid.className = "grid showcase-grid phone-scan-grid";
  applyMatrixColumns(grid);
  matrix.forEach((value) => {
    const cell = document.createElement("div");
    cell.className = "cell";
    const hex = colorForCell(value);
    cell.style.background = hex;
    cell.style.color = readableTextColor(hex);
    cell.textContent = String(value + 1);
    grid.appendChild(cell);
  });
  return grid;
}

function appendPhoneTitle(parent, kicker, title) {
  const heading = document.createElement("div");
  heading.className = "phone-title";
  const small = document.createElement("span");
  small.textContent = kicker;
  const strong = document.createElement("strong");
  strong.textContent = title;
  heading.append(small, strong);
  parent.appendChild(heading);
}

function appendPhoneMessage(parent, title, text) {
  const message = document.createElement("div");
  message.className = "phone-message";
  const strong = document.createElement("strong");
  strong.textContent = title;
  const copy = document.createElement("p");
  copy.textContent = text;
  message.append(strong, copy);
  parent.appendChild(message);
}

function renderPhoneDemo() {
  ensureDualTarget();
  const steps = [
    { label: "Step 1 / 4", status: "扫描 State A" },
    { label: "Step 2 / 4", status: "A 态通过" },
    { label: "Step 3 / 4", status: "扫描 State B" },
    { label: "Step 4 / 4", status: "解锁成功" },
  ];
  const step = Math.min(3, Math.max(0, state.phoneStep));
  els.phoneStepLabel.textContent = steps[step].label;
  els.phoneDemoStatus.textContent = steps[step].status;
  els.playPhoneDemo.textContent = state.phonePlaying ? "停止播放" : "播放双态解锁";

  els.phoneDots.replaceChildren();
  steps.forEach((_, index) => {
    const dot = document.createElement("span");
    dot.className = index === step ? "phone-dot active" : "phone-dot";
    els.phoneDots.appendChild(dot);
  });

  const screen = document.createElement("div");
  screen.className = "phone-screen-inner";
  if (step === 0) {
    appendPhoneTitle(screen, "First factor", "扫描 State A");
    const frame = document.createElement("div");
    frame.className = "phone-scan-frame";
    frame.appendChild(makePhoneMatrix(state.target));
    screen.appendChild(frame);
    appendPhoneMessage(screen, "物理持有验证", "读取初始 UV 九色矩阵，证明用户持有真实材料。");
  } else if (step === 1) {
    appendPhoneTitle(screen, "Chemical switch", "State A 已通过");
    appendPhoneMessage(screen, "进入二次认证", "系统要求材料进入溶剂切换状态。旧泄露图不能直接用于下一步。");
    const frame = document.createElement("div");
    frame.className = "phone-scan-frame";
    frame.appendChild(makePhoneMatrix(state.dualTarget));
    screen.appendChild(frame);
  } else if (step === 2) {
    appendPhoneTitle(screen, "Second factor", "扫描 State B");
    const frame = document.createElement("div");
    frame.className = "phone-scan-frame";
    frame.appendChild(makePhoneMatrix(state.dualTarget));
    screen.appendChild(frame);
    appendPhoneMessage(screen, "状态因子验证", "只有正确溶剂状态下的第二组颜色指纹通过后，才允许进入最终页面。");
  } else {
    const success = document.createElement("div");
    success.className = "phone-success";
    const mark = document.createElement("div");
    mark.className = "phone-success-mark";
    mark.textContent = "✓";
    const title = document.createElement("h3");
    title.textContent = "页面已解锁";
    const copy = document.createElement("p");
    copy.textContent = "State A 与 State B 均已验证，通过双态光学认证。";
    success.append(mark, title, copy);
    screen.appendChild(success);
  }
  els.phoneScreen.replaceChildren(screen);
}

function stopPhoneDemo() {
  state.phonePlaying = false;
  if (state.phoneTimer) {
    clearTimeout(state.phoneTimer);
    state.phoneTimer = null;
  }
}

function advancePhoneStep() {
  state.phoneStep = (state.phoneStep + 1) % 4;
  renderPhoneDemo();
}

function playPhoneDemo() {
  if (state.phonePlaying) {
    stopPhoneDemo();
    renderPhoneDemo();
    return;
  }
  state.phoneStep = 0;
  state.phonePlaying = true;
  renderPhoneDemo();
  const tick = () => {
    if (!state.phonePlaying) return;
    if (state.phoneStep >= 3) {
      stopPhoneDemo();
      renderPhoneDemo();
      return;
    }
    state.phoneStep += 1;
    renderPhoneDemo();
    if (state.phoneStep >= 3) {
      stopPhoneDemo();
      renderPhoneDemo();
      return;
    }
    state.phoneTimer = setTimeout(tick, 1700);
  };
  state.phoneTimer = setTimeout(tick, 1700);
}

function renderDefenseStory() {
  const buckets = paletteBuckets();
  const targetStats = targetBucketStats(buckets);
  const fullEntropy = cellCount() * Math.log2(state.palette.length);
  els.uvStateBits.textContent = `${fullEntropy.toFixed(1)} bit`;
  els.leakStateBits.textContent = `${targetStats.entropy.toFixed(1)} bit`;
  els.alarmHours.value = String(state.alarmHours);
  els.attackElapsed.textContent = formatDuration(state.attackElapsedHours * 3600);
  els.rotationCount.textContent = String(state.rotationCount);
  els.defenseStatus.className = state.alarmTriggered
    ? "metric status-pill error"
    : "metric status-pill success";
  els.defenseStatus.textContent = state.alarmTriggered
    ? "已报警，旧密钥失效"
    : "密钥有效";
  renderAmbientGrid();
  renderLeakStateGrid(buckets);
  renderUvStateGrid();
  renderSolventMap();
  renderDualAuthPanel();
}

function rotateKeyWithSolvent() {
  state.solventMap = makeSolventMap();
  state.target = randomMatrix();
  state.dualTarget = randomMatrix();
  state.scan = emptyMatrix();
  state.attackElapsedHours = 0;
  state.alarmTriggered = false;
  state.rotationCount += 1;
  state.dualVerifiedA = false;
  state.dualVerifiedB = false;
  state.phoneStep = 0;
  stopPhoneDemo();
  state.lastComparison = null;
  invalidateProcessData();
  resetSimulationState();
  renderAll();
  saveState();
}

function simulateAttackWindow(hours) {
  state.attackElapsedHours += hours;
  if (state.attackElapsedHours >= state.alarmHours) {
    state.alarmTriggered = true;
  }
  renderDefenseStory();
  saveState();
}

function paintCell(cell, value, options = {}) {
  cell.className = "cell";
  if (options.editable) cell.classList.add("editable");
  if (options.match === true) cell.classList.add("match");
  if (options.match === false) cell.classList.add("mismatch");
  if (options.locked) cell.classList.add("locked");

  const hex = colorForCell(value);
  if (!hex) {
    cell.classList.add("empty");
    cell.textContent = "";
    return;
  }

  if (state.viewMode === "bw") {
    const bw = luminance(hex) >= state.bwThreshold ? "#ffffff" : "#000000";
    cell.classList.add("bw");
    cell.style.background = bw;
    cell.style.color = bw;
    cell.textContent = "";
    return;
  }

  cell.style.background = hex;
  cell.style.color = readableTextColor(hex);
  cell.textContent = String(value + 1);
}

function renderMatrix(container, matrix, type) {
  applyMatrixColumns(container);
  container.replaceChildren();
  matrix.forEach((value, index) => {
    const cell = document.createElement("button");
    cell.type = "button";
    const comparison = state.lastComparison?.matches?.[index];
    const showComparison = type === "scan" && state.lastComparison;
    paintCell(cell, value, {
      editable: true,
      match: showComparison ? comparison : undefined,
    });
    cell.setAttribute("aria-label", `${type}-${index + 1}`);
    cell.addEventListener("click", () => {
      matrix[index] = state.selectedColor;
      state.lastComparison = null;
      if (type === "target") invalidateProcessData();
      renderAll();
      saveState();
    });
    container.appendChild(cell);
  });
}

function renderSimulation() {
  applyMatrixColumns(els.simulationGrid);
  els.simulationGrid.replaceChildren();
  state.sim.forEach((value, index) => {
    const cell = document.createElement("div");
    paintCell(cell, value, {
      locked: state.locked[index],
      match: state.locked[index] ? true : undefined,
    });
    els.simulationGrid.appendChild(cell);
  });

  els.attemptCount.textContent = state.attempts.toLocaleString("zh-CN");
  els.attemptTime.textContent = formatDuration(state.attempts / normalizedAttemptRate());
  els.lockedCount.textContent = `${state.locked.filter(Boolean).length} / ${cellCount()}`;
  els.runSimulation.textContent = state.running ? "停止逐格锁定" : "运行逐格锁定";
  els.simDualTime.textContent = formatExhaustiveTimeFromBits(dualStateEntropy());
}

function renderPalette() {
  els.palette.replaceChildren();
  state.palette.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "palette-item";
    if (index === state.selectedColor) row.classList.add("selected");

    const swatch = document.createElement("button");
    swatch.type = "button";
    swatch.className = "swatch-button";
    swatch.style.background = item.hex;
    swatch.style.color = readableTextColor(item.hex);
    swatch.textContent = String(index + 1);
    swatch.addEventListener("click", () => {
      state.selectedColor = index;
      renderPalette();
    });

    const meta = document.createElement("div");
    meta.className = "palette-meta";
    const label = document.createElement("strong");
    label.textContent = item.name;
    const picker = document.createElement("input");
    picker.type = "color";
    picker.value = item.hex;
    picker.addEventListener("input", () => {
      item.hex = picker.value;
      state.lastComparison = null;
      invalidateProcessData();
      renderAll();
      saveState();
    });
    meta.append(label, picker);
    row.append(swatch, meta);
    els.palette.appendChild(row);
  });
}

function renderStatus() {
  const entropy = singleStateEntropy();
  els.entropyMetric.textContent = `${entropy.toFixed(1)} bit`;
  els.fullTime.textContent = formatExhaustiveTimeFromBits(entropy);

  if (!state.lastComparison) {
    els.matchStatus.className = "status-pill";
    els.matchStatus.textContent = "等待比对";
    els.matchMetric.textContent = `0 / ${cellCount()}`;
    els.openUrl.disabled = true;
    return;
  }

  const { matched, ok } = state.lastComparison;
  els.matchMetric.textContent = `${matched} / ${cellCount()}`;
  els.openUrl.disabled = !ok;
  els.matchStatus.className = ok ? "status-pill success" : "status-pill error";
  els.matchStatus.textContent = ok ? "匹配成功" : `未匹配 ${matched}/${cellCount()}`;
}

function drawChartLine(ctx, series, color, chart, yMax) {
  ctx.beginPath();
  series.forEach((point, index) => {
    const x = chart.left + (point.x / cellCount()) * chart.width;
    const y = chart.top + chart.height - (point.y / yMax) * chart.height;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawChartDot(ctx, point, color, chart, yMax) {
  const x = chart.left + (point.x / cellCount()) * chart.width;
  const y = chart.top + chart.height - (point.y / yMax) * chart.height;
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function evenlySpacedTicks(max, parts = 4) {
  return Array.from({ length: parts + 1 }, (_, index) => Math.round((max / parts) * index));
}

function drawLeakChart(fullSeries, bwSeries, dualSeries, knownCells) {
  const rect = els.leakChart.getBoundingClientRect();
  const width = Math.max(320, rect.width);
  const height = Math.max(240, rect.height);
  const dpr = window.devicePixelRatio || 1;
  els.leakChart.width = Math.round(width * dpr);
  els.leakChart.height = Math.round(height * dpr);
  leakChartContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  leakChartContext.clearRect(0, 0, width, height);

  const chart = {
    left: width < 520 ? 42 : 54,
    right: 18,
    top: 24,
    bottom: width < 520 ? 36 : 42,
  };
  chart.width = width - chart.left - chart.right;
  chart.height = height - chart.top - chart.bottom;

  const yMax = Math.max(10, Math.ceil(dualSeries[0].y / 10) * 10);
  const ctx = leakChartContext;
  ctx.fillStyle = "#fbfcfb";
  ctx.fillRect(0, 0, width, height);
  ctx.font = "12px Inter, system-ui, sans-serif";
  ctx.textBaseline = "middle";

  ctx.strokeStyle = "#d9e1dc";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#66736d";
  for (let i = 0; i <= 4; i += 1) {
    const value = (yMax / 4) * i;
    const y = chart.top + chart.height - (value / yMax) * chart.height;
    ctx.beginPath();
    ctx.moveTo(chart.left, y);
    ctx.lineTo(chart.left + chart.width, y);
    ctx.stroke();
    ctx.fillText(`${Math.round(value)}`, 6, y);
  }

  evenlySpacedTicks(cellCount()).forEach((value) => {
    const x = chart.left + (value / cellCount()) * chart.width;
    ctx.beginPath();
    ctx.moveTo(x, chart.top);
    ctx.lineTo(x, chart.top + chart.height);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillText(String(value), x, chart.top + chart.height + 22);
  });

  ctx.textAlign = "left";
  ctx.fillText("剩余熵 bit", chart.left, 10);
  ctx.textAlign = "right";
  ctx.fillText("暴露彩色格", chart.left + chart.width, height - 10);

  drawChartLine(ctx, dualSeries, "#7d3cff", chart, yMax);
  drawChartLine(ctx, fullSeries, "#006d77", chart, yMax);
  drawChartLine(ctx, bwSeries, "#17201d", chart, yMax);

  const fullPoint = fullSeries[knownCells];
  const bwPoint = bwSeries[knownCells];
  const dualPoint = dualSeries[knownCells];
  const markerX = chart.left + (knownCells / cellCount()) * chart.width;
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = "#8a9691";
  ctx.beginPath();
  ctx.moveTo(markerX, chart.top);
  ctx.lineTo(markerX, chart.top + chart.height);
  ctx.stroke();
  ctx.setLineDash([]);

  drawChartDot(ctx, fullPoint, "#006d77", chart, yMax);
  drawChartDot(ctx, bwPoint, "#17201d", chart, yMax);
  drawChartDot(ctx, dualPoint, "#7d3cff", chart, yMax);

  const legendX = width < 520 ? chart.left : chart.left + 12;
  const legendY = chart.top + 14;
  [
    ["#7d3cff", "双态认证"],
    ["#006d77", "只泄露彩色格"],
    ["#17201d", "整张黑白图已泄露"],
  ].forEach(([color, label], index) => {
    const y = legendY + index * 20;
    ctx.fillStyle = color;
    ctx.fillRect(legendX, y - 5, 18, 4);
    ctx.fillStyle = "#17201d";
    ctx.textAlign = "left";
    ctx.fillText(label, legendX + 26, y);
  });
}

function drawProcessRuns(ctx, runs, color, chart, attempts, alpha, lineWidth = 1.3, limit = attempts) {
  runs.forEach((run) => {
    ctx.beginPath();
    const maxIndex = Math.min(limit, run.length - 1);
    for (let index = 0; index <= maxIndex; index += 1) {
      const x = chart.left + (index / attempts) * chart.width;
      const y = chart.top + chart.height - (run[index] / cellCount()) * chart.height;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    ctx.globalAlpha = 1;
  });
}

function drawProcessChart() {
  if (!state.processData) state.processData = buildProcessData();
  const data = state.processData;
  const rect = els.processChart.getBoundingClientRect();
  const width = Math.max(420, rect.width);
  const height = Math.max(320, rect.height);
  const dpr = window.devicePixelRatio || 1;
  els.processChart.width = Math.round(width * dpr);
  els.processChart.height = Math.round(height * dpr);
  processChartContext.setTransform(dpr, 0, 0, dpr, 0, 0);

  const ctx = processChartContext;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  const chart = {
    left: width < 540 ? 48 : 66,
    right: 22,
    top: width < 540 ? 54 : 68,
    bottom: width < 540 ? 44 : 58,
  };
  chart.width = width - chart.left - chart.right;
  chart.height = height - chart.top - chart.bottom;

  ctx.font = "700 16px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#17201d";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText("随机解锁过程：最佳匹配格数随尝试次数变化", chart.left, 18);
  ctx.font = "12px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#66736d";
  ctx.fillText("每条细线是一条随机轨迹；纵轴为可视化指标，不应作为真实验证反馈暴露。", chart.left, 40);

  ctx.strokeStyle = "#d9e1dc";
  ctx.lineWidth = 1;
  ctx.font = "12px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#66736d";
  ctx.textBaseline = "middle";
  ctx.textAlign = "right";
  const yStep = Math.max(1, Math.ceil(cellCount() / 6));
  for (let value = 0; value <= cellCount(); value += yStep) {
    const y = chart.top + chart.height - (value / cellCount()) * chart.height;
    ctx.beginPath();
    ctx.moveTo(chart.left, y);
    ctx.lineTo(chart.left + chart.width, y);
    ctx.stroke();
    ctx.fillText(String(value), chart.left - 10, y);
  }
  ctx.textAlign = "center";
  const xTicks = 4;
  for (let i = 0; i <= xTicks; i += 1) {
    const value = Math.round((data.attempts / xTicks) * i);
    const x = chart.left + (value / data.attempts) * chart.width;
    ctx.beginPath();
    ctx.moveTo(x, chart.top);
    ctx.lineTo(x, chart.top + chart.height);
    ctx.stroke();
    ctx.fillText(value.toLocaleString("zh-CN"), x, chart.top + chart.height + 22);
  }

  ctx.strokeStyle = "#17201d";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(chart.left, chart.top);
  ctx.lineTo(chart.left, chart.top + chart.height);
  ctx.lineTo(chart.left + chart.width, chart.top + chart.height);
  ctx.stroke();

  const liveLimit = state.processLive ? state.processLive.index : data.attempts;
  drawProcessRuns(ctx, data.fullRuns, "#006d77", chart, data.attempts, 0.14, 1.2);
  drawProcessRuns(ctx, data.bwRuns, "#17201d", chart, data.attempts, 0.13, 1.2);

  if (state.processLive) {
    drawProcessRuns(ctx, [state.processLive.full], "#006d77", chart, data.attempts, 1, 3.2, liveLimit);
    drawProcessRuns(ctx, [state.processLive.bw], "#17201d", chart, data.attempts, 1, 3.2, liveLimit);
    const x = chart.left + (liveLimit / data.attempts) * chart.width;
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = "#8a9691";
    ctx.beginPath();
    ctx.moveTo(x, chart.top);
    ctx.lineTo(x, chart.top + chart.height);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const legendX = chart.left + chart.width - 210;
  const legendY = chart.top + 16;
  [
    ["#006d77", "完全未知九色"],
    ["#17201d", "黑白图已泄露"],
  ].forEach(([color, label], index) => {
    const y = legendY + index * 20;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(legendX, y);
    ctx.lineTo(legendX + 28, y);
    ctx.stroke();
    ctx.fillStyle = "#17201d";
    ctx.textAlign = "left";
    ctx.fillText(label, legendX + 36, y);
  });

  ctx.textAlign = "left";
  ctx.fillStyle = "#66736d";
  ctx.fillText("最佳匹配格数", 8, chart.top - 18);
  ctx.textAlign = "right";
  ctx.fillText("尝试次数", chart.left + chart.width, height - 14);
}

function renderProcessPanel() {
  if (!state.processData) state.processData = buildProcessData();
  const data = state.processData;
  els.processTrials.value = String(state.processTrials);
  els.processAttempts.value = String(state.processAttempts);
  els.processTrialsLabel.textContent = String(state.processTrials);
  els.processAttemptsLabel.textContent = state.processAttempts.toLocaleString("zh-CN");
  const liveIndex = state.processLive?.index ?? 0;
  const liveFull = state.processLive?.full?.[liveIndex] ?? 0;
  const liveBw = state.processLive?.bw?.[liveIndex] ?? 0;
  els.processAttemptNow.textContent = liveIndex.toLocaleString("zh-CN");
  els.processBestNow.textContent = `彩 ${liveFull} / 黑白 ${liveBw} / ${cellCount()}`;
  els.processTimeNow.textContent = formatDuration(liveIndex / normalizedAttemptRate());
  els.processStatus.textContent = state.processAnimating
    ? "播放中"
    : `${data.trials} 条轨迹`;
  els.playProcess.textContent = state.processAnimating ? "停止播放" : "播放单次过程";
  els.processCaption.textContent =
    `当前图包含 ${data.trials} 条随机轨迹，每条 ${data.attempts.toLocaleString("zh-CN")} 次尝试；末端平均最佳匹配为：完整九色 ${averageLast(data.fullRuns).toFixed(1)} 格，黑白泄露 ${averageLast(data.bwRuns).toFixed(1)} 格。`;
  drawProcessChart();
}

function renderLeakage() {
  const knownCells = Math.min(cellCount(), Math.max(0, state.leakKnownCells));
  const buckets = paletteBuckets();
  const targetStats = targetBucketStats(buckets);
  const fullEntropy = remainingFullEntropy(knownCells);
  const bwEntropy = remainingBwEntropy(knownCells, targetStats.entropy);
  const dualEntropy = remainingDualEntropy(knownCells, targetStats.entropy);
  const fullSeries = Array.from({ length: cellCount() + 1 }, (_, x) => ({
    x,
    y: remainingFullEntropy(x),
  }));
  const bwSeries = Array.from({ length: cellCount() + 1 }, (_, x) => ({
    x,
    y: remainingBwEntropy(x, targetStats.entropy),
  }));
  const dualSeries = Array.from({ length: cellCount() + 1 }, (_, x) => ({
    x,
    y: remainingDualEntropy(x, targetStats.entropy),
  }));

  els.leakKnownCells.value = String(knownCells);
  els.leakKnownCellsLabel.textContent = String(knownCells);
  els.attemptRate.value = String(normalizedAttemptRate());
  els.leakFullTime.textContent = formatExhaustiveTimeFromBits(fullEntropy);
  els.leakBwTime.textContent = formatExhaustiveTimeFromBits(bwEntropy);
  els.leakDualTime.textContent = formatExhaustiveTimeFromBits(dualEntropy);
  els.leakBwOdds.textContent = formatCandidatesFromBits(bwEntropy);
  els.leakBucketSummary.textContent = `黑 ${buckets.dark} 色 / 白 ${buckets.light} 色`;
  els.leakNote.textContent =
    `当前目标黑格 ${targetStats.dark}、白格 ${targetStats.light}；黑白泄露后的 A 态仍有 ${targetStats.entropy.toFixed(1)} bit。紫线表示双态认证：A 态按当前泄露计算，B 态保持未泄露，因此总剩余为 ${dualEntropy.toFixed(1)} bit。`;
  drawLeakChart(fullSeries, bwSeries, dualSeries, knownCells);
}

async function renderCode() {
  const code = matrixToCode(state.target);
  els.targetCode.textContent = code.match(/.{1,6}/g)?.join(" ") ?? code;
  const hash = await sha256(code);
  els.targetHash.textContent = hash.startsWith("当前") ? hash : hash.slice(0, 32);
}

function renderAll() {
  renderMatrixMetadata();
  els.bwThresholdLabel.textContent = String(state.bwThreshold);
  renderMatrix(els.targetGrid, state.target, "target");
  renderMatrix(els.scanGrid, state.scan, "scan");
  renderSimulation();
  renderPalette();
  renderStatus();
  renderDefenseStory();
  renderLeakage();
  renderProcessPanel();
  renderAreaEquivalence();
  renderPhoneDemo();
  void renderCode();
}

function compareMatrices() {
  const matches = state.target.map((value, index) => value !== null && value === state.scan[index]);
  const matched = matches.filter(Boolean).length;
  const ok = matched === cellCount();
  state.lastComparison = { matches, matched, ok };
  renderAll();

  if (ok && els.autoOpen.checked) {
    openUnlockUrl();
  }
}

function openUnlockUrl() {
  if (!state.lastComparison?.ok) return;
  const url = els.unlockUrl.value.trim();
  if (!url) return;
  window.open(url, "_blank", "noopener");
}

function resetSimulationState() {
  state.sim = emptyMatrix();
  state.locked = Array(cellCount()).fill(false);
  state.currentLockIndex = 0;
  state.attempts = 0;
  state.running = false;
  renderSimulation();
}

function simulationStep() {
  if (state.currentLockIndex >= cellCount()) {
    state.running = false;
    return;
  }
  const index = state.currentLockIndex;
  const value = secureRandomColorIndex();
  state.sim[index] = value;
  state.attempts += 1;
  if (value === state.target[index]) {
    state.locked[index] = true;
    state.currentLockIndex += 1;
  }
}

function runSimulationLoop() {
  if (!state.running) return;
  for (let i = 0; i < 80 && state.running; i += 1) {
    simulationStep();
  }
  renderSimulation();
  if (state.currentLockIndex >= cellCount()) {
    state.running = false;
    renderSimulation();
    return;
  }
  requestAnimationFrame(runSimulationLoop);
}

function averagePatch(ctx, x, y, size) {
  const left = Math.max(0, Math.floor(x - size / 2));
  const top = Math.max(0, Math.floor(y - size / 2));
  const patchSize = Math.max(1, Math.floor(size));
  const image = ctx.getImageData(left, top, patchSize, patchSize).data;
  let r = 0;
  let g = 0;
  let b = 0;
  let count = 0;
  for (let i = 0; i < image.length; i += 4) {
    r += image[i];
    g += image[i + 1];
    b += image[i + 2];
    count += 1;
  }
  return { r: r / count, g: g / count, b: b / count };
}

function classifyColor(rgb) {
  let bestIndex = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  state.palette.forEach((item, index) => {
    const color = hexToRgb(item.hex);
    const dr = rgb.r - color.r;
    const dg = rgb.g - color.g;
    const db = rgb.b - color.b;
    const distance = Math.sqrt(dr * dr + dg * dg + db * db);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  });
  return { index: bestIndex, distance: bestDistance };
}

function scanCanvasIntoMatrix() {
  const width = els.captureCanvas.width;
  const height = els.captureCanvas.height;
  const sourceRatio = state.cols / state.rows;
  let scanWidth = width;
  let scanHeight = width / sourceRatio;
  if (scanHeight > height) {
    scanHeight = height;
    scanWidth = height * sourceRatio;
  }
  const offsetX = (width - scanWidth) / 2;
  const offsetY = (height - scanHeight) / 2;
  const cellWidth = scanWidth / state.cols;
  const cellHeight = scanHeight / state.rows;
  const patch = Math.min(cellWidth, cellHeight) * 0.32;
  const distances = [];

  state.scan = Array.from({ length: cellCount() }, (_, index) => {
    const row = Math.floor(index / state.cols);
    const col = index % state.cols;
    const rgb = averagePatch(
      canvasContext,
      offsetX + col * cellWidth + cellWidth / 2,
      offsetY + row * cellHeight + cellHeight / 2,
      patch,
    );
    const result = classifyColor(rgb);
    distances.push(result.distance);
    return result.index;
  });

  const meanDistance = distances.reduce((sum, value) => sum + value, 0) / distances.length;
  els.scanQuality.textContent = `平均色差 ${meanDistance.toFixed(1)}，已生成 ${matrixLabel()} 识别矩阵`;
  state.lastComparison = null;
  renderAll();
  saveState();
}

function drawImageToCanvas(image) {
  const targetRatio = state.cols / state.rows;
  let sourceWidth = image.naturalWidth;
  let sourceHeight = image.naturalWidth / targetRatio;
  if (sourceHeight > image.naturalHeight) {
    sourceHeight = image.naturalHeight;
    sourceWidth = image.naturalHeight * targetRatio;
  }
  const sourceX = (image.naturalWidth - sourceWidth) / 2;
  const sourceY = (image.naturalHeight - sourceHeight) / 2;
  canvasContext.clearRect(0, 0, els.captureCanvas.width, els.captureCanvas.height);
  canvasContext.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    els.captureCanvas.width,
    els.captureCanvas.height,
  );
}

function startProcessAnimation() {
  if (state.processAnimating) {
    state.processAnimating = false;
    renderProcessPanel();
    return;
  }
  if (!state.processData) state.processData = buildProcessData();
  const buckets = paletteBuckets();
  const knownCells = Math.min(cellCount(), Math.max(0, state.leakKnownCells));
  state.processLive = {
    bw: processTrajectory("bw", state.processAttempts, knownCells, buckets),
    full: processTrajectory("full", state.processAttempts, knownCells, buckets),
    index: 0,
  };
  state.processAnimating = true;

  const tick = () => {
    if (!state.processAnimating || !state.processLive) return;
    const step = Math.max(1, Math.ceil(state.processAttempts / 180));
    state.processLive.index = Math.min(state.processAttempts, state.processLive.index + step);
    renderProcessPanel();
    if (state.processLive.index >= state.processAttempts) {
      state.processAnimating = false;
      renderProcessPanel();
      return;
    }
    requestAnimationFrame(tick);
  };
  tick();
}

function exportProcessPng() {
  drawProcessChart();
  const link = document.createElement("a");
  link.download = "uv-color-key-random-unlock-figure.png";
  link.href = els.processChart.toDataURL("image/png");
  link.click();
}

function saveState() {
  const payload = {
    rows: state.rows,
    cols: state.cols,
    palette: state.palette,
    target: state.target,
    dualTarget: state.dualTarget,
    scan: state.scan,
    bwThreshold: state.bwThreshold,
    attemptsPerSecond: state.attemptsPerSecond,
    processAttempts: state.processAttempts,
    processTrials: state.processTrials,
    alarmHours: state.alarmHours,
    attackElapsedHours: state.attackElapsedHours,
    alarmTriggered: state.alarmTriggered,
    rotationCount: state.rotationCount,
    solventMap: state.solventMap,
    dualVerifiedA: state.dualVerifiedA,
    dualVerifiedB: state.dualVerifiedB,
    unlockUrl: els.unlockUrl.value,
    autoOpen: els.autoOpen.checked,
  };
  writeStorage(STORAGE_KEY, JSON.stringify(payload));
}

function loadState() {
  const saved = readStorage(STORAGE_KEY);
  if (!saved) return false;
  try {
    const payload = JSON.parse(saved);
    state.rows = clampInteger(payload.rows, MIN_MATRIX_SIDE, MAX_MATRIX_SIDE, DEFAULT_ROWS);
    state.cols = clampInteger(payload.cols, MIN_MATRIX_SIDE, MAX_MATRIX_SIDE, DEFAULT_COLS);
    state.palette = payload.palette?.length === 9 ? payload.palette : structuredClone(DEFAULT_PALETTE);
    state.target = payload.target?.length === cellCount() ? payload.target : randomMatrix();
    state.dualTarget =
      payload.dualTarget?.length === cellCount() ? payload.dualTarget : randomMatrix();
    state.scan = payload.scan?.length === cellCount() ? payload.scan : emptyMatrix();
    state.bwThreshold = Number.isFinite(payload.bwThreshold) ? payload.bwThreshold : 142;
    state.attemptsPerSecond =
      Number.isFinite(payload.attemptsPerSecond) && payload.attemptsPerSecond > 0
        ? payload.attemptsPerSecond
        : 1;
    state.processAttempts =
      Number.isFinite(payload.processAttempts) && payload.processAttempts > 0
        ? payload.processAttempts
        : 600;
    state.processTrials =
      Number.isFinite(payload.processTrials) && payload.processTrials > 0
        ? payload.processTrials
        : 28;
    state.alarmHours =
      Number.isFinite(payload.alarmHours) && payload.alarmHours > 0 ? payload.alarmHours : 24;
    state.attackElapsedHours =
      Number.isFinite(payload.attackElapsedHours) && payload.attackElapsedHours >= 0
        ? payload.attackElapsedHours
        : 0;
    state.alarmTriggered = Boolean(payload.alarmTriggered);
    state.rotationCount =
      Number.isFinite(payload.rotationCount) && payload.rotationCount >= 0
        ? payload.rotationCount
        : 0;
    state.solventMap = Array.isArray(payload.solventMap) ? payload.solventMap : [];
    state.dualVerifiedA = Boolean(payload.dualVerifiedA);
    state.dualVerifiedB = Boolean(payload.dualVerifiedB);
    els.unlockUrl.value = payload.unlockUrl || "https://example.com";
    els.autoOpen.checked = Boolean(payload.autoOpen);
    return true;
  } catch {
    return false;
  }
}

function bindEvents() {
  document.querySelectorAll("[data-view-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      state.viewMode = button.dataset.viewMode;
      document.querySelectorAll("[data-view-mode]").forEach((item) => {
        item.classList.toggle("active", item === button);
      });
      renderAll();
    });
  });

  els.bwThreshold.addEventListener("input", () => {
    state.bwThreshold = Number(els.bwThreshold.value);
    invalidateProcessData();
    renderAll();
    saveState();
  });

  els.applyMatrixSize.addEventListener("click", applyMatrixSizeFromInputs);
  [els.rowCount, els.colCount].forEach((input) => {
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") applyMatrixSizeFromInputs();
    });
  });

  els.leakKnownCells.addEventListener("input", () => {
    state.leakKnownCells = Math.min(cellCount(), Number(els.leakKnownCells.value));
    invalidateProcessData();
    renderLeakage();
    renderProcessPanel();
  });

  els.attemptRate.addEventListener("input", () => {
    const value = Number(els.attemptRate.value);
    if (!Number.isFinite(value) || value <= 0) return;
    state.attemptsPerSecond = value;
    renderSimulation();
    renderStatus();
    renderLeakage();
    renderProcessPanel();
    renderDualAuthPanel();
    saveState();
  });

  els.alarmHours.addEventListener("input", () => {
    const value = Number(els.alarmHours.value);
    if (!Number.isFinite(value) || value <= 0) return;
    state.alarmHours = value;
    state.alarmTriggered = state.attackElapsedHours >= state.alarmHours;
    renderDefenseStory();
    saveState();
  });

  els.processTrials.addEventListener("input", () => {
    state.processTrials = Number(els.processTrials.value);
    invalidateProcessData();
    renderProcessPanel();
  });

  els.processAttempts.addEventListener("input", () => {
    state.processAttempts = Number(els.processAttempts.value);
    invalidateProcessData();
    renderProcessPanel();
  });

  els.redrawProcess.addEventListener("click", () => {
    invalidateProcessData();
    renderProcessPanel();
  });

  els.playProcess.addEventListener("click", startProcessAnimation);
  els.exportProcess.addEventListener("click", exportProcessPng);
  els.simulateDayAttack.addEventListener("click", () => {
    simulateAttackWindow(24);
  });
  els.rotateSolventKey.addEventListener("click", rotateKeyWithSolvent);
  els.resetDefense.addEventListener("click", () => {
    state.attackElapsedHours = 0;
    state.alarmTriggered = false;
    renderDefenseStory();
    saveState();
  });
  els.verifyStateA.addEventListener("click", () => {
    state.dualVerifiedA = true;
    state.dualVerifiedB = false;
    renderDualAuthPanel();
    saveState();
  });
  els.verifyStateB.addEventListener("click", () => {
    if (!state.dualVerifiedA) return;
    state.dualVerifiedB = true;
    renderDualAuthPanel();
    saveState();
  });
  els.resetDualAuth.addEventListener("click", () => {
    state.dualVerifiedA = false;
    state.dualVerifiedB = false;
    renderDualAuthPanel();
    saveState();
  });
  els.regenerateStateB.addEventListener("click", () => {
    state.dualTarget = randomMatrix();
    state.dualVerifiedB = false;
    renderDualAuthPanel();
    renderAreaEquivalence();
    renderPhoneDemo();
    saveState();
  });
  els.playPhoneDemo.addEventListener("click", playPhoneDemo);
  els.nextPhoneStep.addEventListener("click", () => {
    stopPhoneDemo();
    advancePhoneStep();
  });
  els.resetPhoneDemo.addEventListener("click", () => {
    stopPhoneDemo();
    state.phoneStep = 0;
    renderPhoneDemo();
  });

  window.addEventListener("resize", () => {
    renderLeakage();
    renderProcessPanel();
  });

  els.unlockUrl.addEventListener("change", saveState);
  els.autoOpen.addEventListener("change", saveState);

  els.generateTarget.addEventListener("click", () => {
    state.target = randomMatrix();
    state.lastComparison = null;
    state.attackElapsedHours = 0;
    state.alarmTriggered = false;
    state.dualVerifiedA = false;
    state.dualVerifiedB = false;
    state.phoneStep = 0;
    stopPhoneDemo();
    invalidateProcessData();
    resetSimulationState();
    renderAll();
    saveState();
  });

  els.copyTargetToScan.addEventListener("click", () => {
    state.scan = [...state.target];
    state.lastComparison = null;
    renderAll();
    saveState();
  });

  els.compareNow.addEventListener("click", compareMatrices);
  els.openUrl.addEventListener("click", openUnlockUrl);

  els.resetPalette.addEventListener("click", () => {
    state.palette = structuredClone(DEFAULT_PALETTE);
    state.lastComparison = null;
    invalidateProcessData();
    renderAll();
    saveState();
  });

  els.clearScan.addEventListener("click", () => {
    state.scan = emptyMatrix();
    state.lastComparison = null;
    renderAll();
    saveState();
  });

  els.randomScan.addEventListener("click", () => {
    state.scan = randomMatrix();
    state.lastComparison = null;
    renderAll();
    saveState();
  });

  els.imageInput.addEventListener("change", () => {
    const file = els.imageInput.files?.[0];
    if (!file) return;
    const image = new Image();
    image.addEventListener("load", () => {
      drawImageToCanvas(image);
      scanCanvasIntoMatrix();
      URL.revokeObjectURL(image.src);
    });
    image.src = URL.createObjectURL(file);
  });

  els.startCamera.addEventListener("click", async () => {
    try {
      if (state.stream) {
        state.stream.getTracks().forEach((track) => track.stop());
        state.stream = null;
        els.cameraVideo.srcObject = null;
        document.querySelector(".capture-frame").classList.remove("camera-on");
        els.startCamera.textContent = "启动相机";
        return;
      }
      state.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1080 }, height: { ideal: 1080 } },
        audio: false,
      });
      els.cameraVideo.srcObject = state.stream;
      await els.cameraVideo.play();
      document.querySelector(".capture-frame").classList.add("camera-on");
      els.startCamera.textContent = "关闭相机";
    } catch (error) {
      els.scanQuality.textContent = `相机不可用：${error.message}`;
    }
  });

  els.snapCamera.addEventListener("click", () => {
    if (!state.stream || !els.cameraVideo.videoWidth) return;
    canvasContext.drawImage(
      els.cameraVideo,
      0,
      0,
      els.captureCanvas.width,
      els.captureCanvas.height,
    );
    scanCanvasIntoMatrix();
  });

  els.scanCanvas.addEventListener("click", scanCanvasIntoMatrix);

  els.resetSimulation.addEventListener("click", resetSimulationState);
  els.stepSimulation.addEventListener("click", () => {
    simulationStep();
    renderSimulation();
  });
  els.runSimulation.addEventListener("click", () => {
    state.running = !state.running;
    renderSimulation();
    if (state.running) runSimulationLoop();
  });
}

function init() {
  if (!loadState()) {
    state.target = randomMatrix();
    state.dualTarget = randomMatrix();
    state.scan = emptyMatrix();
  }
  state.sim = emptyMatrix();
  state.locked = Array(cellCount()).fill(false);
  ensureSolventMap();
  ensureDualTarget();
  els.bwThreshold.value = String(state.bwThreshold);
  els.rowCount.value = String(state.rows);
  els.colCount.value = String(state.cols);
  els.attemptRate.value = String(state.attemptsPerSecond);
  els.processTrials.value = String(state.processTrials);
  els.processAttempts.value = String(state.processAttempts);
  els.alarmHours.value = String(state.alarmHours);
  bindEvents();
  renderAll();
  saveState();
}

init();
