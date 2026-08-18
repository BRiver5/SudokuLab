// Генератор судоку с оценкой сложности по требуемой технике решения (не по
// числу подсказок): для каждого целевого уровня генератор убирает ячейки,
// пока итоговый паззл ещё решается допустимой для этого уровня техникой и
// сохраняет единственность решения. Чистые функции без React, детерминированы
// по seed. См. тесты в sudoku.test.ts.

export type Difficulty = "easy" | "medium" | "hard";
export type Tier = "singles" | "pairs" | "guess";

const SIZE = 9;
const CELLS = 81;

function mulberry32(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function rowOf(index: number): number {
  return Math.floor(index / SIZE);
}
export function colOf(index: number): number {
  return index % SIZE;
}
export function boxOf(index: number): number {
  return Math.floor(rowOf(index) / 3) * 3 + Math.floor(colOf(index) / 3);
}

const ROW_UNITS: number[][] = Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => r * 9 + c));
const COL_UNITS: number[][] = Array.from({ length: 9 }, (_, c) => Array.from({ length: 9 }, (_, r) => r * 9 + c));
const BOX_UNITS: number[][] = Array.from({ length: 9 }, (_, b) => {
  const boxRow = Math.floor(b / 3) * 3;
  const boxCol = (b % 3) * 3;
  const cells: number[] = [];
  for (let r = boxRow; r < boxRow + 3; r++) for (let c = boxCol; c < boxCol + 3; c++) cells.push(r * 9 + c);
  return cells;
});
const ALL_UNITS: number[][] = [...ROW_UNITS, ...COL_UNITS, ...BOX_UNITS];

const PEERS: number[][] = Array.from({ length: 81 }, (_, i) => {
  const set = new Set<number>();
  for (const j of ROW_UNITS[rowOf(i)]) if (j !== i) set.add(j);
  for (const j of COL_UNITS[colOf(i)]) if (j !== i) set.add(j);
  for (const j of BOX_UNITS[boxOf(i)]) if (j !== i) set.add(j);
  return [...set];
});

export function peersOf(index: number): number[] {
  return PEERS[index];
}

function isValidPlacement(board: number[], index: number, digit: number): boolean {
  for (const p of PEERS[index]) if (board[p] === digit) return false;
  return true;
}

export function conflictsAt(board: number[], index: number): boolean {
  const digit = board[index];
  if (digit === 0) return false;
  for (const p of PEERS[index]) if (board[p] === digit) return true;
  return false;
}

export function isCompleteValidBoard(board: number[]): boolean {
  if (board.length !== CELLS || board.some((v) => v < 1 || v > 9)) return false;
  return ALL_UNITS.every((unit) => new Set(unit.map((i) => board[i])).size === 9);
}

// Случайная заполненная доска через backtracking со случайным порядком
// цифр — стандартный, быстрый способ получить валидное полное решение.
export function generateSolvedBoard(rng: () => number): number[] {
  const board = new Array(CELLS).fill(0);

  function fill(index: number): boolean {
    if (index === CELLS) return true;
    for (const digit of shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9], rng)) {
      if (isValidPlacement(board, index, digit)) {
        board[index] = digit;
        if (fill(index + 1)) return true;
        board[index] = 0;
      }
    }
    return false;
  }

  fill(0);
  return board;
}

// Brute-force решатель, считающий решения до limit — используется, чтобы
// проверить единственность решения при удалении ячеек, не более того.
export function countSolutions(board: number[], limit = 2): number {
  const b = [...board];

  // Сами данные (уже заполненные) ячейки могут конфликтовать друг с другом
  // на невалидном входе — solve() ниже пропускает непустые клетки не
  // перепроверяя их, так что без этой проверки конфликт в givens тихо
  // считается "решённым" вместо 0 решений.
  for (let i = 0; i < CELLS; i++) {
    if (b[i] !== 0 && conflictsAt(b, i)) return 0;
  }

  let count = 0;

  function solve(index: number): void {
    if (count >= limit) return;
    while (index < CELLS && b[index] !== 0) index++;
    if (index === CELLS) {
      count++;
      return;
    }
    for (let digit = 1; digit <= 9; digit++) {
      if (isValidPlacement(b, index, digit)) {
        b[index] = digit;
        solve(index + 1);
        b[index] = 0;
        if (count >= limit) return;
      }
    }
  }

  solve(0);
  return count;
}

function computeCandidates(board: number[]): Set<number>[] {
  return board.map((v, i) => {
    if (v !== 0) return new Set<number>();
    const candidates = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const p of PEERS[i]) if (board[p] !== 0) candidates.delete(board[p]);
    return candidates;
  });
}

function applyHiddenSingles(board: number[], candidates: Set<number>[], fillCell: (i: number, d: number) => void): boolean {
  let changed = false;
  for (const unit of ALL_UNITS) {
    for (let digit = 1; digit <= 9; digit++) {
      const cells = unit.filter((i) => board[i] === 0 && candidates[i].has(digit));
      if (cells.length === 1) {
        fillCell(cells[0], digit);
        changed = true;
      }
    }
  }
  return changed;
}

function setsEqual(a: Set<number>, b: Set<number>): boolean {
  return a.size === b.size && [...a].every((v) => b.has(v));
}

// Наши пары: две ячейки одного юнита с одинаковым набором ровно из 2
// кандидатов — эти 2 цифры можно убрать из кандидатов остальных ячеек юнита.
function applyNakedPairs(board: number[], candidates: Set<number>[]): boolean {
  let changed = false;
  for (const unit of ALL_UNITS) {
    const empty = unit.filter((i) => board[i] === 0);
    for (let a = 0; a < empty.length; a++) {
      if (candidates[empty[a]].size !== 2) continue;
      for (let b = a + 1; b < empty.length; b++) {
        if (!setsEqual(candidates[empty[a]], candidates[empty[b]])) continue;
        for (const i of empty) {
          if (i === empty[a] || i === empty[b]) continue;
          for (const d of candidates[empty[a]]) {
            if (candidates[i].delete(d)) changed = true;
          }
        }
      }
    }
  }
  return changed;
}

