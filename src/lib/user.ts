const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

export function getFirstName(fullName: string) {
  return capitalize(fullName.trim().split(/\s+/)[0] ?? "");
}

export function getNameFromEmail(email: string) {
  const words = (email.split("@")[0] ?? "").split(/[._+\-\d]+/).filter(Boolean);
  return words.map(capitalize).join(" ") || "Customer";
}
