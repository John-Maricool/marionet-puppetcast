// Looks. One entry per recurring character so he is recognisable in every shot; crowd() makes townspeople.
import { rnd } from './core';
import { Look } from './Puppet';

export const CAST: Record<string, Look> = {
  isaac: { skin: '#F2BF98', hair: 'slick', hairColor: '#3A2116', outfit: 'suit', top: '#1F4E6B', vest: '#B5672F', tie: '#8E2638', bottom: '#2B3149', mustache: true, goatee: true, eye: '#2F5C74', seed: 3 },
  joseph: { skin: '#EFB990', hair: 'side', hairColor: '#6B3A1E', outfit: 'vest', top: '#F0E3C8', vest: '#2E6B55', bottom: '#4A362C', mustache: true, suspenders: '#8C4A2A', eye: '#3E5A38', seed: 7 },
  cora: { skin: '#F7CBA8', hair: 'updo', hairColor: '#7A3B20', outfit: 'dress', top: '#C2506B', bottom: '#8F3355', bow: '#E7B04B', pregnant: true, eye: '#3C6A6E', seed: 11 },
  girlA: { skin: '#F7CBA8', hair: 'long', hairColor: '#8A4A24', outfit: 'girl', top: '#2C8C99', bow: '#F2C14E', child: true, seed: 13 },
  girlB: { skin: '#F6C5A0', hair: 'braids', hairColor: '#5A2D18', outfit: 'girl', top: '#D9892F', bow: '#B8314F', child: true, seed: 17 },
  girlC: { skin: '#F8CDAA', hair: 'curly', hairColor: '#B0672E', outfit: 'girl', top: '#E0607E', bow: '#2C8C99', child: true, seed: 19 },
};

const SKIN = ['#F7CBA8', '#EFB48C', '#C98A62', '#8E5B40', '#F2BF98', '#A8704C'];
const HAIR = ['#2A1A14', '#5A2D18', '#8A4A24', '#C08A3E', '#6E6A66', '#17110F'];
const MEN = ['#2E5E7E', '#6B3F63', '#7A4B2A', '#2F6B55', '#8C3B3B', '#3B466E', '#9A6B1F'];
const WOMEN = ['#D1556A', '#2C8C99', '#D9892F', '#6A55A8', '#4E8C57', '#B8473E', '#3E6FB0'];
export function crowd(i: number): Look {
  const r = (k: number) => rnd(i * 13.7 + k);
  const pick = <T,>(a: T[], k: number) => a[Math.floor(r(k) * a.length) % a.length];
  const woman = i % 2 === 1;
  return woman
    ? { skin: pick(SKIN, 1), hair: pick(['updo', 'bob', 'updo'] as const, 2), hairColor: pick(HAIR, 3), outfit: 'dress', top: pick(WOMEN, 4), bottom: pick(WOMEN, 5), hat: r(6) > 0.55 ? 'bonnet' : 'none', hatColor: pick(WOMEN, 7), seed: i + 31 }
    : { skin: pick(SKIN, 1), hair: pick(['short', 'side', 'curly', 'slick'] as const, 2), hairColor: pick(HAIR, 3), outfit: r(8) > 0.5 ? 'suit' : 'vest', top: r(8) > 0.5 ? pick(MEN, 4) : '#EDE0C6', vest: pick(MEN, 5), bottom: pick(['#3B3350', '#4A362C', '#2B3149'], 9), hat: pick(['bowler', 'flatcap', 'boater', 'none'] as const, 6), hatColor: pick(MEN, 7), mustache: r(10) > 0.55, suspenders: '#7A3F28', seed: i + 31 };
}
