import { Text, View } from "react-native";
import { useTheme } from "../theme";
import { haptics } from "../services/haptics";
import { PressableScale } from "./PressableScale";
import { conflictsAt, rowOf, colOf, boxOf } from "../lib/sudoku";

// Сигнатурный виджет SudokuLab: сама доска — с толстыми границами боксов
// 3×3, подсветкой строки/столбца/бокса и всех клеток с тем же числом при
// выборе ячейки (классический sudoku-UX, но нигде больше в портфеле нет
// доски с таким многослойным выделением связей между клетками).
export function SudokuBoard({
  board,
  givens,
  selectedIndex,
  onSelect,
  cellSize,
}: {
  board: number[];
  givens: number[];
  selectedIndex: number | null;
  onSelect: (index: number) => void;
  cellSize: number;
}) {
  const theme = useTheme();
  const selectedDigit = selectedIndex !== null ? board[selectedIndex] : 0;
  const selectedRow = selectedIndex !== null ? rowOf(selectedIndex) : -1;
  const selectedCol = selectedIndex !== null ? colOf(selectedIndex) : -1;
  const selectedBox = selectedIndex !== null ? boxOf(selectedIndex) : -1;

  return (
    <View style={{ borderWidth: 2, borderColor: theme.colors.ink, borderRadius: theme.radius.sm, overflow: "hidden" }}>
      {Array.from({ length: 9 }, (_, row) => (
        <View key={row} style={{ flexDirection: "row" }}>
          {Array.from({ length: 9 }, (_, col) => {
            const index = row * 9 + col;
            const digit = board[index];
            const isGiven = givens[index] !== 0;
            const isSelected = index === selectedIndex;
            const isPeer = row === selectedRow || col === selectedCol || boxOf(index) === selectedBox;
            const isSameDigit = selectedDigit !== 0 && digit === selectedDigit;
            const hasConflict = digit !== 0 && conflictsAt(board, index);

            let backgroundColor = theme.colors.surface;
            if (isSelected) backgroundColor = theme.colors.accent + "33";
            else if (isSameDigit) backgroundColor = theme.colors.accent + "1F";
            else if (isPeer) backgroundColor = theme.colors.surfaceAlt;

            return (
              <PressableScale
                key={col}
                onPress={() => {
                  haptics.tap();
                  onSelect(index);
                }}
                style={{
                  width: cellSize,
                  height: cellSize,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor,
                  borderRightWidth: col % 3 === 2 ? 2 : 0.5,
                  borderBottomWidth: row % 3 === 2 ? 2 : 0.5,
                  borderRightColor: col % 3 === 2 ? theme.colors.ink : theme.colors.border,
                  borderBottomColor: row % 3 === 2 ? theme.colors.ink : theme.colors.border,
                }}
              >
                {digit !== 0 ? (
                  <Text
                    style={{
                      fontSize: cellSize * 0.48,
                      fontWeight: isGiven ? "700" : "500",
                      color: hasConflict ? theme.colors.danger : isGiven ? theme.colors.ink : theme.colors.accent,
                    }}
                  >
                    {digit}
                  </Text>
                ) : null}
              </PressableScale>
            );
          })}
        </View>
      ))}
    </View>
  );
}
