import { Text, View } from "react-native";
import { Eraser } from "lucide-react-native";
import { useTheme } from "../theme";
import { haptics } from "../services/haptics";
import { PressableScale } from "./PressableScale";

export function NumberPad({
  board,
  onDigit,
  onErase,
  disabled,
}: {
  board: number[];
  onDigit: (digit: number) => void;
  onErase: () => void;
  disabled?: boolean;
}) {
  const theme = useTheme();
  const counts = new Array(10).fill(0);
  board.forEach((v) => {
    if (v) counts[v]++;
  });

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm, justifyContent: "center" }}>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
        const used = counts[digit] >= 9;
        return (
          <PressableScale
            key={digit}
            disabled={used || disabled}
            onPress={() => {
              haptics.tap();
              onDigit(digit);
            }}
            style={{
              width: 44,
              height: 44,
              borderRadius: theme.radius.md,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              opacity: used ? 0.3 : 1,
            }}
          >
            <Text style={{ color: theme.colors.ink, fontSize: 18, fontWeight: "600" }}>{digit}</Text>
          </PressableScale>
        );
      })}
      <PressableScale
        disabled={disabled}
        onPress={() => {
          haptics.tap();
          onErase();
        }}
        style={{
          width: 44,
          height: 44,
          borderRadius: theme.radius.md,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.border,
        }}
      >
        <Eraser size={18} color={theme.colors.inkMuted} />
      </PressableScale>
    </View>
  );
}