// Pointing pairs / box-line reduction: если внутри бокса все кандидаты на
// цифру лежат в одной строке/столбце, эту цифру можно убрать из остальной
// части этой строки/столбца за пределами бокса.
function applyPointingPairs(board: number[], candidates: Set<number>[]): boolean {
  let changed = false;
  for (const box of BOX_UNITS) {
    for (let digit = 1; digit <= 9; digit++) {
      const cells = box.filter((i) => board[i] === 0 && candidates[i].has(digit));
      if (cells.length < 2) continue;
      const rows = new Set(cells.map(rowOf));
      const cols = new Set(cells.map(colOf));
      if (rows.size === 1) {
        for (const i of ROW_UNITS[[...rows][0]]) {
          if (!box.includes(i) && board[i] === 0 && candidates[i].delete(digit)) changed = true;
        }
      }
      if (cols.size === 1) {
        for (const i of COL_UNITS[[...cols][0]]) {
          if (!box.includes(i) && board[i] === 0 && candidates[i].delete(digit)) changed = true;
        }
      }
    }
  }
  return changed;
}

export type DifficultyRating = { solved: boolean; tier: Tier };

// "Человеческий" решатель: применяет техники по нарастающей сложности и
// запоминает, самую сложную из них пришлось задействовать. Если застрял,
// не решив полностью — паззл требует угадывания/перебора ("guess").
export function rateDifficulty(puzzle: number[]): DifficultyRating {
  const board = [...puzzle];
  const candidates = computeCandidates(board);

  function fillCell(i: number, digit: number) {
    board[i] = digit;
    candidates[i] = new Set();
    for (const p of PEERS[i]) candidates[p]?.delete(digit);
  }

  let usedPairs = false;
  let progress = true;
  while (progress) {
    progress = false;

    for (let i = 0; i < CELLS; i++) {
      if (board[i] === 0 && candidates[i].size === 1) {
        fillCell(i, [...candidates[i]][0]);
        progress = true;
      }
    }
    if (progress) continue;

    if (applyHiddenSingles(board, candidates, fillCell)) {
      progress = true;
      continue;
    }

    const narrowed = applyNakedPairs(board, candidates) || applyPointingPairs(board, candidates);
    if (narrowed) {
      usedPairs = true;
      progress = true;
    }
  }

  const solved = board.every((v) => v !== 0);
  return { solved, tier: !solved ? "guess" : usedPairs ? "pairs" : "singles" };
}

const TIER_RANK: Record<Tier, number> = { singles: 0, pairs: 1, guess: 2 };
const TARGET_TIER: Record<Difficulty, Tier> = { easy: "singles", medium: "pairs", hard: "guess" };

export type GeneratedSudoku = { puzzle: number[]; solution: number[]; difficulty: Difficulty; seed: number };

// Начинает с полного решения и убирает ячейки в случайном порядке, оставляя
// удаление только если решение остаётся единственным И итоговая сложность
// (по технике) не превышает целевую для этого уровня. Для "hard" условие
// по технике никогда не блокирует удаление — убирается максимум возможного
// при сохранении единственности решения.
export function generatePuzzle(difficulty: Difficulty, seed: number): GeneratedSudoku {
  const rng = mulberry32(seed);
  const solution = generateSolvedBoard(rng);
  const puzzle = [...solution];
  const order = shuffled(
    Array.from({ length: CELLS }, (_, i) => i),
    rng
  );
  const targetRank = TIER_RANK[TARGET_TIER[difficulty]];

  for (const i of order) {
    if (puzzle[i] === 0) continue;
    const backup = puzzle[i];
    puzzle[i] = 0;

    if (countSolutions(puzzle, 2) !== 1) {
      puzzle[i] = backup;
      continue;
    }

    const { tier } = rateDifficulty(puzzle);
    if (TIER_RANK[tier] > targetRank) {
      puzzle[i] = backup;
    }
  }

  return { puzzle, solution, difficulty, seed };
}

// Same algorithm as generatePuzzle (identical seed → identical result — see
// the determinism test), but yields to the JS thread every few cells instead
// of running the whole removal loop in one uninterrupted block. On a phone
// (Hermes, no JIT) this loop is far slower than in Node/V8, and running it
// solid froze the UI — the "Forging..." label and difficulty picker
// couldn't repaint until generation finished. Chunking it doesn't reduce the
// total work, but it lets the bridge process UI updates between chunks.
export async function generatePuzzleAsync(difficulty: Difficulty, seed: number, yieldEvery = 6): Promise<GeneratedSudoku> {
  const rng = mulberry32(seed);
  const solution = generateSolvedBoard(rng);
  const puzzle = [...solution];
  const order = shuffled(
    Array.from({ length: CELLS }, (_, i) => i),
    rng
  );
  const targetRank = TIER_RANK[TARGET_TIER[difficulty]];

  for (let idx = 0; idx < order.length; idx++) {
    const i = order[idx];
    if (puzzle[i] !== 0) {
      const backup = puzzle[i];
      puzzle[i] = 0;

      if (countSolutions(puzzle, 2) !== 1) {
        puzzle[i] = backup;
      } else {
        const { tier } = rateDifficulty(puzzle);
        if (TIER_RANK[tier] > targetRank) {
          puzzle[i] = backup;
        }
      }
    }

    if (idx % yieldEvery === yieldEvery - 1) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  return { puzzle, solution, difficulty, seed };
}
