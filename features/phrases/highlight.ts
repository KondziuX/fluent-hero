/** Dzieli zdanie na fragmenty, oznaczając te, które należą do konstrukcji. */

export type Segment = { text: string; marked: boolean };

export function splitByMarkers(sentence: string, markers: readonly string[]): Segment[] {
  if (markers.length === 0) return [{ text: sentence, marked: false }];
  const pattern = new RegExp(`\\b(?:${markers.join('|')})(?![\\w'])`, 'gi');
  const segments: Segment[] = [];
  let end = 0;
  for (const match of sentence.matchAll(pattern)) {
    if (match.index > end) segments.push({ text: sentence.slice(end, match.index), marked: false });
    segments.push({ text: match[0], marked: true });
    end = match.index + match[0].length;
  }
  if (end < sentence.length) segments.push({ text: sentence.slice(end), marked: false });
  return segments;
}
