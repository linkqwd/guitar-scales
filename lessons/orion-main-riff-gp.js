export default {
  id: 'orion-main-riff-gp',
  kind: 'gp',
  replaces: 'orion-main-riff-tab',
  source: 'gp3',
  menuTitle: 'Orion · riff і solo',
  title: 'Orion · riff і solo',
  intro: link => `Metallica · усі 253 такти твого GP3, усі 8 доріжок і зміни темпу збережено. Обирай rhythm, lead або harmony guitar; для короткого loop скористайся секціями в діапазоні тактів. ${link('tempo', 'Темп')} можна сповільнити.`,
  meta: link => `Standard tuning · початковий темп ${link('tempo', '124 BPM')} · 4/4 і 6/8 · тренуй короткі секції`,
  tempo: 124,
  file: './lessons/orion-main-riff.gp3',
  track: 'Rhythm Guitar 1',
  // Approximate landmarks inferred from rhythm, lead, harmony and bass parts.
  // The full GP3 has no section markers; numbering is the original 1–253.
  barSections: [
    {first: 1, label: 'Intro · довгі акорди'},
    {first: 18, label: 'Intro · вхід bass'},
    {first: 34, label: 'Main riff · dyad і відкрита E'},
    {first: 58, label: 'Riff B · 16-ті й power chords'},
    {first: 74, label: 'Gallop'},
    {first: 86, label: 'Main riff · повернення'},
    {first: 94, label: 'Solo I · Lead Guitar'},
    {first: 110, label: 'Solo I · новий backing riff'},
    {first: 120, label: 'Перехід · уповільнення'},
    {first: 124, label: 'Interlude · bass у 6/8'},
    {first: 132, label: 'Harmony theme · три гітари'},
    {first: 148, label: 'Harmony theme · варіації'},
    {first: 168, label: 'Мелодійний перехід'},
    {first: 172, label: 'Harmony · розвиток'},
    {first: 184, label: 'Solo II · Lead Guitar'},
    {first: 192, label: 'Solo II · продовження'},
    {first: 201, label: 'Повернення до 4/4'},
    {first: 205, label: 'Solo III · Lead Guitar'},
    {first: 221, label: 'Outro · gallop'},
    {first: 253, label: 'Завершення'},
  ],
  tabIntro: link => `<p>${link('standard-tuning', 'Standard tuning')} · E–A–D–G–B–E від 6-ї до 1-ї струни. TAB зберігає оригінальні номери 1–253. Rhythm Guitar 1 мовчить у тактах 1–33: обери Main riff у діапазоні або перемкнися на Lead Guitar, щоб почути гітару у вступі.</p>`,
  tabHelp: link => `<p>${link('tab', 'TAB')} і курсор малює alphaTab безпосередньо з повного GP3. <strong>x</strong> — dead note; позначки технік відповідають обраній доріжці. Для solo обери Lead Guitar, для гармоній середньої частини — Harmony Guitar 1 або Harmony Guitar 2.</p>
   <p>У «Обрати діапазон тактів» є Intro, Main riff, Solo I–III, Harmony theme й Outro. Це орієнтовна навчальна розбивка за нотами та повтореннями всіх партій: у вихідному файлі немає міток секцій. Межі можна уточнювати числами або мишею. Основний rhythm riff починається з такту 34; 16-ті й power chords — з 58, gallop — з 74.</p>
   <p>Файл починається на 124 BPM, уповільнюється через 110 і 96 до 82 BPM та повертається до 128 BPM з такту 201. У середині є 6/8 і короткі зміни розміру. Відсоток швидкості застосовується до всіх цих змін.</p>
   <p>У backing збережено Synth, Bass, Drums та Rhythm Guitar 2. Остання у вихідному GP3 має synth-інструмент, тому не входить у гітарний селектор. «Без гітари» вимикає лише обрану партію, інші доріжки залишаються.</p>`,
  sections: link => `<section class="panel">
   <h2>Що тренує цей риф</h2>
   <dl class="practice-theory">
     <dt><strong>Низька E і рух dyad</strong></dt>
     <dd>Відкрита E тримає ${link('root', 'root')} тональності, а дві ноти на струнах A і D змінюють забарвлення рифу. На переходах глуши зайві струни, щоб dyad звучали чітко.</dd>
     <dt><strong>Рівні восьмі й акценти</strong></dt>
     <dd>У main riff рахуй «1 & 2 & 3 & 4 &». Виділяй dyad, а низьку E грай тихіше. Слухай, де акцент падає на ${link('upbeat', 'upbeat')}, і не поспішай до нього.</dd>
     <dt><strong>16-ті та power chords</strong></dt>
     <dd>У тактах 58–73 рівно зіграй чотири 16-ті й перейди на power chord точно на долю 2. Не скорочуй довгу ноту акорду перед наступним рухом.</dd>
     <dt><strong>Gallop і витривалість</strong></dt>
     <dd>У тактах 74–85 поєднуй восьму і дві 16-ті на E. Почни з 50% темпу, тримай кисть вільною і повертайся на power chords разом із bass та drums.</dd>
   </dl>
 </section>
 <section class="panel">
   <h2>Три проходи</h2>
   <ol class="practice-steps">
     <li><strong>Main riff на 50%.</strong> Послухай гітару окремо. Рахуй «1 & 2 & 3 & 4 &» і знайди, на які рахунки падають dyad. Потім грай разом із записом у режимі «Гітара + band».</li>
     <li><strong>16-ті й power chords на 75%.</strong> Зіграй чотири 16-ті на E рівно і переходь на акорд точно на долю 2. Акорд тримай, доки звучить.</li>
     <li><strong>Gallop і вся частина.</strong> Грай gallop «та-та-та» на E, спершу на 50%. Коли рука не напружується, залиш 2–4 такти через діапазон і зіграй їх у режимі «Без гітари». Для solo обери Lead Guitar; для Harmony theme порівняй усі три мелодійні партії.</li>
   </ol>
 </section>`,
  record: () => '<p>Запиши частину, яку граєш упевнено, у режимі «Без гітари». Послухай, чи 16-ті та gallop рівні й чи акорди починаються разом з bass.</p>',
  checks: {
    'orion-gp-slow': 'Я зіграв main riff разом із записом на 75%.',
    'orion-gp-gallop': 'Мій gallop на E звучить рівно на 75%.',
    'orion-gp-minus': 'Я зіграв такти 34–85 без гітари в записі на 100%.',
  },
};
