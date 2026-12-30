import type { ImageSourcePropType } from "react-native";
import type { MoodScore } from "../../types/api";

export type MoodOption = {
  value: MoodScore;
  label: string;
  image: ImageSourcePropType;
};

export const MOOD_OPTIONS: MoodOption[] = [
  { value: 1, label: "Sad", image: require("../../../assets/mood/1.jpg") },
  { value: 2, label: "A bit down", image: require("../../../assets/mood/2.jpg") },
  { value: 3, label: "Okay", image: require("../../../assets/mood/3.jpg") },
  { value: 4, label: "Good", image: require("../../../assets/mood/4.jpg") },
  { value: 5, label: "Happy", image: require("../../../assets/mood/5.jpg") },
];

export function moodOptionFor(score: MoodScore | undefined): MoodOption | undefined {
  return MOOD_OPTIONS.find((option) => option.value === score);
}
