type Quote = { text: string; name: string; stamp: string };
interface Person {
  name: string;
  full: string;
  total: number;
  days: number;
  peak: string;
  peakTotal: number;
  hour: number;
  turns: number;
  after: string;
  value: number;
  denominator: number;
  title: string;
  label: string;
  story: string;
  end: string;
  desc: string;
  quotes: Quote[];
  quiz: Quote;
  bonus: { number: number; question: string; detail: string };
  audio: number;
  stickers: number;
  polls: number;
  first: number;
}

export interface Wrapped {
  timeline?: import('./timeline').Milestone[];
  year: number;
  cutoff: string;
  total: number;
  days: number;
  changes: number;
  seconds: number;
  hour: number;
  people: Person[];
  months: { total: number; headline: string; desc: string }[];
  titles: { name: string; stamp: string }[];
  records: [string, number][];
  vocab: { term: string; count: number; first: string; last: string }[];
  games: number;
  emoji: [string, number][];
  green: number;
  final: Quote[];
  copy: {
    record: string;
    names: string;
    decree: string[];
    festival: string[];
    encore: string[];
    credits: string[];
    vocab: string;
  };
}
export async function loadWrapped(): Promise<Wrapped> {
  const response = await fetch('/wrapped.json', { cache: 'no-store', credentials: 'same-origin' });
  if (!response.ok) throw new Error('Selección no disponible');
  const data = await response.json();
  if (!data.copy?.festival || !data.people?.length || data.months?.length !== 12)
    throw new Error('Formato incompatible');
  return data;
}
