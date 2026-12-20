// Note order and the eighth-note count come from a video lesson; the held high E in bar 4 is an inferred fill to complete the bar.
const arpeggio = (title, positions) => ({
  title,
  notes: positions.map(([step, string, fret], index) => {
    const next = positions.slice(index + 1).find(([, other]) => other === string);
    return {step, string, fret, length: (next ? next[0] : 8) - step, attack: string === 'E' || string === 'A' ? 0.78 : 0.6};
  }),
});

export default {
  id: 'simple-man-intro',
  kind: 'phrase',
  source: 'text',
  menuTitle: 'Simple Man · Intro (TAB з тексту)',
  title: 'Simple Man · Intro',
  intro: link => `Lynyrd Skynyrd · перебір акордів C – G – Am. Bass-нота на долю 1, далі струни по черзі рівними восьмими на ${link('tempo', '120 BPM')}. Хід A–B–C у кінці Am веде назад до C.`,
  meta: link => `A minor / C major · ${link('tempo', '120 BPM')} · ${link('tempo', '4/4')} · рівні восьмі · 4 такти · близько 15 хвилин`,
  tempo: 120,
  stepsPerBeat: 2,
  counts: [[0, '1'], [1, '&'], [2, '2'], [3, '&'], [4, '3'], [5, '&'], [6, '4'], [7, '&']],
  strings: {e: 64, B: 59, G: 55, D: 50, A: 45, E: 40},
  tone: 'clean',
  backing: {kind: 'click', label: 'Увімкнути метроном', playing: 'Грає метроном.'},
  listenNote: () => 'Приклад повторює C – G – Am – Am по колу. За ввімкненого відліку спочатку звучать 4 кліки. Порядок нот узято з відеоуроку, але порівняй приклад з оригінальним записом на слух. Для розучування почни з 70 BPM.',
  tabIntro: link => `<p>${link('standard-tuning', 'Standard tuning')} · E A D G B E · no capo. В оригінальному записі гітари строєм на півтону нижче (Eb tuning), тому з записом грай з таким строєм. ${link('tab', 'TAB')} складено за порядком нот із відеоуроку. Одна колонка — одна восьма: «1 & 2 & 3 & 4 &».</p>`,
  tabOutro: () => '<p>Ноти дзвенять, поки на тій самій струні не з’явиться наступна. Тримай форму акорду весь такт. Хід A–B–C починається на «4 &» такту 4: лади 0 і 2 на струні A. Третя нота ходу, C на 3-му ладу, — це вже доля 1 такту C. Висока E на 3-му ладу в такті 4 тримається дві восьмі; цю довжину визначено приблизно.</p>',
  bars: [
    arpeggio('C · G D A, потім B G D G', [
      [0, 'A', 3], [1, 'G', 0], [2, 'D', 2], [3, 'A', 3], [4, 'B', 1], [5, 'G', 0], [6, 'D', 2], [7, 'G', 0],
    ]),
    arpeggio('G · E D A E, потім G D A G', [
      [0, 'E', 3], [1, 'D', 0], [2, 'A', 2], [3, 'E', 3], [4, 'G', 0], [5, 'D', 0], [6, 'A', 2], [7, 'G', 0],
    ]),
    arpeggio('Am · A G D A, потім B G D G', [
      [0, 'A', 0], [1, 'G', 2], [2, 'D', 2], [3, 'A', 0], [4, 'B', 1], [5, 'G', 2], [6, 'D', 2], [7, 'G', 2],
    ]),
    arpeggio('Am · A B G, висока E, хід A–B–C', [
      [0, 'A', 0], [1, 'B', 1], [2, 'G', 2], [3, 'e', 3], [5, 'B', 1], [6, 'A', 0], [7, 'A', 2],
    ]),
  ],
  sections: link => `<section class="panel">
    <h2>Що тренує цей перебір</h2>
    <dl class="practice-theory">
      <dt><strong>Bass-нота на долю 1</strong></dt>
      <dd>Кожен такт починається з низької ноти: C на 3-му ладу A, G на 3-му ладу E, A на відкритій A. Це ${link('root', 'root')} акорду. Грай її трохи сильніше, а верхні струни — тихіше.</dd>
      <dt><strong>Ноти акорду</strong></dt>
      <dd>Перебір — це ті самі ${link('chord-tones', 'chord tones')}, що й у strumming, але по одній. Постав усю форму акорду до першої ноти такту. G зручно брати безіменним, середнім і мізинцем: так рука менше рухається після C.</dd>
      <dt><strong>Хід A–B–C</strong></dt>
      <dd>Відкрита A, потім 2-й лад середнім пальцем і 3-й лад безіменним. Остання нота ходу вже стоїть у формі C. Так Am переходить у C без паузи.</dd>
      <dt><strong>Простий варіант</strong></dt>
      <dd>Якщо перебір поки важкий, грай ті самі акорди strumming: down, up, down, down, up, down, up. Пісня звучить і так.</dd>
    </dl>
  </section>
  <section class="panel">
    <h2>Три проходи</h2>
    <ol class="practice-steps">
      <li><strong>Форми акордів.</strong> Постав C, G і Am по черзі. Зіграй кожен повільним strumming і перевір, що всі струни звучать чисто.</li>
      <li><strong>C і G.</strong> На 70 BPM зіграй такти 1 і 2 по колу. Рахуй «1 & 2 & 3 & 4 &» уголос. Перехід на G має бути на долю 1 без паузи.</li>
      <li><strong>Повне коло.</strong> Додай два такти Am і хід A–B–C. Повторюй без зупинки. Піднімай темп на 8 BPM після двох рівних проходів. Ціль — 120 BPM.</li>
    </ol>
  </section>
  <section class="panel">
    <h2>Lick у приспіві</h2>
    <p>У приспіві після Am звучить короткий blues lick на низькій E: лади 0, 3, 0, 3, потім відкрита A. Його немає в прикладі. Спробуй його окремо, коли перебір уже звучить рівно.</p>
  </section>`,
  record: () => '<p>Запиши кілька повторів C – G – Am – Am на темпі, де граєш без зупинок. Послухай, чи bass-ноти голосніші за верхні струни і чи хід A–B–C веде в C без паузи.</p>',
  checks: {
    'simple-man-shapes': 'Я ставлю форми C, G і Am до першої ноти такту.',
    'simple-man-bass': 'Bass-нота на долю 1 звучить голосніше за верхні струни.',
    'simple-man-loop': 'Я граю C – G – Am – Am по колу без зупинки на своєму темпі.',
  },
};
