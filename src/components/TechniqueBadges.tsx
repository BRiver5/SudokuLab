import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTheme } from "../theme";
import { staggerDelay } from "../theme/motion";
import type { Tier } from "../lib/sudoku";

const TIERS: { key: Tier; label: string }[] = [
  { key: "singles", label: "Singles" },
  { key: "pairs", label: "Pairs" },
  { key: "guess", label: "Guesswork" },
];
const TIER_RANK: Record<Tier, number> = { singles: 0, pairs: 1, guess: 2 };

// "Отпечаток сложности" — какую технику решения реально требует этот
// паззл, а не просто ярлык Easy/Medium/Hard. Прямо визуализирует то, что
// считает generatePuzzle()/rateDifficulty() в src/lib/sudoku.ts.
export function TechniqueBadges({ tier }: { tier: Tier }) {
  const theme = useTheme();
  const rank = TIER_RANK[tier];

  return (
    <View style={{ flexDirection: "row", gap: theme.spacing.sm }}>
      {TIERS.map((t, i) => {
        const active = i <= rank;
        const isCurrent = i === rank;
        return (
          <Animated.View key={t.key} entering={FadeInDown.delay(staggerDelay(i)).duration(400)} style={{ flex: 1 }}>
            <View
              style={{
                paddingVertical: theme.spacing.sm,
                borderRadius: theme.radius.md,
                alignItems: "center",
                backgroundColor: isCurrent ? theme.colors.accent : active ? theme.colors.accent + "22" : theme.colors.surfaceAlt,
              }}
            >
              <Text
                style={{
                  color: isCurrent ? theme.colors.onAccent : active ? theme.colors.ink : theme.colors.inkFaint,
                  ...theme.typography.label,
                }}
              >
                {t.label}
              </Text>
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}
