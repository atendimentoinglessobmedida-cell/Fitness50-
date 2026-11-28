export type Metric = 'time' | 'distance' | 'speed' | 'pace' | 'calories';
export type Reading = Partial<Record<Metric,string>>;

function number(value: string) {
  return Number(value.replace(',','.'));
}

export function durationMinutes(value: string): number | null {
  const text = value.trim();
  if (/^\d{1,3}:\d{2}(?::\d{2})?$/.test(text)) {
    const p = text.split(':').map(Number);
    if (p.slice(1).some(n=>n>=60)) return null;
    const minutes = p.length===3 ? p[0]*60+p[1]+p[2]/60 : p[0]+p[1]/60;
    return minutes > 0 ? minutes : null;
  }
  if (!/^\d{1,4}(?:[.,]\d+)?$/.test(text)) return null;
  const minutes = number(text);
  return minutes > 0 ? minutes : null;
}

export function lessonURL(value: string) {
  try {
    const url = new URL(value.trim());
    return (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password
      ? url.href : null;
  } catch { return null; }
}

const patterns: [Metric,RegExp][] = [
  ['time',/\b(?:tempo|time|duracao|duration)\b\s*[:=]?\s*(\d{1,3}:\d{2}(?::\d{2})?|\d+(?:[.,]\d+)?(?=\s*min\b))/gi],
  ['distance',/\b(?:distancia|distance|dist)\b\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*km\b(?!\s*\/\s*h)/gi],
  ['speed',/\b(?:velocidade|speed|vel)\b\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*km\s*\/\s*h\b/gi],
  ['pace',/\b(?:ritmo|pace)\b\s*[:=]?\s*(\d{1,2}:\d{2})\s*(?:min\s*)?\/\s*km\b/gi],
  ['calories',/\b(?:calorias|calories|kcal)\b\s*[:=]?\s*(\d{1,4})\b/gi],
];

export function readTreadmillText(text: string): Reading {
  const normalized = text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\S\n]+/g,' ');
  const reading: Reading = {};
  for (const [metric,pattern] of patterns) {
    const matches = [...normalized.matchAll(pattern)].map(match=>match[1]);
    const unique = [...new Set(matches)];
    if (unique.length !== 1) continue;
    const value = unique[0];
    if (metric === 'time' && durationMinutes(value) === null) continue;
    if (metric === 'pace' && Number(value.split(':')[1]) >= 60) continue;
    reading[metric] = value;
  }
  return reading;
}

export function savedLesson(notes?: string) {
  const lines = notes?.split('\n') ?? [];
  return lines.reverse().map(line=>line.match(/^Aula: (\S+)$/)?.[1])
    .find((value): value is string=>!!value && !!lessonURL(value));
}
