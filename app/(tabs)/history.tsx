import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Trophy } from "lucide-react-native";
import { useTheme } from "../../src/theme";
import { staggerDelay } from "../../src/theme/motion";
import { ScreenHeader } from "../../src/components/ScreenHeader";
import { Card } from "../../src/components/Card";
import { EmptyState } from "../../src/components/EmptyState";
import { listPuzzles, type Puzzle } from "../../src/data/puzzles";
import { formatDuration } from "../../src/lib/format";

export default function HistoryScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);

  useFocusEffect(
    useCallback(() => {
      listPuzzles().then(setPuzzles);
    }, [])
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + theme.spacing.lg,
          paddingHorizontal: theme.spacing.lg,
          paddingBottom: theme.spacing.xxxl,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="History" subtitle="Every puzzle you've forged and solved." />

        {puzzles.length === 0 ? (
          <EmptyState title="Nothing solved yet" description="Finish a puzzle in the Play tab to see it here." />
        ) : (
          <View style={{ gap: theme.spacing.sm }}>
            {puzzles.map((puzzle, i) => (
              <Animated.View key={puzzle.id} entering={FadeInDown.delay(staggerDelay(i)).duration(400)}>
                <Card style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.md }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      backgroundColor: theme.colors.accent + "1F",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Trophy size={18} color={theme.colors.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.colors.ink, ...theme.typography.body }}>
                      {puzzle.difficulty[0].toUpperCase() + puzzle.difficulty.slice(1)}
                    </Text>
                    <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>
                      {puzzle.completed_at?.slice(0, 10)} · {puzzle.mistakes} mistake{puzzle.mistakes === 1 ? "" : "s"}
                    </Text>
                  </View>
                  <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle }}>
                    {formatDuration(puzzle.duration_seconds ?? 0)}
                  </Text>
                </Card>
              </Animated.View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
