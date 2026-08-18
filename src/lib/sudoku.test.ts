import { test } from "node:test";
import assert from "node:assert/strict";
import {
  generateSolvedBoard,
  countSolutions,
  generatePuzzle,
  generatePuzzleAsync,
  rateDifficulty,
  conflictsAt,
  isCompleteValidBoard,
  type Difficulty,
} from "./sudoku.ts";

function mulberry32(seed: number) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("generateSolvedBoard — produces a fully valid complete board", () => {
  const board = generateSolvedBoard(mulberry32(1));
  assert.equal(isCompleteValidBoard(board), true);
});

test("generateSolvedBoard — same seed produces an identical board", () => {
  const a = generateSolvedBoard(mulberry32(42));
  const b = generateSolvedBoard(mulberry32(42));
  assert.deepEqual(a, b);
});

test("countSolutions — a fully solved board has exactly one solution", () => {
  const board = generateSolvedBoard(mulberry32(2));
  assert.equal(countSolutions(board, 2), 1);
});

test("countSolutions — a board with a duplicate digit in a row has zero solutions", () => {
  const board = generateSolvedBoard(mulberry32(3));
  const broken = [...board];
  // Force two cells in row 0 to share the same digit — unsolvable.
  broken[1] = broken[0];
  assert.equal(countSolutions(broken, 2), 0);
});

test("countSolutions — an empty board has more than one solution (capped at the limit)", () => {
  const empty = new Array(81).fill(0);
  assert.equal(countSolutions(empty, 2), 2);
});

test("conflictsAt — detects a same-row duplicate, ignores non-conflicting cells", () => {
  const board = generateSolvedBoard(mulberry32(4));
  const broken = [...board];
  broken[1] = broken[0];
  assert.equal(conflictsAt(broken, 0), true);
  assert.equal(conflictsAt(broken, 1), true);
  assert.equal(conflictsAt(board, 0), false);
});

for (const difficulty of ["easy", "medium", "hard"] as Difficulty[]) {
  test(`generatePuzzle (${difficulty}) — given cells match the solution exactly`, () => {
    const { puzzle, solution } = generatePuzzle(difficulty, 7);
    puzzle.forEach((v, i) => {
      if (v !== 0) assert.equal(v, solution[i], `cell ${i} should match the solution`);
    });
  });

  test(`generatePuzzle (${difficulty}) — has exactly one solution`, () => {
    const { puzzle } = generatePuzzle(difficulty, 7);
    assert.equal(countSolutions(puzzle, 2), 1);
  });

  test(`generatePuzzle (${difficulty}) — same seed produces an identical puzzle`, () => {
    const a = generatePuzzle(difficulty, 99);
    const b = generatePuzzle(difficulty, 99);
    assert.deepEqual(a.puzzle, b.puzzle);
    assert.deepEqual(a.solution, b.solution);
  });

  test(`generatePuzzle (${difficulty}) — never rates harder than its own target tier`, () => {
    const { puzzle } = generatePuzzle(difficulty, 7);
    const { tier } = rateDifficulty(puzzle);
    const rank: Record<string, number> = { singles: 0, pairs: 1, guess: 2 };
    const ceiling = { easy: 0, medium: 1, hard: 2 }[difficulty];
    assert.ok(rank[tier] <= ceiling, `${difficulty} puzzle rated as tier "${tier}"`);
  });

  test(`generatePuzzleAsync (${difficulty}) — produces the exact same result as generatePuzzle for the same seed`, async () => {
    const sync = generatePuzzle(difficulty, 55);
    const async_ = await generatePuzzleAsync(difficulty, 55);
    assert.deepEqual(async_.puzzle, sync.puzzle);
    assert.deepEqual(async_.solution, sync.solution);
  });
}

test("generatePuzzle (easy) — solvable by singles alone", () => {
  const { puzzle } = generatePuzzle("easy", 13);
  const { solved, tier } = rateDifficulty(puzzle);
  assert.equal(solved, true);
  assert.equal(tier, "singles");
});

test("generatePuzzle — harder difficulties remove at least as many cells as easier ones for the same seed", () => {
  const easy = generatePuzzle("easy", 21);
  const medium = generatePuzzle("medium", 21);
  const hard = generatePuzzle("hard", 21);
  const givens = (b: number[]) => b.filter((v) => v !== 0).length;
  assert.ok(givens(hard.puzzle) <= givens(medium.puzzle), "hard should not have more givens than medium");
  assert.ok(givens(medium.puzzle) <= givens(easy.puzzle), "medium should not have more givens than easy");
});
