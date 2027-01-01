/** Riddles range from a few words to a few lines; keep short ones big and long ones readable. */
export function riddleSize(question: string): "short" | "medium" | "long" {
  if (question.length <= 75) return "short";
  if (question.length <= 130) return "medium";
  return "long";
}
