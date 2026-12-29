/** Two letters that stand for a person where there is no picture: "Alex Rivera" is AR, "sam" is SA. */
export function initials(name: string): string {
  const words = name.replace(/[@(].*/, "").trim().split(/[\s._-]+/).filter(Boolean)
  if (words.length === 0) return "?"
  return (words.length > 1 ? words[0][0] + words[words.length - 1][0] : words[0].slice(0, 2)).toUpperCase()
}
