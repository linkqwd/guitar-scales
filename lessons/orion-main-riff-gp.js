export default {
  id: 'orion-main-riff-gp',
  kind: 'gp',
  replaces: 'orion-main-riff-tab',
  source: 'gp3',
  menuTitle: 'Orion · такти 34–85 (GP3)',
  title: 'Orion · main riff, акорди і gallop',
  intro: link => `Rhythm Guitar 1, такти 34–85 з Guitar Pro файлу. Слухай гітару окремо, з bass і drums або вимкни її й грай сам. ${link('tempo', 'Темп')} можна сповільнити.`,
  meta: link => `E · ${link('tempo', '124 BPM')} · ${link('tempo', '4/4')} · восьмі та 16-ті · близько 25 хвилин`,
  tempo: 124,
  file: './lessons/orion-main-riff.gp3',
  track: 'Rhythm Guitar 1',
  tabIntro: link => `<p>${link('standard-tuning', 'Standard tuning')}.</p>`,
  tabHelp: link => `<p>${link('tab', 'TAB')} і курсор малює alphaTab з GP3 файлу. У TAB лише лади, тож ритм бери на слух з прикладу. <strong>x</strong> — dead note. Palm mute і bends TAB позначає як P.M. і стрілку, але в цьому файлі їх немає. Якщо увімкнена автопрокрутка, TAB під час відтворення сам прокручується до ноти, яка звучить.</p>
   <p>У TAB такти пронумеровані від 1. Такти 1–24 — main riff: відкрита E і dyad на струнах A і D. Такти 25–40 — чотири 16-ті на відкритій E, потім power chords. Такти 41–52 — gallop: восьма і дві 16-ті на E між power chords.</p>`,
  sections: link => `<section class="panel">
   <h2>Що тренує цей риф</h2>
   <dl class="practice-theory">
     <dt><strong>Низька E і рух dyad</strong></dt>
     <dd>Відкрита E тримає ${link('root', 'root')} тональності, а дві ноти на струнах A і D змінюють забарвлення рифу. На переходах глуши зайві струни, щоб dyad звучали чітко.</dd>
     <dt><strong>Рівні восьмі й акценти</strong></dt>
     <dd>У main riff рахуй «1 & 2 & 3 & 4 &». Виділяй dyad, а низьку E грай тихіше. Слухай, де акцент падає на ${link('upbeat', 'upbeat')}, і не поспішай до нього.</dd>
     <dt><strong>16-ті та power chords</strong></dt>
     <dd>У тактах 25–40 рівно зіграй чотири 16-ті й перейди на power chord точно на долю 2. Не скорочуй довгу ноту акорду перед наступним рухом.</dd>
     <dt><strong>Gallop і витривалість</strong></dt>
     <dd>У тактах 41–52 поєднуй восьму і дві 16-ті на E. Почни з 50% темпу, тримай кисть вільною і повертайся на power chords разом із bass та drums.</dd>
   </dl>
 </section>
 <section class="panel">
   <h2>Три проходи</h2>
   <ol class="practice-steps">
     <li><strong>Main riff на 50%.</strong> Послухай гітару окремо. Рахуй «1 & 2 & 3 & 4 &» і знайди, на які рахунки падають dyad. Потім грай разом із записом у режимі «Гітара + band».</li>
     <li><strong>16-ті й power chords на 75%.</strong> Зіграй чотири 16-ті на E рівно і переходь на акорд точно на долю 2. Акорд тримай, доки звучить.</li>
     <li><strong>Gallop і вся частина.</strong> Грай gallop «та-та-та» на E, спершу на 50%. Коли рука не напружується, увімкни «Без гітари» і зіграй усі 52 такти під bass і drums.</li>
   </ol>
 </section>`,
  record: () => '<p>Запиши частину, яку граєш упевнено, у режимі «Без гітари». Послухай, чи 16-ті та gallop рівні й чи акорди починаються разом з bass.</p>',
  checks: {
    'orion-gp-slow': 'Я зіграв main riff разом із записом на 75%.',
    'orion-gp-gallop': 'Мій gallop на E звучить рівно на 75%.',
    'orion-gp-minus': 'Я зіграв такти 34–85 без гітари в записі на 100%.',
  },
};
