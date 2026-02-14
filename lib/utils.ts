// Utilitaire simple pour fusionner des classes Tailwind
export function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(' ')
}
