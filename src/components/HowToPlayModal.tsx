import { Text, View } from "react-native";
import { Grid3x3, Lightbulb, Trophy, ShieldAlert } from "lucide-react-native";
import { useTheme } from "../theme";
import { FormModal } from "./FormModal";

function Tip({ icon, text }: { icon: React.ReactNode; text: string }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: "row", gap: theme.spacing.md, marginBottom: theme.spacing.lg, alignItems: "flex-start" }}>
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: theme.colors.accent + "1F",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </View>
      <Text style={{ flex: 1, color: theme.colors.inkMuted, ...theme.typography.body, marginTop: theme.spacing.xs }}>{text}</Text>
    </View>
  );
}

export function HowToPlayModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const theme = useTheme();
  return (
    <FormModal visible={visible} title="How to play" onClose={onClose}>
      <Tip
        icon={<Grid3x3 size={18} color={theme.colors.accent} />}
        text="Fill every row, column, and 3×3 box with the digits 1-9, each appearing exactly once. Tap a cell, then tap a number below to fill it in."
      />
      <Tip
        icon={<ShieldAlert size={18} color={theme.colors.accent} />}
        text="A digit that conflicts with its row, column, or box turns red — fix it before moving on."
      />
      <Tip
        icon={<Lightbulb size={18} color={theme.colors.accent} />}
        text="Stuck? Hint reveals the correct digit for the selected cell. Difficulty doesn't just mean fewer starting numbers — it's rated by which solving techniques the puzzle actually requires, from simple deduction up to real guesswork."
      />
      <Tip
        icon={<Trophy size={18} color={theme.colors.accent} />}
        text="Fill the whole grid with no conflicts to solve it. Your time and mistakes are tracked — check the Stats tab for your best solve."
      />
      <Text style={{ color: theme.colors.inkFaint, ...theme.typography.caption }}>
        Tip: tap a filled cell to highlight every other cell with the same digit — handy for spotting where it can't go next.
      </Text>
    </FormModal>
  );
}
