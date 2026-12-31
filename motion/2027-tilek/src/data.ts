export const FPS = 30, HANDLE = '@nurlanqyzy_nesibeli';
export type Scene = {q: string; d: string[]; dur: number; bg: string; ink: string; sub: string; num: string; panel: string; pink: string; psub: string; tr: string};
const I = '#1B352C', K = '#FBF3E6';
const S = (o: any): Scene => ({ink: I, sub: '#5E7168', num: '#163D31', pink: I, psub: '#5E7168', panel: '#FFFBF3', ...o});
export const INTRO = 5.2, DUA = 8.6, CTA = 9.4;
export const SC: Scene[] = [
  S({q: 'Жүрегіңе тыныштық сұра.', d: ['Барлығы жақсы болып тұрса да,', 'ішіңде тыныштық болмаса,', 'ештеңеге көңілің толмайды.'], dur: 6.9, bg: '#163D31', ink: K, num: '#A7BA96', panel: '#E6DEF3', psub: '#575670', tr: 'heart'}),
  S({q: 'Ризығыңа береке сұра.', d: ['Тапқаның көп болмаса да,', 'қажетіңе жетіп, қайырлы болсын.'], dur: 6.8, bg: '#F8D7BF', panel: '#FFFBF3', tr: 'grain'}),
  S({q: 'Денеңе саулық сұра.', d: ['Армандарыңа жетіп,', 'жақындарыңмен бақытты күндер', 'өткізу үшін.'], dur: 7.2, bg: '#D9E3CF', panel: '#163D31', pink: K, psub: '#C3D2BE', tr: 'circle'}),
  S({q: 'Отбасыңа амандық сұра.', d: ['Келесі жылы да дастарқан басында', 'жақындарың түгел отырсын.'], dur: 7.2, bg: '#D8CCEB', panel: '#FBE3D3', tr: 'up'}),
  S({q: 'Күнәларыңа кешірім сұра.', d: ['Өткен қателіктерің', 'шынайы тәубеге себеп болсын.'], dur: 7.0, bg: '#F5EDDF', panel: '#CABDDA', psub: '#575670', tr: 'leaf'}),
  S({q: 'Қайырлы адамдарды жолықтыруын сұра.', d: ['Жүрегіңді жараламайтын,', 'Аллаға жақындауыңа', 'себеп болатын адамдарды.'], dur: 7.4, bg: '#C6D3B8', panel: '#FFFBF3', psub: '#5E7168', tr: 'slant'}),
  S({q: 'Иманның беріктігін сұра.', d: ['Қиындықта да,', 'қуанышта да', 'Алланы ұмытпау үшін.'], dur: 7.0, bg: '#F6E3D0', panel: '#A7BA96', psub: '#3B5447', tr: 'petal'}),
];
export const TOTAL = INTRO + SC.reduce((a, s) => a + s.dur, 0) + DUA + CTA;
