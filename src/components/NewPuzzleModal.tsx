import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { HelpCircle } from "lucide-react-native";
import { useTheme } from "../theme";
import { startPuzzle, type Puzzle } from "../data/puzzles";
import { useSettingsStore, DIFFICULTIES } from "../store/settingsStore";
import { generatePuzzle, type Difficulty } from "../lib/sudoku";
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
  onStarted: (puzzle: Puzzle) => void;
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
    // Generation is CPU-bound and synchronous; yield one frame first so the
    // "Forging..." label actually paints before the JS thread blocks on it.
    await new Promise((resolve) => setTimeout(resolve, 16));
    const seed = Math.floor(Math.random() * 2 ** 31);
    const { puzzle: givens } = generatePuzzle(difficulty, seed);
    const puzzle = await startPuzzle({ difficulty, seed, givens });
    setGenerating(false);
    onStarted(puzzle);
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
