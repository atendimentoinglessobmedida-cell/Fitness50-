export function exerciseRest(name: string, guidance: string): number {
  const explicit = guidance.match(/descanso(?: de)?\s+(\d+)(?:\s*[–-]\s*(\d+))?\s*(s|min)\b/i);
  if (explicit) {
    const seconds = Number(explicit[2] ?? explicit[1]) * (explicit[3].toLowerCase() === 'min' ? 60 : 1);
    if (seconds > 0) return seconds;
  }
  if (/leg press|agachamento|terra romeno|stiff|hip thrust|supino|afundo búlgaro/i.test(name)) return 120;
  if (/rosca|tríceps|elevação lateral|face pull|crucifixo inverso|panturrilha|abdominal|prancha|dead bug/i.test(name)) return 60;
  return 90;
}

export function formatRest(seconds: number): string {
  if (seconds < 60) return seconds + ' s';
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return minutes + ' min' + (remainder ? ' ' + remainder + ' s' : '');
}
