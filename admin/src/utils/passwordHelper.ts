const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghijkmnopqrstuvwxyz";
const NUMBERS = "23456789";
const SPECIAL = "@#$%&*!";
const ALL = UPPER + LOWER + NUMBERS + SPECIAL;

export function generatePassword(length = 12): string {
  const chars = [
    UPPER[Math.floor(Math.random() * UPPER.length)],
    LOWER[Math.floor(Math.random() * LOWER.length)],
    NUMBERS[Math.floor(Math.random() * NUMBERS.length)],
    SPECIAL[Math.floor(Math.random() * SPECIAL.length)],
  ];

  for (let i = chars.length; i < length; i += 1) {
    chars.push(ALL[Math.floor(Math.random() * ALL.length)]);
  }

  return chars.sort(() => Math.random() - 0.5).join("");
}
