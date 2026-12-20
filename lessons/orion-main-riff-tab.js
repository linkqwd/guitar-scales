const dyad = (step, low, high) => [
  {step, string: 'A', fret: low, length: 1, attack: 0.82},
  {step, string: 'D', fret: high, length: 1, attack: 0.78},
];
const chug = (step, fret = 0) => [
  {step, string: 'E', fret, length: 1, attack: 0.62},
  {step, string: 'A', fret: 0, length: 1, attack: 0.4, dead: true},
];
const bar = (title, low, high, chugFret, lastDyad) => ({title, notes: [
  ...dyad(0, low, high), ...chug(1, chugFret), ...chug(2, chugFret),
  ...dyad(3, low, high), ...chug(4, chugFret), ...chug(5, chugFret),
  ...dyad(6, low, high), ...(lastDyad ? dyad(7, low, high) : chug(7, chugFret)),
]});

export default {
  id: 'orion-main-riff-tab',
  kind: 'phrase',
  source: 'text',
  menuTitle: 'Orion · main riff (TAB з тексту)',
  title: 'Orion · main riff',
  intro: link => `Rhythm Guitar 1, такти 34–37. Відкрита E на низькій струні чергується з dyad на струнах A і D. Тримай рівні восьмі на ${link('tempo', '124 BPM')}.`,
  meta: link => `E · ${link('tempo', '124 BPM')} · ${link('tempo', '4/4')} · прямі восьмі · близько 15 хвилин`,
  tempo: 124,
  stepsPerBeat: 2,
  counts: [[0, '1'], [1, '&'], [2, '2'], [3, '&'], [4, '3'], [5, '&'], [6, '4'], [7, '&']],
  strings: {D: 50, A: 45, E: 40},
  tone: 'drive',
  backing: {kind: 'click', label: 'Увімкнути метроном', playing: 'Грає метроном.'},
  listenNote: () => 'Після 4 кліків метроном повторює 4 такти. Приклад додає гітару. Почни повільніше: встанови свій метроном на 80 BPM і піднімай темп, коли такти звучать рівно.',
  tabIntro: link => `<p>${link('standard-tuning', 'Standard tuning')}, лади 0–7 на струнах E, A і D. ${link('tab', 'TAB')} читається зліва направо, одна колонка — одна восьма. <strong>x</strong> на струні A — dead note: ліва рука лише торкається струни, тому звук глухий.</p>`,
  tabOutro: () => '<p>Dyad завжди падає на долі 1, «& 2» і 4. Між ними дві восьмі на відкритій E. У тактах 3 і 4 замість відкритої E звучить B на 7-му ладу струни E, а дві останні восьмі — це dyad.</p>',
  bars: [
    bar('Dyad E–G', 7, 5, 0, false),
    {title: 'Dyad E–F#, потім E–G', notes: [
      ...dyad(0, 7, 4), ...chug(1), ...chug(2), ...dyad(3, 7, 5),
      ...chug(4), ...chug(5), ...dyad(6, 7, 5), ...chug(7),
    ]},
    bar('Dyad D–F#, B на 7-му ладу', 5, 4, 7, true),
    bar('Dyad D#–F#, B на 7-му ладу', 6, 4, 7, true),
  ],
  sections: link => `<section class="panel">
   <h2>Що тренує цей риф</h2>
   <dl class="practice-theory">
     <dt><strong>Відкрита E як опора</strong></dt>
     <dd>У тактах 1 і 2 відкрита E звучить між dyad. Вона тримає ${link('root', 'root')} тональності, а dyad над нею рухаються. Так риф звучить важко навіть з двома нотами.</dd>
     <dt><strong>Рівні восьмі</strong></dt>
     <dd>Усі ноти мають однакову довжину. Рахуй «1 & 2 & 3 & 4 &» уголос. Акцент на dyad, тихіше на E. Dyad на «& 2» стоїть на ${link('upbeat', 'upbeat')}, тому його легко поставити зарано.</dd>
     <dt><strong>Dead note</strong></dt>
     <dd>У TAB разом з нотою на струні E позначена заглушена струна A. Права рука б'є по двох струнах, а ліва глушить A. Виходить коротке «чак» замість чистої ноти.</dd>
   </dl>
 </section>
 <section class="panel">
   <h2>Три проходи</h2>
   <ol class="practice-steps">
     <li><strong>Тільки права рука.</strong> На 80 BPM грай лише відкриту E восьмими, усе вниз (downstroke). Потім спробуй alternate picking. Вибери варіант, у якому рука не напружується.</li>
     <li><strong>Додай dyad.</strong> Зіграй такт 1 чотири рази. Перевір, що dyad на «& 2» потрапляє точно між долями 2 і 3.</li>
     <li><strong>Чотири такти.</strong> Зіграй усі такти під метроном. Піднімай темп на 8 BPM, коли два проходи поспіль звучать рівно. Ціль — 124 BPM.</li>
   </ol>
 </section>`,
  record: () => '<p>Запиши вісім тактів на темпі, де граєш без помилок. Послухай, чи всі восьмі однакові за довжиною і чи dyad звучать голосніше за E.</p>',
  checks: {
    'orion-tab-eighths': 'Я зіграв відкриту E рівними восьмими два такти поспіль.',
    'orion-tab-upbeat': 'Dyad на «& 2» звучить точно між долями 2 і 3.',
    'orion-tab-tempo': 'Я зіграв усі чотири такти без зупинки на своєму темпі й записав його.',
  },
};
