// Each step is one triplet subdivision. Eighth-note upbeats use the last third.
export default {
  id: 'blues-a7',
  kind: 'phrase',
  menuTitle: 'Блюз-рокова фраза на A7',
  title: 'Блюз-рокова фраза на A7',
  intro: link => `Зіграй чотири такти з ${link('shuffle', 'shuffle')}, ${link('bands', 'whole-step band')} і двома варіантами завершення. Потім зміни останній такт на слух.`,
  meta: link => `${link('a7', 'A7')} shuffle · ${link('tempo', '72 BPM')} · ${link('tempo', '4/4')} · близько 20 хвилин`,
  tempo: 72,
  stepsPerBeat: 3,
  counts: [[0, '1'], [2, 'a'], [3, '2'], [5, 'a'], [6, '3'], [8, 'a'], [9, '4'], [11, 'a']],
  strings: {B: 59, G: 55, D: 50},
  spelling: {3: 'Eb'},
  tone: 'clean',
  backing: {kind: 'a7-shuffle', label: 'Увімкнути A7 backing', playing: 'Грає A7 backing.'},
  listenNote: link => `Після 4 кліків ${link('backing', 'backing')} повторює 4 такти. Приклад додає гітарну фразу. Акцент на кліку позначає першу долю.`,
  tabIntro: link => `<p>${link('standard-tuning', 'Standard tuning')}, лади 5–9. ${link('tab', 'TAB')} читається зліва направо. У рядку під рахунком вказані ноти. ${link('bands', '7b9')} означає whole-step band на 7-му ладу до висоти 9-го. Риски позначають поділки без нової атаки медіатором.</p>
   <p>Перші два такти утворюють ${link('call-and-response', 'call and response')}.</p>`,
  tabOutro: () => '<p>У такті 1 зіграй D на upbeat після другої долі, дотягни до E на третій і заглуши ноту на четвертій. У такті 2 залиш другу долю порожньою, у такті 3 залиш порожньою четверту. У такті 4 дай фінальній A прозвучати до кінця такту.</p>',
  bars: [
    {title: 'Call · whole-step band до E', notes: [
      {step: 2, string: 'D', fret: 7, length: 1, attack: 0.64},
      {step: 3, string: 'G', fret: 5, length: 2, attack: 0.55},
      {step: 5, string: 'G', fret: 7, length: 4, attack: 0.82, bend: 2},
    ]},
    {title: 'Answer · короткі акценти', notes: [
      {step: 0, string: 'D', fret: 5, length: 1, attack: 0.61},
      {step: 2, string: 'D', fret: 7, length: 1, attack: 0.76},
      {step: 6, string: 'G', fret: 6, length: 2, attack: 0.72},
      {step: 8, string: 'B', fret: 5, length: 1, attack: 0.58},
      {step: 9, string: 'D', fret: 7, length: 1, attack: 0.8},
    ]},
    {title: 'Варіація · через Eb', notes: [
      {step: 2, string: 'D', fret: 7, length: 1, attack: 0.64},
      {step: 3, string: 'G', fret: 5, length: 2, attack: 0.55},
      {step: 5, string: 'G', fret: 7, length: 1, attack: 0.65},
      {step: 6, string: 'G', fret: 8, length: 2, attack: 0.52},
      {step: 8, string: 'B', fret: 5, length: 1, attack: 0.82},
    ]},
    {title: 'Закінчення · повернення на A', notes: [
      {step: 0, string: 'B', fret: 8, length: 2, attack: 0.79},
      {step: 2, string: 'B', fret: 5, length: 1, attack: 0.63},
      {step: 3, string: 'G', fret: 6, length: 2, attack: 0.69},
      {step: 5, string: 'G', fret: 5, length: 1, attack: 0.52},
      {step: 6, string: 'D', fret: 7, length: 5.75, attack: 0.79},
    ]},
  ],
  sections: link => `<section class="panel">
   <h2>Теорія в цій фразі</h2>
   <p>Усі ${link('intervals', 'інтервали')} тут рахуємо від <strong>A</strong>. ${link('pentatonic', 'A minor pentatonic')} дає <strong>A–C–D–E–G</strong> (1–♭3–4–5–♭7). Акорд <strong>A7</strong> складається з <strong>A–C#–E–G</strong> (1–3–5–♭7). A, E і G є в обох наборах. Це ${link('chord-tones', 'chord tones')}, на яких можна завершити фразу. Зіграй фінальну A з четвертого такту й послухай, як вона збігається з басовою опорою A7.</p>
   <dl class="practice-theory">
     <dt><strong>C і C# · ${link('thirds', '♭3 і 3')}</strong></dt>
     <dd>Між A і C три півтони (${link('thirds', 'minor third')}), а між A і C# чотири (${link('thirds', 'major third')}). C дає блюзову напругу проти C# в акорді A7. У четвертому такті C#–C–A дає почути обидві терції перед поверненням на ${link('root', 'root')}. Під A7 backing зіграй C–A, потім C#–A з тим самим ритмом. Порівняй, як звучить перша нота в кожній парі.</dd>
     <dt><strong>D–Eb–E · 4–♭5–5</strong></dt>
     <dd>Якщо додати Eb до A minor pentatonic, вийде ${link('blues-scale', 'A blues scale')}. Eb тут працює як ${link('passing-note', 'passing note')} між D та E, по одному півтону з кожного боку. У першому такті ти проходиш ту саму відстань D→E одним whole-step band. Порівняй плавний підйом у першому такті з трьома окремими атаками в третьому.</dd>
     <dt><strong>Shuffle і ${link('upbeat', 'upbeat')}</strong></dt>
     <dd>Поділи долю на три рівні частини й рахуй «one-trip-let». Пряма восьма після долі була б посередині, а в цьому shuffle вона припадає на третю частину, «let». У TAB вона позначена <strong>a</strong>. Поплескай першу A з тактів 1 і 3 саме на «let» після першої долі.</dd>
   </dl>
 </section>
 <section class="panel">
   <h2>Три проходи</h2>
   <ol class="practice-steps">
     <li><strong>Відчуй shuffle.</strong> Послухай приклад і відстукуй долі. Під A7 backing двічі зіграй лише такти 1 і 3. Зверни увагу, щоб перша A щоразу звучала на upbeat.</li>
     <li><strong>Перевір інтонацію whole-step band.</strong> Зіграй E на 9-му ладу струни G. Потім зіграй D на 7-му ладу тієї ж струни й підтягни її до E. Підтримай безіменний палець сусідніми пальцями. Повтори тричі, тоді зіграй усі чотири такти під backing.</li>
     <li><strong>${link('improvisation', 'Імпровізуй')} закінчення.</strong> Залиши такти 1–3 як у TAB. У четвертому пропусти першу G, зіграй E на upbeat після першої долі й C# на другій. Зіграй фінальну A спочатку на третю долю, а наступного разу на upbeat після неї. Вибери закінчення, яке тобі більше подобається.</li>
   </ol>
 </section>`,
  record: () => '<p>Запиши вісім тактів. Спочатку зіграй фразу за TAB, потім свій варіант. Послухай, чи вчасно входиш на upbeat, чи точно доходиш до E і як фінальна A лягає на backing.</p>',
  checks: {
    'shuffle-upbeats': 'Я зіграв першу A на upbeat у тактах 1 і 3 та втримав пульс у паузах.',
    'shuffle-bend': 'Мій whole-step band прозвучав як E на 9-му ладу струни G.',
    'shuffle-variation': 'Я записав фразу за TAB і свою версію із завершенням на A.',
  },
};
