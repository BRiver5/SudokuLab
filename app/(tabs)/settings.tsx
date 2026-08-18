import { Alert, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../src/theme";
import { DIFFICULTIES, useSettingsStore } from "../../src/store/settingsStore";
import { ScreenHeader } from "../../src/components/ScreenHeader";
import { Card } from "../../src/components/Card";
import { Chip } from "../../src/components/Chip";
import { SecondaryButton } from "../../src/components/SecondaryButton";
import { clearAllData } from "../../src/data/settings";

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const defaultDifficulty = useSettingsStore((s) => s.defaultDifficulty);
  const setDefaultDifficulty = useSettingsStore((s) => s.setDefaultDifficulty);

  function confirmReset() {
    Alert.alert("Clear all data?", "This removes your puzzle history. This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear everything", style: "destructive", onPress: () => clearAllData() },
    ]);
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        paddingTop: insets.top + theme.spacing.lg,
        paddingHorizontal: theme.spacing.lg,
      }}
    >
      <ScreenHeader title="Settings" />

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <Text style={{ color: theme.colors.ink, ...theme.typography.body, marginBottom: theme.spacing.md }}>Default difficulty</Text>
        <View style={{ flexDirection: "row", gap: theme.spacing.sm }}>
          {DIFFICULTIES.map((d) => (
            <Chip key={d} label={d[0].toUpperCase() + d.slice(1)} selected={defaultDifficulty === d} onPress={() => setDefaultDifficulty(d)} />
          ))}
        </View>
      </Card>

      <Card>
        <Text style={{ color: theme.colors.ink, ...theme.typography.body, marginBottom: theme.spacing.sm }}>Data</Text>
        <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption, marginBottom: theme.spacing.md }}>
          Everything lives only on this device — no account, no cloud backup.
        </Text>
        <SecondaryButton label="Clear all data" onPress={confirmReset} />
      </Card>
    </View>
  );
}
