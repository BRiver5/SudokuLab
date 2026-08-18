// Палитра приложения. Это единственный файл, где должны жить цветовые значения —
// компоненты и экраны берут цвета только отсюда, магические hex-коды в JSX запрещены.
//
// Акцент — приглушённый бордово-гранатовый (oxblood) #853240, hue ~350°.
// Реестр уже плотный (30 записей), это самый широкий свободный разрыв на
// момент выбора (25°, между VisionRest 339° и MeetingCost 4°) — дополнительно
// отстроен от обоих холоднее/темнее/менее ярко, чем розово-красный VisionRest
// и кирпичный MeetingCost. Холодный светло-серо-голубой фон — "чертёжная
// бумага", контраст тёплой угольной теме WordSmith (предыдущее приложение).

export const light = {
  background: "#F9FAFB",
  backgroundAlt: "#F0F3F6",
  surface: "#FFFFFF",
  surfaceAlt: "#EDF1F5",
  border: "#DCE3EA",
  ink: "#1E2530",
  inkMuted: "#5C6B7A",
  inkFaint: "#98A6B3",
  onAccent: "#FFFFFF",
  accent: "#853240",
  danger: "#D14343",
  success: "#2E9E5B",
};

export const dark = {
  background: "#14181D",
  backgroundAlt: "#1A1F25",
  surface: "#20262D",
  surfaceAlt: "#282F37",
  border: "#39424C",
  ink: "#EEF2F6",
  inkMuted: "#A6B2BE",
  inkFaint: "#6E7A87",
  onAccent: "#FFFFFF",
  accent: "#C25E6E",
  danger: "#FF6B6F",
  success: "#3FBE79",
};

export type Palette = typeof light;
