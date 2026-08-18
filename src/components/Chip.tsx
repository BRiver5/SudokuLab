import { Text } from "react-native";
import { useTheme } from "../theme";
import { PressableScale } from "./PressableScale";

type Props = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  color?: string;
};

export function Chip({ label, selected, onPress, color }: Props) {
  const theme = useTheme();
  const fill = color ?? theme.colors.accent;
  return (
    <PressableScale
      onPress={onPress}
      style={{
        borderRadius: theme.radius.pill,
        paddingVertical: theme.spacing.sm,
        paddingHorizontal: theme.spacing.lg,
        backgroundColor: selected ? fill : theme.colors.surfaceAlt,
        borderWidth: selected ? 0 : 1,
        borderColor: theme.colors.border,
      }}
    >
      <Text
        style={{
          color: selected ? theme.colors.onAccent : theme.colors.ink,
          ...theme.typography.label,
        }}
      >
        {label}
      </Text>
    </PressableScale>
  );
}
