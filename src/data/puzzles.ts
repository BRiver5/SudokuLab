import { getDb } from "../db/client";
import { generateId } from "../lib/id";
import type { Difficulty } from "../lib/sudoku";

export type Puzzle = {
  id: string;
  difficulty: Difficulty;
  seed: number;
  current: number[];
  mistakes: number;
  started_at: string;
  completed_at: string | null;
  duration_seconds: number | null;
  created_at: string;
};

type PuzzleRow = {
  id: string;
  difficulty: string;
  seed: number;
  current: string; // JSON
  mistakes: number;
  started_at: string;
  completed_at: string | null;
  duration_seconds: number | null;
  created_at: string;
};

function fromRow(row: PuzzleRow): Puzzle {
  return { ...row, difficulty: row.difficulty as Difficulty, current: JSON.parse(row.current) };
}

// Сама доска (givens/solution) нигде не хранится — она полностью
// восстанавливается из (difficulty, seed) через generatePuzzle(), персистится
// только то, что реально нельзя пересчитать: текущее заполнение игроком.
export async function getActivePuzzle(): Promise<Puzzle | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<PuzzleRow>(
    "SELECT * FROM puzzles WHERE completed_at IS NULL ORDER BY started_at DESC LIMIT 1;"
  );
  return row ? fromRow(row) : null;
}

export async function listPuzzles(): Promise<Puzzle[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<PuzzleRow>("SELECT * FROM puzzles WHERE completed_at IS NOT NULL ORDER BY completed_at DESC;");
  return rows.map(fromRow);
}

export async function startPuzzle(params: { difficulty: Difficulty; seed: number; givens: number[] }): Promise<Puzzle> {
  const db = await getDb();
  // Только один незавершённый паззл одновременно — начиная новый, забрасываем предыдущий.
  await db.runAsync("DELETE FROM puzzles WHERE completed_at IS NULL;");

  const now = new Date().toISOString();
  const puzzle: Puzzle = {
    id: generateId(),
    difficulty: params.difficulty,
    seed: params.seed,
    current: [...params.givens],
    mistakes: 0,
    started_at: now,
    completed_at: null,
    duration_seconds: null,
    created_at: now,
  };
  await db.runAsync(
    "INSERT INTO puzzles (id, difficulty, seed, current, mistakes, started_at, completed_at, duration_seconds, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);",
    [
      puzzle.id,
      puzzle.difficulty,
      puzzle.seed,
      JSON.stringify(puzzle.current),
      puzzle.mistakes,
      puzzle.started_at,
      puzzle.completed_at,
      puzzle.duration_seconds,
      puzzle.created_at,
    ]
  );
  return puzzle;
}

export async function saveProgress(id: string, current: number[], mistakes: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("UPDATE puzzles SET current = ?, mistakes = ? WHERE id = ?;", [JSON.stringify(current), mistakes, id]);
}

export async function completePuzzle(id: string, durationSeconds: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("UPDATE puzzles SET completed_at = ?, duration_seconds = ? WHERE id = ?;", [
    new Date().toISOString(),
    durationSeconds,
    id,
  ]);
}
