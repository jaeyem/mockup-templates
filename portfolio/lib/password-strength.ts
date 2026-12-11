/** A small, dependency-free strength estimate for the meter. The server only enforces 8 to 128 characters. */

const common = new Set([
  "password",
  "password1",
  "password123",
  "12345678",
  "123456789",
  "1234567890",
  "qwerty123",
  "qwertyuiop",
  "iloveyou",
  "letmein1",
  "welcome1",
  "admin123",
  "abc12345",
  "football",
  "baseball",
  "sunshine",
  "princess",
  "starwars",
  "trustno1",
  "passw0rd",
  "11111111",
  "00000000",
  "asdfghjkl",
  "zxcvbnm1",
  "monkey123",
  "dragon123",
  "studiovertix",
]);

export type Strength = { score: 0 | 1 | 2 | 3 | 4; label: string; hint: string };

const labels = ["Too short", "Weak", "Fair", "Good", "Strong"] as const;

export function passwordStrength(password: string, context: string[] = []): Strength {
  if (password.length < 8) {
    return {
      score: 0,
      label: labels[0],
      hint: `${8 - password.length} more character${password.length === 7 ? "" : "s"} to go.`,
    };
  }
  const lower = password.toLowerCase();
  if (common.has(lower) || context.some((c) => c.length >= 3 && lower.includes(c.toLowerCase()))) {
    return { score: 1, label: labels[1], hint: "That's easy to guess. Avoid common words and your name or email." };
  }

  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(password)).length;
  let points = Math.min(4, Math.floor(password.length / 4)) + classes;
  if (/(.)\1{2,}/.test(password)) points -= 2; // aaa
  if (/(?:abc|bcd|cde|123|234|345|456|567|678|789|qwe|wer|asd)/i.test(password)) points -= 1;
  if (password.length >= 16) points += 2;

  const score = (points <= 3 ? 1 : points <= 5 ? 2 : points <= 7 ? 3 : 4) as Strength["score"];
  const hint =
    score >= 4
      ? "Hard to guess. Nice."
      : score === 3
        ? "Good. A few more characters makes it stronger."
        : "Make it longer, or mix in numbers and symbols. A short phrase works well.";
  return { score, label: labels[score], hint };
}
