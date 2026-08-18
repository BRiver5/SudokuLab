import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { HelpCircle } from "lucide-react-native";
import { useTheme } from "../theme";
import { startPuzzle, type Puzzle } from "../data/puzzles";
import { useSettingsStore, DIFFICULTIES } from "../store/settingsStore";
import { generatePuzzleAsync, rateDifficulty, type Difficulty, type Tier } from "../lib/sudoku";
import { FormModal } from "./FormModal";
import { Chip } from "./Chip";
import { PrimaryButton } from "./PrimaryButton";
import { PressableScale } from "./PressableScale";
import { HowToPlayModal } from "./HowToPlayModal";

export function NewPuzzleModal({
  visible,
  onClose,
  onStarted,
}: {
  visible: boolean;
  onClose: () => void;
  onStarted: (puzzle: Puzzle, givens: number[], solution: number[], tier: Tier) => void;
}) {
  const theme = useTheme();
  const defaultDifficulty = useSettingsStore((s) => s.defaultDifficulty);
  const [difficulty, setDifficulty] = useState<Difficulty>(defaultDifficulty);
  const [howToPlayVisible, setHowToPlayVisible] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (visible) setDifficulty(defaultDifficulty);
  }, [visible, defaultDifficulty]);

  async function submit() {
    setGenerating(true);
    const seed = Math.floor(Math.random() * 2 ** 31);
    // Async + chunked so the "Forging..." label and difficulty picker stay
    // responsive instead of the JS thread freezing solid for the whole
    // generation pass (noticeably slower on-device than in Node/V8 tests).
    const { puzzle: givens, solution } = await generatePuzzleAsync(difficulty, seed);
    const puzzle = await startPuzzle({ difficulty, seed, givens });
    const { tier } = rateDifficulty(givens);
    setGenerating(false);
    onStarted(puzzle, givens, solution, tier);
  }

  return (
    <FormModal visible={visible} title="New puzzle" onClose={onClose}>
      <PressableScale
        onPress={() => setHowToPlayVisible(true)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: theme.spacing.sm,
          backgroundColor: theme.colors.surfaceAlt,
          borderRadius: theme.radius.md,
          padding: theme.spacing.md,
          marginBottom: theme.spacing.lg,
        }}
      >
        <HelpCircle size={18} color={theme.colors.accent} />
        <Text style={{ color: theme.colors.ink, ...theme.typography.label }}>How to play</Text>
      </PressableScale>

      <Text style={{ color: theme.colors.inkMuted, ...theme.typography.label, marginBottom: theme.spacing.xs }}>Difficulty</Text>
      <View style={{ flexDirection: "row", gap: theme.spacing.sm, marginBottom: theme.spacing.lg }}>
        {DIFFICULTIES.map((d) => (
          <Chip key={d} label={d[0].toUpperCase() + d.slice(1)} selected={difficulty === d} onPress={() => setDifficulty(d)} />
        ))}
      </View>

      <PrimaryButton label={generating ? "Forging..." : "Start puzzle"} onPress={submit} disabled={generating} />

      <HowToPlayModal visible={howToPlayVisible} onClose={() => setHowToPlayVisible(false)} />
    </FormModal>
  );
}
