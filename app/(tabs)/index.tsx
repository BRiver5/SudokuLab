import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dimensions, ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RotateCcw, Trophy, HelpCircle } from "lucide-react-native";
import { useTheme } from "../../src/theme";
import { ScreenHeader } from "../../src/components/ScreenHeader";
import { Card } from "../../src/components/Card";
import { EmptyState } from "../../src/components/EmptyState";
import { PrimaryButton } from "../../src/components/PrimaryButton";
import { SecondaryButton } from "../../src/components/SecondaryButton";
import { PressableScale } from "../../src/components/PressableScale";
import { SudokuBoard } from "../../src/components/SudokuBoard";
import { NumberPad } from "../../src/components/NumberPad";
import { TechniqueBadges } from "../../src/components/TechniqueBadges";
import { NewPuzzleModal } from "../../src/components/NewPuzzleModal";
import { HowToPlayModal } from "../../src/components/HowToPlayModal";
import { SuccessBurst } from "../../src/components/SuccessBurst";
import { haptics } from "../../src/services/haptics";
import { getActivePuzzle, saveProgress, completePuzzle, type Puzzle } from "../../src/data/puzzles";
import { generatePuzzle, rateDifficulty, type Tier } from "../../src/lib/sudoku";
import { formatDuration } from "../../src/lib/format";

const SCREEN_WIDTH = Dimensions.get("window").width;

