// Note order comes from a spoken video lesson. The renderer has 4 beats per bar, so each bar holds two 6/8 measures
// as 4 dotted-quarter beats. Pull-offs, hammer-ons and slides are separate eighths; their timing is inferred.
const measure = events => events.flatMap(([at, ...notes]) => notes.map(([string, fret]) => ({at, string, fret})));
const bar = (title, first, second) => {
  const events = [...measure(first), ...measure(second).map(note => ({...note, at: note.at + 6}))];
  return {
    title,
    notes: events.map(({at, string, fret}, index) => {
      const next = events.slice(index + 1).find(other => other.string === string);
      return {step: at, string, fret, length: (next ? next.at : 12) - at, attack: string === 'E' || string === 'A' ? 0.74 : 0.58};
    }),
  };
};
const arpeggio = [[0, ['E', 0]], [1, ['G', 0]], [2, ['B', 0]], [3, ['e', 0]], [4, ['B', 0]], [5, ['G', 0]]];

export default {
  id: 'nothing-else-matters-intro',
  kind: 'phrase',
  source: 'text',
  menuTitle: 'Nothing Else Matters · Intro (TAB з тексту)',
  title: 'Nothing Else Matters · Intro',
  intro: link => `Metallica · fingerpicking вступ у ${link('tempo', '6/8')}. Відкриті струни E–G–B–e тримають рух, а мелодія на високій e вплітається в цей pattern. ${link('tempo', '48 BPM')} на кожні три восьмі.`,
  meta: link => `E minor · ${link('tempo', '48 BPM')} (144 восьмі) · ${link('tempo', '6/8')} · 16 тактів 6/8 · близько 20 хвилин`,
  tempo: 48,
  stepsPerBeat: 3,
  counts: [1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6].map((count, step) => [step, String(count)]),
  strings: {e: 64, B: 59, G: 55, D: 50, A: 45, E: 40},
  tone: 'clean',
  backing: {kind: 'click', label: 'Увімкнути метроном', playing: 'Грає метроном.'},
  listenNote: () => 'Метроном клацає двічі на такт 6/8: на 1 і на 4. Приклад грає весь вступ по колу. TAB складено з тексту відеоуроку без нот, тому ритм мелодії наближений. Порівняй приклад з оригінальним записом на слух.',
  tabIntro: link => `<p>${link('standard-tuning', 'Standard tuning')} · E A D G B E · no capo. ${link('tab', 'TAB')} складено з усного опису у відеоуроці. Один такт у TAB — два такти 6/8, рахуй «1 2 3 4 5 6 1 2 3 4 5 6». Одна колонка — одна восьма. Права рука: thumb на басі, index на G, middle на B і на високій e.</p>`,
  tabOutro: () => `<p>TAB не показує техніки, тому ось вони:</p>
  <ul>
    <li>Такт 3, перша половина: e7 → e0 — pull-off. Відкрита B звучить разом з e7.</li>
    <li>Такт 3, друга половина: e7 → e8 — hammer-on, одразу slide на e5. B під ними дзвенить.</li>
    <li>Такт 4, перша половина: e5 → e3 — pull-off, e3 → e2 — slide. B5 бери мізинцем і одразу став безіменний на G5: це форма для наступної половини.</li>
    <li>Такти 4–6: e2 → e0 і e3 → e0 — pull-off, поки ліва рука тримає G5 і B5.</li>
    <li>Такт 7: e0 → e5 → e0 — hammer-on і pull-off. B7 → B0 — pull-off, B0 → B5 — hammer-on.</li>
    <li>Такт 8, друга половина: ноти на 12-му ладу — natural harmonics. Легко торкайся струни прямо над ладовою пластиною, не притискай її.</li>
  </ul>
  <p>Наближені місця: точний ритм pull-off, hammer-on і slide, а також такти 6 і 7. У відео їх показано звуком, а словами описано лише частково.</p>`,
  bars: [
    bar('Pattern E–G–B–e–B–G двічі', arpeggio, arpeggio),
    bar('Pattern ще раз, кінець на e7', arpeggio, [[0, ['E', 0]], [1, ['G', 0]], [2, ['B', 0]], [3, ['e', 0]], [4, ['B', 0]], [5, ['e', 7]]]),
    bar('Мелодія з e7: pull-off, потім hammer-on і slide',
      [[0, ['E', 0], ['e', 7]], [1, ['G', 0]], [2, ['B', 0], ['e', 7]], [3, ['e', 0]], [4, ['B', 0]], [5, ['G', 0]]],
      [[0, ['E', 0], ['e', 0]], [1, ['G', 0]], [2, ['B', 0], ['e', 7]], [3, ['e', 8]], [4, ['e', 5]], [5, ['B', 0], ['e', 7]]]),
    bar('e5–3–2, потім форма A0–G5–B5',
      [[0, ['E', 0]], [1, ['G', 0]], [2, ['e', 5]], [3, ['e', 3]], [4, ['e', 2]], [5, ['B', 5]]],
      [[0, ['A', 0], ['B', 5]], [1, ['G', 5]], [2, ['e', 2]], [3, ['e', 0]], [4, ['B', 5]], [5, ['G', 5]]]),
    bar('Pattern A–G–B–e, акорди на A0–A2–A3',
      [[0, ['A', 0]], [1, ['G', 5]], [2, ['B', 5]], [3, ['e', 0]], [4, ['B', 5]], [5, ['G', 5]]],
      [[0, ['A', 0], ['G', 5], ['B', 5], ['e', 0]], [1, ['A', 2], ['G', 5], ['B', 5], ['e', 0]], [2, ['A', 3], ['G', 5], ['B', 5], ['e', 0]], [3, ['A', 0]], [4, ['G', 5]], [5, ['B', 5]]]),
    bar('Pull-off з e3, потім форма на A3',
      [[0, ['A', 0]], [1, ['G', 5]], [2, ['B', 5]], [3, ['e', 3]], [4, ['e', 0]], [5, ['B', 5]]],
      [[0, ['A', 3], ['G', 5], ['B', 5]], [2, ['A', 3]], [3, ['G', 5]], [4, ['B', 5]], [5, ['G', 5]]]),
    bar('Форма на A5, потім hammer-on і pull-off на e і B',
      [[0, ['A', 5], ['G', 7], ['B', 7]], [2, ['A', 5]], [3, ['G', 7]], [4, ['B', 7]], [5, ['G', 7]]],
      [[0, ['E', 0]], [1, ['e', 0]], [2, ['e', 5]], [3, ['e', 0]], [4, ['B', 7]], [5, ['B', 0]]]),
    bar('Hammer-on на B, потім harmonics на 12-му ладу',
      [[0, ['E', 0]], [1, ['B', 0]], [2, ['B', 5]], [3, ['G', 0]], [4, ['B', 5]], [5, ['G', 0]]],
      [[0, ['E', 0]], [1, ['G', 12]], [2, ['B', 12]], [3, ['e', 12]], [4, ['B', 12]], [5, ['G', 12]]]),
  ],
  sections: link => `<section class="panel">
    <h2>Що тренує цей вступ</h2>
    <dl class="practice-theory">
      <dt><strong>Fingerpicking pattern</strong></dt>
      <dd>Thumb б'є бас, index — G, middle — B і високу e. Порядок E–G–B–e–B–G повторюється весь вступ. Коли pattern іде сам, можна думати про мелодію.</dd>
      <dt><strong>Рахунок у 6/8</strong></dt>
      <dd>Шість восьмих у такті, акцент на 1 і слабший на 4. Бас завжди падає на 1. Рахуй «1 2 3 4 5 6» уголос.</dd>
      <dt><strong>Мелодія всередині pattern</strong></dt>
      <dd>Мелодія на e і B не зупиняє права руку: вона замінює одну ноту pattern або звучить разом з басом (pinch). Відкриті струни під мелодією мають дзвеніти.</dd>
      <dt><strong>Legato лівої руки</strong></dt>
      <dd>Pull-off, hammer-on і slide дають звук без удару правої руки. Тримай їх у ритмі: друга нота займає свою восьму, а не з'являється раніше.</dd>
    </dl>
  </section>
  <section class="panel">
    <h2>Три проходи</h2>
    <ol class="practice-steps">
      <li><strong>Тільки pattern.</strong> Грай такт 1 по колу на 36 BPM. Перевір, що кожна струна звучить однаково тихо, а бас трохи сильніше.</li>
      <li><strong>Мелодія по тактах.</strong> Учи такти 3–7 окремо. Спершу без legato: зачіпай кожну ноту правою рукою. Потім додай pull-off, hammer-on і slide.</li>
      <li><strong>Увесь вступ.</strong> Зʼєднай усі такти. Піднімай темп на 4 BPM після двох рівних проходів. Ціль — 48 BPM.</li>
    </ol>
  </section>`,
  record: () => '<p>Запиши весь вступ на темпі, де граєш без зупинок. Послухай, чи pattern рівний під мелодією і чи чути ноти після pull-off та hammer-on.</p>',
  checks: {
    'nem-pattern': 'Я граю pattern E–G–B–e–B–G рівно чотири такти поспіль.',
    'nem-legato': 'Pull-off, hammer-on і slide у мелодії звучать у ритмі.',
    'nem-full': 'Я граю весь вступ без зупинки на своєму темпі.',
  },
};
