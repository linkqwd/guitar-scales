const eighths = (title, positions) => ({
  title,
  notes: positions.map(([string, fret], step) => ({
    step, string, fret, length: 1, attack: string === 'E' ? 0.66 : 0.84,
  })),
});
const opening = title => eighths(title, [
  ['E', 2], ['E', 2], ['A', 4], ['E', 2],
  ['A', 5], ['E', 2], ['A', 4], ['E', 2],
]);
const answer = title => eighths(title, [
  ['A', 2], ['E', 5], ['E', 4], ['E', 5],
  ['A', 2], ['E', 5], ['E', 4], ['E', 0],
]);
const powerChord = (step, fret) => ['A', 'D', 'G'].map((string, index) => ({
  step, string, fret: fret + (index ? 2 : 0), length: 4, attack: 0.8,
}));

export default {
  id: 'crazy-train-intro',
  kind: 'phrase',
  source: 'screenshot',
  menuTitle: 'Crazy Train · Intro',
  title: 'Crazy Train · Intro',
  intro: link => `Ozzy Osbourne · вступний riff за твоїм TAB. Низька F# чергується з мелодією на струні A, а наприкінці звучать power chords D5–E5. Грай рівні восьмі на ${link('tempo', '138 BPM')}.`,
  meta: link => `F# minor · ${link('tempo', '138 BPM')} · ${link('tempo', '4/4')} · 8 тактів · близько 15 хвилин`,
  tempo: 138,
  stepsPerBeat: 2,
  counts: [[0, '1'], [1, '&'], [2, '2'], [3, '&'], [4, '3'], [5, '&'], [6, '4'], [7, '&']],
  strings: {e: 64, B: 59, G: 55, D: 50, A: 45, E: 40},
  tone: 'drive',
  backing: {kind: 'click', label: 'Увімкнути метроном', playing: 'Грає метроном.'},
  listenNote: () => 'Приклад повторює весь уривок: перші два такти тричі, потім варіація й D5–E5. За ввімкненого відліку спочатку звучать 4 кліки. Playback — 138 BPM; для розучування грай під свій метроном на 70–90 BPM.',
  tabIntro: link => `<p>${link('standard-tuning', 'Standard tuning')} · E A D G B E · no capo. ${link('tab', 'TAB')} перенесено зі скриншота: позначку <strong>×3</strong> розгорнуто в такти 1–6, а два останні такти — завершення. Одна колонка — одна восьма. У такті 8 акорди починаються на долях 1 і 3; кожен триває дві долі.</p>`,
  tabOutro: () => '<p>У такті 7 останні дві ноти — C# і B на ладах 4 і 2 струни A. У такті 8 бери D5 як A5–D7–G7, потім пересунь ту саму форму на два лади до E5: A7–D9–G9. Риски між атаками акордів означають утримання звуку.</p>',
  bars: [
    opening('F# як опора · повтор 1/3'),
    answer('Відповідь B–A–G#–A · повтор 1/3'),
    opening('F# як опора · повтор 2/3'),
    answer('Відповідь B–A–G#–A · повтор 2/3'),
    opening('F# як опора · повтор 3/3'),
    answer('Відповідь B–A–G#–A · повтор 3/3'),
    eighths('Варіація перед акордами', [
      ['E', 2], ['E', 2], ['A', 4], ['E', 2],
      ['A', 5], ['E', 2], ['A', 4], ['A', 2],
    ]),
    {title: 'D5 → E5', notes: [...powerChord(0, 5), ...powerChord(4, 7)]},
  ],
  sections: link => `<section class="panel">
    <h2>Що тренує цей riff</h2>
    <dl class="practice-theory">
      <dt><strong>F# як опора</strong></dt>
      <dd>F# на 2-му ладу низької E — ${link('root', 'root')} тональності. Ноти C# і D на струні A створюють рух над цією опорою. Відчуй різницю між стабільною F# та напруженішою D.</dd>
      <dt><strong>Alternate picking і зміна струн</strong></dt>
      <dd>Рахуй «1 & 2 & 3 & 4 &» й чергуй downstroke та upstroke. Тримай рух медіатора коротким. На низькій E спробуй легкий palm mute, а ноти на A виділяй трохи сильніше. Глуши попередню струну, щоб ноти не зливалися.</dd>
      <dt><strong>Power chords</strong></dt>
      <dd>D5 містить D–A–D, E5 — E–B–E: root, fifth та octave. У цій формі немає third. Грай лише струни A, D і G; решту приглушуй.</dd>
    </dl>
  </section>
  <section class="panel">
    <h2>Три проходи</h2>
    <ol class="practice-steps">
      <li><strong>Дві струни на 70 BPM.</strong> Зіграй перший такт чотири рази. Лади 2, 4 і 5 бери вказівним, безіменним і мізинцем. Перевір, що зміна струн не збиває рівні восьмі.</li>
      <li><strong>Пара тактів.</strong> Додай відповідь на низькій E: лади 5–4–5, потім 5–4–0. Зіграй пару тричі без зупинки. Почни з 70–90 BPM і додавай по 5 BPM після двох рівних проходів.</li>
      <li><strong>Завершення.</strong> Окремо з’єднай такт 7 з D5, потім додай E5 на долю 3. Зіграй усі 8 тактів. Ціль — 138 BPM зі спокійною правою рукою; записуй свій чистий темп.</li>
    </ol>
  </section>`,
  record: () => '<p>Запиши повний восьмитактовий уривок на комфортному темпі. Перевір рівність восьмих, чистоту переходів E↔A та одночасну атаку трьох струн у D5 й E5. Порівняй ритм прикладу з оригінальним записом на слух.</p>',
  checks: {
    'crazy-train-eighths': 'Я граю перші два такти рівними восьмими й повторюю їх тричі без зупинки.',
    'crazy-train-ending': 'Я переходжу з варіації до D5 на долю 1 та E5 на долю 3.',
    'crazy-train-recording': 'Я записав усі 8 тактів і занотував свій чистий темп.',
  },
};
