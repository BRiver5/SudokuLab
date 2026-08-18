import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../src/theme";
import { ScreenHeader } from "../../src/components/ScreenHeader";
import { Card } from "../../src/components/Card";
import { EmptyState } from "../../src/components/EmptyState";
import { AnimatedCounter } from "../../src/components/AnimatedCounter";
import { BarChart, type BarDatum } from "../../src/components/BarChart";
import { DonutChart, type DonutSegment } from "../../src/components/DonutChart";
import { Heatmap, type HeatmapCell } from "../../src/components/Heatmap";
import { listPuzzles, type Puzzle } from "../../src/data/puzzles";
import { formatDuration } from "../../src/lib/format";
import { mixHex } from "../../src/lib/color";
import type { Difficulty } from "../../src/lib/sudoku";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

export default function StatsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);

  useFocusEffect(
    useCallback(() => {
      listPuzzles().then(setPuzzles);
    }, [])
  );

  if (puzzles.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, paddingTop: insets.top + theme.spacing.lg, paddingHorizontal: theme.spacing.lg }}>
        <ScreenHeader title="Stats" />
        <EmptyState title="Nothing to show yet" description="Solve a puzzle to see your stats here." />
      </View>
    );
  }

  const difficultyColor: Record<Difficulty, string> = { easy: theme.colors.success, medium: theme.colors.accent, hard: theme.colors.danger };

  const bestTime = Math.min(...puzzles.map((p) => p.duration_seconds ?? Infinity));
  const totalMistakes = puzzles.reduce((sum, p) => sum + p.mistakes, 0);
  const avgMistakes = totalMistakes / puzzles.length;

  const today = new Date();
  const barData: BarDatum[] = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today.getTime() - (6 - i) * 86_400_000);
    const iso = date.toISOString().slice(0, 10);
    const count = puzzles.filter((p) => p.completed_at?.slice(0, 10) === iso).length;
    return { label: DAY_LABELS[date.getUTCDay()], value: count };
  });

  const byDifficulty = DIFFICULTIES.map((d) => ({ difficulty: d, count: puzzles.filter((p) => p.difficulty === d).length })).filter(
    (d) => d.count > 0
  );
  const donutSegments: DonutSegment[] = byDifficulty.map((d) => ({ value: d.count, color: difficultyColor[d.difficulty] }));

  const bestByDifficulty = DIFFICULTIES.map((d) => {
    const times = puzzles.filter((p) => p.difficulty === d).map((p) => p.duration_seconds ?? Infinity);
    return { difficulty: d, best: times.length ? Math.min(...times) : null };
  }).filter((d) => d.best !== null);

  const heatmapStart = new Date(today.getTime() - 83 * 86_400_000).toISOString().slice(0, 10);
  const heatmapDates = Array.from({ length: 84 }, (_, i) => new Date(new Date(heatmapStart).getTime() + i * 86_400_000).toISOString().slice(0, 10));
  const countsByDay = new Map<string, number>();
  for (const p of puzzles) {
    const day = p.completed_at?.slice(0, 10);
    if (day) countsByDay.set(day, (countsByDay.get(day) ?? 0) + 1);
  }
  const maxPerDay = Math.max(1, ...countsByDay.values());
  const heatmapCells: HeatmapCell[] = heatmapDates.map((date) => ({ key: date, intensity: (countsByDay.get(date) ?? 0) / maxPerDay }));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + theme.spacing.lg,
        paddingHorizontal: theme.spacing.lg,
        paddingBottom: theme.spacing.xxxl,
      }}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader title="Stats" subtitle="Your solving history at a glance." />

      <View style={{ flexDirection: "row", gap: theme.spacing.md, marginBottom: theme.spacing.lg }}>
        <Card style={{ flex: 1, alignItems: "center" }}>
          <AnimatedCounter value={puzzles.length} style={{ ...theme.typography.title, color: theme.colors.ink }} />
          <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption, marginTop: theme.spacing.xs }}>Puzzles solved</Text>
        </Card>
        <Card style={{ flex: 1, alignItems: "center" }}>
          <Text style={{ ...theme.typography.title, color: theme.colors.ink }}>{Number.isFinite(bestTime) ? formatDuration(bestTime) : "—"}</Text>
          <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption, marginTop: theme.spacing.xs }}>Best time</Text>
        </Card>
      </View>

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.md }}>Puzzles this week</Text>
        <BarChart data={barData} color={theme.colors.accent} />
      </Card>

      <Card style={{ marginBottom: theme.spacing.lg, alignItems: "center" }}>
        <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, alignSelf: "flex-start", marginBottom: theme.spacing.md }}>
          By difficulty
        </Text>
        <DonutChart segments={donutSegments} />
        <View style={{ marginTop: theme.spacing.md, width: "100%", gap: theme.spacing.xs }}>
          {byDifficulty.map((d) => (
            <View key={d.difficulty} style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.sm }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: difficultyColor[d.difficulty] }} />
              <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption, flex: 1 }}>
                {d.difficulty[0].toUpperCase() + d.difficulty.slice(1)}
              </Text>
              <Text style={{ color: theme.colors.ink, ...theme.typography.caption }}>{d.count}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.md }}>Activity — 12 weeks</Text>
        <Heatmap
          cells={heatmapCells}
          colorForIntensity={(intensity) =>
            intensity === 0 ? theme.colors.surfaceAlt : mixHex(theme.colors.surfaceAlt, theme.colors.accent, 0.25 + intensity * 0.75)
          }
        />
      </Card>

      <Card>
        <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.sm }}>Best times</Text>
        {bestByDifficulty.map((d) => (
          <Text key={d.difficulty} style={{ color: theme.colors.inkMuted, ...theme.typography.body, marginTop: theme.spacing.xs }}>
            {d.difficulty[0].toUpperCase() + d.difficulty.slice(1)}: {formatDuration(d.best ?? 0)}
          </Text>
        ))}
        <Text style={{ color: theme.colors.inkMuted, ...theme.typography.body, marginTop: theme.spacing.sm }}>
          Average mistakes per puzzle: {avgMistakes.toFixed(1)}
        </Text>
      </Card>
    </ScrollView>
  );
}
