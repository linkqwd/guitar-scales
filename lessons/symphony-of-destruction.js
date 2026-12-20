export default {
  id: 'symphony-of-destruction',
  kind: 'gp',
  source: 'gp4',
  menuTitle: 'Symphony of Destruction · riff і main solo',
  title: 'Symphony of Destruction · riff і main solo',
  intro: () => 'Megadeth · усі 135 тактів із твого Guitar Pro файлу. Обирай Dave Mustaine або Marty Friedman, а в модалці діапазону — готову секцію для повторення.',
  meta: link => `E minor · ${link('tempo', '142 BPM')} · 135 тактів · тренуй по одній короткій секції`,
  tempo: 142,
  file: './lessons/megadeth-symphony-of-destruction.gp4',
  track: 'Dave Mustaine',
  // Practice landmarks inferred from recurring riffs and the lead passage in
  // the supplied transcription. The GP4 itself contains no section markers.
  barSections: [
    {first: 1, label: 'Intro / Main riff'},
    {first: 17, label: 'Verse · riff B'},
    {first: 25, label: 'Chorus · riff C'},
    {first: 33, label: 'Перехід до main riff'},
    {first: 37, label: 'Main riff · повтор'},
    {first: 49, label: 'Verse · повтор'},
    {first: 57, label: 'Chorus · повтор'},
    {first: 65, label: 'Bridge'},
    {first: 73, label: 'Перед solo'},
    {first: 81, label: 'Main solo · Marty Friedman'},
    {first: 93, label: 'Main riff · після solo'},
    {first: 105, label: 'Verse · фінальний прохід'},
    {first: 113, label: 'Chorus · фінальний прохід'},
    {first: 121, label: 'Outro'},
  ],
  tabIntro: link => `<p>${link('standard-tuning', 'Standard tuning')}. Нумерація TAB відповідає вихідному файлу: 1–135.</p>`,
  tabHelp: () => '<p>Обери гітарну доріжку над TAB. У «Обрати діапазон тактів» є Intro, Main riff, Main solo та інші готові секції. Це орієнтовна навчальна розбивка за нотами й повтореннями, бо вихідний GP4 не має міток секцій. Уточнюй межі числами або мишею перед застосуванням.</p><p>Для solo обери Marty Friedman. Dave Mustaine продовжує rhythm guitar під solo. У режимі «Без гітари» вимикається лише обрана гітарна доріжка; решта band залишається.</p>',
  sections: link => `<section class="panel">
    <h2>Що тренує цей riff</h2>
    <dl class="practice-theory">
      <dt><strong>Пауза як частина groove</strong></dt>
      <dd>У main riff короткі акорди чергуються з паузами. Зупиняй струни обома руками й тримай рівний пульс навіть у тиші.</dd>
      <dt><strong>Rhythm guitar і lead guitar</strong></dt>
      <dd>Перемикай Dave Mustaine та Marty Friedman і порівнюй їхні партії. Для main solo почни з маленького діапазону на 50%: слухай фрази, bands і паузи.</dd>
    </dl>
  </section>
  <section class="panel">
    <h2>Три проходи</h2>
    <ol class="practice-steps">
      <li>Обери Intro / Main riff, залиш 2–4 такти й послухай гітару окремо на 50%.</li>
      <li>Грай ту саму фразу з band на 75%. Зберігай довжину пауз і чітко глуши струни.</li>
      <li>Увімкни «Без гітари» й запиши короткий прохід. Для solo перемкнися на Marty Friedman та обери Main solo; вивчай по 1–2 такти.</li>
    </ol>
  </section>`,
  record: () => '<p>Запиши 2–4 такти main riff під band. Перевір, чи початки акордів і паузи збігаються з drums.</p>',
  checks: {
    'symphony-riff-slow': 'Я зіграв коротку частину main riff на 50% із чіткими паузами.',
    'symphony-riff-band': 'Я зіграв ту саму частину з band на 75%.',
    'symphony-minus': 'Я записав короткий прохід у режимі «Без гітари».',
  },
};
