# SudokuLab

**Every puzzle rated by the technique it actually takes to solve.**

SudokuLab generates sudoku puzzles right on your device — no two are ever
the same. Difficulty isn't just "fewer starting numbers": a human-style
solver rates each puzzle by which techniques it actually requires, from
simple deduction up to real guesswork, and the generator removes cells
until it hits exactly that target.

## Особенности

- Backtracking-генератор полного решения + brute-force проверка
  единственности решения при удалении ячеек
- "Человеческий" решатель (singles → pairs → pointing pairs) оценивает
  сложность по реально нужной технике, не по числу подсказок
- `TechniqueBadges` — отпечаток сложности паззла: какие техники
  задействованы, а какие нет
- Доска с подсветкой строки/столбца/бокса и всех клеток с тем же числом
- Подсказки, счётчик ошибок, таймер
- История решённых паззлов и статистика по сложности

## Стек

- Expo SDK 54 + expo-router, TypeScript
- `expo-sqlite` — вся persistence локально на устройстве, интернет не нужен
- `expo-haptics` — фидбек на вводе/ошибке

## Запуск

```bash
npm install
npx expo start
```

`a` — Android, `i` — iOS, либо QR-код через Expo Go.

## Структура проекта

```
app/(tabs)/    Play, History, Stats, Settings
src/
  theme/        палитра, типографика, отступы, анимации
  db/           expo-sqlite схема + миграции
  data/         puzzles, settings
  lib/          sudoku.ts (генератор + решатель, чистые функции + тесты), format, color
  components/   UI-примитивы + SudokuBoard, NumberPad, TechniqueBadges, NewPuzzleModal
tools/          генератор иконок, проверки, rename-скрипт
```

## Данные

Все данные хранятся локально на устройстве. Регистрации нет, интернет не
требуется для работы приложения.