export default function PlayScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [puzzleRow, setPuzzleRow] = useState<Puzzle | null>(null);
  const [givens, setGivens] = useState<number[] | null>(null);
  const [solution, setSolution] = useState<number[] | null>(null);
  const [board, setBoard] = useState<number[]>([]);
  const [tier, setTier] = useState<Tier>("singles");
  const [mistakes, setMistakes] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [howToPlayVisible, setHowToPlayVisible] = useState(false);
  const [burstVisible, setBurstVisible] = useState(false);
  const startedAtMs = useRef<number>(0);

  const load = useCallback(async () => {
    const active = await getActivePuzzle();
    if (active) {
      const { puzzle: g, solution: s } = generatePuzzle(active.difficulty, active.seed);
      setPuzzleRow(active);
      setGivens(g);
      setSolution(s);
      setBoard(active.current);
      setTier(rateDifficulty(g).tier);
      setMistakes(active.mistakes);
      setSelectedIndex(null);
      startedAtMs.current = new Date(active.started_at).getTime();
      setElapsed(Math.max(0, Math.round((Date.now() - startedAtMs.current) / 1000)));
    } else {
      setPuzzleRow(null);
      setGivens(null);
      setSolution(null);
      setBoard([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const isComplete = !!puzzleRow?.completed_at;

  useEffect(() => {
    if (!puzzleRow || isComplete) return;
    const interval = setInterval(() => {
      setElapsed(Math.round((Date.now() - startedAtMs.current) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [puzzleRow, isComplete]);

  async function commit(updated: number[], newMistakes: number) {
    if (!puzzleRow || !solution) return;
    setBoard(updated);
    setMistakes(newMistakes);
    await saveProgress(puzzleRow.id, updated, newMistakes);

    if (updated.every((v, i) => v === solution[i])) {
      const duration = Math.round((Date.now() - startedAtMs.current) / 1000);
      await completePuzzle(puzzleRow.id, duration);
      setPuzzleRow({ ...puzzleRow, completed_at: new Date().toISOString(), duration_seconds: duration });
      haptics.success();
      setBurstVisible(true);
    }
  }

  function handleDigit(digit: number) {
    if (selectedIndex === null || !givens || !solution || isComplete) return;
    if (givens[selectedIndex] !== 0) return;
    const updated = [...board];
    updated[selectedIndex] = digit;
    if (solution[selectedIndex] !== digit) {
      haptics.error();
      commit(updated, mistakes + 1);
    } else {
      haptics.tap();
      commit(updated, mistakes);
    }
  }

  function handleErase() {
    if (selectedIndex === null || !givens || isComplete) return;
    if (givens[selectedIndex] !== 0) return;
    const updated = [...board];
    updated[selectedIndex] = 0;
    commit(updated, mistakes);
  }

  function handleHint() {
    if (selectedIndex === null || !givens || !solution || isComplete) return;
    if (givens[selectedIndex] !== 0) return;
    const updated = [...board];
    updated[selectedIndex] = solution[selectedIndex];
    haptics.tap();
    commit(updated, mistakes);
  }

  const cellSize = useMemo(() => {
    const available = SCREEN_WIDTH - theme.spacing.lg * 2;
    return Math.max(28, Math.min(40, Math.floor(available / 9)));
  }, [theme.spacing.lg]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + theme.spacing.lg,
          paddingHorizontal: theme.spacing.lg,
          paddingBottom: theme.spacing.xxxl,
          alignItems: "center",
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: "100%" }}>
          <ScreenHeader title="SudokuLab" subtitle="Every puzzle rated by the technique it actually takes to solve." />
        </View>

        {puzzleRow && givens && solution ? (
          <>
            <View style={{ width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: theme.spacing.md }}>
              <View>
                <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle }}>
                  {puzzleRow.difficulty[0].toUpperCase() + puzzleRow.difficulty.slice(1)}
                </Text>
                <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>
                  {formatDuration(elapsed)} · {mistakes} mistake{mistakes === 1 ? "" : "s"}
                </Text>
              </View>
              <View style={{ flexDirection: "row" }}>
                <PressableScale onPress={() => setHowToPlayVisible(true)} style={{ padding: theme.spacing.sm }}>
                  <HelpCircle size={20} color={theme.colors.inkMuted} />
                </PressableScale>
                <PressableScale onPress={() => setModalVisible(true)} style={{ padding: theme.spacing.sm }}>
                  <RotateCcw size={20} color={theme.colors.inkMuted} />
                </PressableScale>
              </View>
            </View>

            <View style={{ width: "100%", marginBottom: theme.spacing.lg }}>
              <TechniqueBadges tier={tier} />
            </View>

            {isComplete ? (
              <Card style={{ width: "100%", alignItems: "center", marginBottom: theme.spacing.lg, backgroundColor: theme.colors.accent + "1A" }}>
                <Trophy size={28} color={theme.colors.accent} />
                <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginTop: theme.spacing.sm }}>
                  Solved in {formatDuration(puzzleRow.duration_seconds ?? elapsed)}!
                </Text>
                <View style={{ marginTop: theme.spacing.md, alignSelf: "stretch" }}>
                  <PrimaryButton label="New puzzle" onPress={() => setModalVisible(true)} />
                </View>
              </Card>
            ) : null}

            <SudokuBoard board={board} givens={givens} selectedIndex={selectedIndex} onSelect={setSelectedIndex} cellSize={cellSize} />

            {!isComplete ? (
              <>
                <View style={{ marginTop: theme.spacing.lg }}>
                  <NumberPad board={board} onDigit={handleDigit} onErase={handleErase} disabled={selectedIndex === null} />
                </View>
                <View style={{ marginTop: theme.spacing.md }}>
                  <SecondaryButton label="Hint" onPress={handleHint} />
                </View>
              </>
            ) : null}
          </>
        ) : (
          <View style={{ width: "100%" }}>
            <EmptyState title="No puzzle in progress" description="Pick a difficulty to forge a new grid." />
            <PrimaryButton label="New puzzle" onPress={() => setModalVisible(true)} />
            <View style={{ marginTop: theme.spacing.sm }}>
              <SecondaryButton label="How to play" onPress={() => setHowToPlayVisible(true)} />
            </View>
          </View>
        )}
      </ScrollView>

      <HowToPlayModal visible={howToPlayVisible} onClose={() => setHowToPlayVisible(false)} />

      <NewPuzzleModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onStarted={(newPuzzle) => {
          setModalVisible(false);
          const { puzzle: g, solution: s } = generatePuzzle(newPuzzle.difficulty, newPuzzle.seed);
          setPuzzleRow(newPuzzle);
          setGivens(g);
          setSolution(s);
          setBoard(newPuzzle.current);
          setTier(rateDifficulty(g).tier);
          setMistakes(0);
          setSelectedIndex(null);
          startedAtMs.current = Date.now();
          setElapsed(0);
        }}
      />

      {burstVisible ? (
        <View style={{ position: "absolute", top: "40%", alignSelf: "center" }} pointerEvents="none">
          <SuccessBurst visible={burstVisible} onDone={() => setBurstVisible(false)} />
        </View>
      ) : null}
    </View>
  );
}
