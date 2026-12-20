import {getAudioContext, makePracticeBuffer, makePracticeCountIn, playChord, playMidi, preloadGuitar} from './audio.js';
import {bluesPhrase, bluesTempo, phraseStrings, phrasePosition, stepsPerBeat} from './blues-phrase.js';
import {chordGroups, chordShapes, chordFrets, newChordQuestion} from './chords.js';

const names = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const scales = {
  major:{name:'Major (Ionian)', steps:[0,2,4,5,7,9,11], chords:['','m','m','','','m','dim'], degrees:['I','ii','iii','IV','V','vi','vii°']},
  minor:{name:'Natural minor', steps:[0,2,3,5,7,8,10], chords:['m','dim','','m','m','',''], degrees:['i','ii°','III','iv','v','VI','VII']},
  minorP:{name:'Minor pentatonic', steps:[0,3,5,7,10]},
  majorP:{name:'Major pentatonic', steps:[0,2,4,7,9]},
  blues:{name:'Blues', steps:[0,3,5,6,7,10]}
};
const tunings = {standard:[64,59,55,50,45,40],dropD:[64,59,55,50,45,38]};
const phrasingChecks = {
  'shuffle-upbeats': 'Я зіграв першу A на upbeat у тактах 1 і 3 та втримав пульс у паузах.',
  'shuffle-bend': 'Мій whole-step band прозвучав як E на 9-му ладу струни G.',
  'shuffle-variation': 'Я записав фразу за TAB і свою версію із завершенням на A.'
};
const key = 'fretroom-progress-v1';
const trainerTotals = () => ({attempts:0,correct:0,best:0});
const initial = () => ({tasks:{}, ...trainerTotals(), chords:trainerTotals()});
let progress = initial();
try {
 const saved=JSON.parse(localStorage.getItem(key));
 if(saved && typeof saved==='object'){
  progress={...initial(),...saved,
   tasks:saved.tasks && typeof saved.tasks==='object'?saved.tasks:{},
   chords:{...trainerTotals(),...saved.chords}};
 }
}catch{}
let storageAvailable=true;
function save(){try{localStorage.setItem(key,JSON.stringify(progress));}catch{storageAvailable=false;}}
const state={route:'scales',root:9,scale:'minorP',tuning:'standard',labels:'notes',chord:-1,shape:null,question:null,feedback:'',result:'',streak:0,answered:false,trainer:'notes',chordQuestion:null,chordStreak:0,showChordShape:true};
const app=document.querySelector('#app');
const mod=n=>((n%12)+12)%12;
const note=n=>names[mod(n)];
const toneAt=(s,f)=>mod(tunings[state.tuning][s]+f);
const scaleNotes=()=>scales[state.scale].steps.map(x=>note(state.root+x));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function options(obj,selected){return Object.entries(obj).map(([v,label])=>`<option value="${v}" ${v===selected?'selected':''}>${label}</option>`).join('');}
function hero(k,title,desc){return `<section class="hero"><p class="eyebrow">${k}</p><h1>${title}</h1><p class="intro">${desc}</p></section>`;}
function tuningField(){return `<label class="field"><span>Tuning</span><select id="tuning">${options({standard:'Standard · E A D G B E',dropD:'Drop D · D A D G B E'},state.tuning)}</select></label>`;}
function board(mode, voicing){
 const isPractice=mode==='practice';
 const isChordTrainer=mode==='chord-trainer';
 const maxFret=isChordTrainer?5:12;
 const revealed=isChordTrainer && state.chordQuestion.solved;
 const strings=tunings[isPractice?'standard':state.tuning];
 const practiceFrets=new Set(isPractice?bluesPhrase.flatMap(({notes})=>notes.flatMap(({string,fret,bend})=>
  bend?[`${string}${fret}`,`${string}${fret+bend}`]:[`${string}${fret}`])):[]);
 const rootNote=voicing?.root??state.root;
 const scale=scales[state.scale].steps.map(x=>mod(state.root+x));
 const chordSteps=state.chord>=0 && scales[state.scale].chords ? [0,2,4].map(i=>scale[(state.chord+i)%7]) : null;
 let rows='';
 for(let s=0;s<6;s++){
  const string=note(strings[s]);
  rows+=`<div class="fret-row"><span class="string-label">${string}${isChordTrainer && voicing.frets[s]===null?' ×':''}</span>`;
  for(let f=0;f<=maxFret;f++){
   const n=mod(strings[s]+f), root=n===rootNote, active=voicing ? voicing.frets[s]===f : scale.includes(n)&&(!chordSteps||chordSteps.includes(n));
   const pitch=chordPitchName(voicing?.name,n);
   const target=mode==='notes' && state.question?.s===s && state.question?.f===f;
   const show=mode==='scales'?active:target;
   const label=mode==='notes'?(state.answered&&target?pitch:'?'):(state.labels==='interval'?intervalName(mod(n-rootNote)):pitch);
   const cls=['fret-cell',f===0?'open':'',target?'target':'',target&&state.answered?'correct':''].join(' ');
   const wire=(1+s*.45).toFixed(1);
   if(isPractice){
    const key=`${string}${f}`;
    const used=s>0 && s<4 && practiceFrets.has(key);
    rows+=`<div class="${cls}" ${used?`data-practice-fret="${key}"`:''} style="--wire:${wire}px"><span class="tone ${used?'':'hidden'}">${used?phraseNoteName(n):''}</span></div>`;
   }else if(isChordTrainer){
    const marker=revealed?pitch:f===0?'○':'●';
    rows+=`<div class="${cls}" style="--wire:${wire}px"><span class="tone ${active?'':'hidden'} ${revealed && root?'root':''}">${active?marker:''}</span></div>`;
   }else{
    rows+=`<button class="${cls}" data-fret="${f}" data-string="${s}" style="--wire:${wire}px" aria-label="String ${6-s}, fret ${f}${mode==='scales'?', '+pitch:''}"><span class="tone ${root&&mode==='scales'?'root':''} ${show?'':'hidden'}">${show?label:''}</span></button>`;
   }
  }
  rows+='</div>';
 }
 const markers=Array.from({length:maxFret+1},(_,f)=>`<span class="fret-marker ${f===12?'double':''}">${[3,5,7,9,12].includes(f)?'<i></i>':''}</span>`).join('');
 const columns='30px 0.65fr '+Array.from({length:maxFret},(_,i)=>(2**(-i/12)).toFixed(4)+'fr').join(' ');
 return `<div class="board-scroll"><div class="board${isChordTrainer?' board-compact':''}" style="--frets:${columns}"><div class="board-grid"><div class="fret-markers" aria-hidden="true"><span></span>${markers}</div>${rows}</div><div class="fret-nums"><span></span>${Array.from({length:maxFret+1},(_,f)=>`<span>${f===0?'Open':f}</span>`).join('')}</div></div></div>`;
}
function intervalName(n){return ['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'][n];}
function chordPitchName(chord,midi){
 return chord==='C7' && mod(midi)===10?'Bb':note(midi);
}
function chordVoicing(name){
 const shape=chordShapes[name];
 return {name,root:names.indexOf(shape.root),frets:chordFrets(shape,state.tuning==='dropD')};
}
function voicingPitches({frets}){
 return frets.flatMap((fret,string)=>fret===null?[]:[tunings[state.tuning][string]+fret]).reverse();
}
function renderChordLibrary(chords,voicing){
 const groups=chordGroups.map(group=>{
  const buttons=Object.keys(group.fingerings).map(root=>{
   const name=root+group.suffix;
   const selected=state.shape===name;
   return `<button type="button" class="chip ${selected?'active':''}" data-shape="${name}" aria-pressed="${selected}">${name}</button>`;
  }).join('');
  return `<div class="chord-group"><h3>${group.title}</h3><p class="sub">${group.intervals}</p><div class="chips">${buttons}</div></div>`;
 }).join('');
 const fingering=voicing ? `<div class="chord-voicing">
   <div>
     <h3>${state.shape} · Fingering</h3>
     <p class="sub">Low to high · × = mute · 0 = open${state.tuning==='dropD'?' · Drop D':''}</p>
   </div>
   <div class="chord-strings">${voicing.frets.map((fret,string)=>`<span class="note-pill"><small>${note(tunings[state.tuning][string])}</small><strong>${fret??'×'}</strong></span>`).reverse().join('')}</div>
   <button type="button" class="btn" data-play-shape>Play ${state.shape}</button>
 </div>`:'';
 return `<section class="panel"><h2>Key chords</h2>
 <p class="sub">Select a basic chord to see its fingering on the fretboard.</p>
 <div class="chord-groups">${groups}</div>
 <p class="sub"><strong>12-bar blues in A (I7–IV7–V7)</strong> · A7–D7–E7<br><strong>12-bar blues in E (I7–IV7–V7)</strong> · E7–A7–B7</p>
 ${fingering}
 ${chords?`<h3>Diatonic triads</h3><div class="chord-list">${chords}</div>`:''}
 </section>`;
}
function renderScales(){
 const sc=scales[state.scale], notes=scaleNotes();
 const voicing=state.shape?chordVoicing(state.shape):null;
 const chords=sc.chords?sc.chords.map((suffix,i)=>`<button class="chip chord ${state.chord===i?'active':''}" data-chord="${i}">${notes[i]}${suffix}<small>${sc.degrees[i]}</small></button>`).join(''):'';
 app.innerHTML=hero('Fretboard explorer','Scales & chords','Explore scale shapes across the neck and see how chords fit into the key.')+
 `<section class="panel"><div class="controls">
 <div class="field"><span>Root note</span><div class="chips">${names.map((n,i)=>{
  const root=i===state.root;
  const inScale=notes.includes(n);
  const style=root?'active':inScale?'scale-tone':'';
  return `<button class="chip ${style}" data-root="${i}" aria-pressed="${root}"${inScale&&!root?' aria-description="In the selected scale"':''}>${n}</button>`;
 }).join('')}</div></div>
 <label class="field"><span>Scale</span><select id="scale">${options(Object.fromEntries(Object.entries(scales).map(([k,v])=>[k,v.name])),state.scale)}</select></label>
 ${tuningField()}</div></section>
 <section class="panel"><div class="panel-head"><div><h2>${voicing?`${state.shape} · Chord shape`:`${note(state.root)} · ${sc.name}`}</h2><p class="sub">${state.tuning==='dropD'?'Drop D':'Standard tuning'} · 0–12 frets</p></div>
 <div class="chips"><button class="chip ${state.labels==='notes'?'active':''}" data-label="notes">Notes</button><button class="chip ${state.labels==='interval'?'active':''}" data-label="interval">Intervals</button></div></div>
 ${board('scales',voicing)}<div class="legend"><span><i class="swatch root"></i>Root</span><span><i class="swatch"></i>${voicing?'Chord tone':'Scale tone'}</span><span>Click a fret to hear it</span></div>
 ${voicing || state.chord>=0?'<button class="btn" data-all>Show full scale</button>':''}</section>
 ${renderChordLibrary(chords,voicing)}`;
}
let questionTimer;
function nextQuestion(){
 const previous=state.question ? toneAt(state.question.s,state.question.f) : -1;
 let question;
 do { question={s:Math.floor(Math.random()*6),f:Math.floor(Math.random()*13)}; }
 while(toneAt(question.s,question.f)===previous);
 state.question=question;
 state.answered=false;state.feedback='';state.result='';
}
function trainerModes(){
 return `<div class="chips trainer-modes" role="group" aria-label="Trainer mode">${Object.entries({notes:'Notes',chords:'Chords'}).map(([mode,label])=>
  `<a class="chip ${state.trainer===mode?'active':''}" href="${mode==='notes'?'#notes':'#notes/chords'}" ${state.trainer===mode?'aria-current="page"':''}>${label}</a>`).join('')}</div>`;
}
function trainerStats(totals,streak,labels){
 const values=[totals.correct,totals.attempts-totals.correct,
  `${totals.attempts?Math.round(totals.correct/totals.attempts*100):0}%`,streak,totals.best];
 return `<div class="stats">${values.map((value,i)=>`<div class="stat"><strong>${value}</strong><span>${labels[i]}</span></div>`).join('')}</div>`;
}
function recordTrainerAnswer(totals,streak,correct){
 totals.attempts++;
 if(correct) totals.correct++;
 const nextStreak=correct?streak+1:0;
 totals.best=Math.max(totals.best,nextStreak);
 save();
 return nextStreak;
}
function renderChordTrainer(){
 const question=state.chordQuestion??=newChordQuestion();
 const {answer,choices,wrong,solved}=question;
 const voicing=chordVoicing(answer);
 const group=chordGroups.find(group=>group.suffix===answer.slice(1));
 const pitches=[...new Set(voicingPitches(voicing).map(mod))].sort((a,b)=>mod(a-voicing.root)-mod(b-voicing.root));
 const shapeLabel=voicing.frets.slice().reverse().map(fret=>fret??'×').join('–');
 const notes=pitches.map(pitch=>chordPitchName(answer,pitch)).join('–');
 app.innerHTML=hero('Fretboard practice','Note trainer','Розпізнай major, minor або dominant 7 chord за аплікатурою чи на слух.')+
 trainerModes()+
 trainerStats(progress.chords,state.chordStreak,['Правильно','Помилки','Точність','Поточна серія','Найкраща серія'])+
 `<section class="panel" lang="uk">
 <div class="panel-head"><h2>Впізнай акорд</h2>${tuningField()}</div>
 <div class="practice-actions">
   <button type="button" class="btn primary" data-play-question-chord>Послухати акорд</button>
   <button type="button" class="btn" data-chord-shape-visibility aria-pressed="${state.showChordShape}">Аплікатура</button>
 </div>
 ${state.showChordShape?`<div aria-hidden="true">${board('chord-trainer',voicing)}</div>
 <p class="sub">Від найтовстішої струни: <strong>${shapeLabel}</strong> · 0 = відкрита · × = заглушена</p>`:''}
 <div class="field">
   <span>Вибери акорд</span>
   <div class="chips">${choices.map(choice=>`<button type="button" class="chip ${solved && choice===answer?'active':''}" data-chord-answer="${choice}" ${solved||wrong.includes(choice)?'disabled':''}>${choice}</button>`).join('')}</div>
 </div>
 <p class="feedback ${solved?'good':wrong.length?'bad':''}" role="status">${solved
   ?`Правильно! ${answer} · ${group.title} (${group.intervals}). Тут звучать ${notes}.${answer==='C7'?' У цій аплікатурі пропущено 5 (G).':''}`
   :wrong.length?'Спробуй ще раз. Послухай акорд або порівняй аплікатуру.':'Послухай акорд або розглянь аплікатуру.'}</p>
 <button type="button" class="btn" data-next-chord>Наступний акорд</button>
 </section>`;
}
function renderNotes(){
 if(state.trainer==='chords'){
  renderChordTrainer();
  return;
 }
 if(!state.question) nextQuestion();
 app.innerHTML=hero('Fretboard practice','Note trainer','Name the highlighted note. Build accuracy and speed across the first twelve frets.')+
 trainerModes()+
 trainerStats(progress,state.streak,['Correct answers','Incorrect answers','Accuracy','Current streak','Best streak'])+
 `<section class="panel"><div class="panel-head"><div><h2>Find the note</h2><p class="sub">String ${6-state.question.s}, fret ${state.question.f}</p></div>${tuningField()}</div>
 ${board('notes')}<div class="field"><span>Choose your answer</span><div class="chips">${names.map((n,i)=>`<button class="chip" data-answer="${i}" ${state.answered?'disabled':''}>${n}</button>`).join('')}</div></div>
 <p class="feedback ${state.result}" role="status">${esc(state.feedback||'Choose a note to answer.')}</p>
 </section>`;
}
function phraseNoteName(midi){
 return midi%12===3 ? 'Eb' : note(midi);
}
function phraseTab({title, notes}, index){
 const counts=['1', 'a', '2', 'a', '3', 'a', '4', 'a'];
 const steps=[0, 2, 3, 5, 6, 8, 9, 11];
 const rows=Object.keys(phraseStrings).map(string=>{
  const cells=steps.map(step=>{
   const n=notes.find(n=>n.string===string && n.step===step);
   const fret=n ? (n.bend ? `${n.fret}b${n.fret+n.bend}` : String(n.fret)) : '';
   return n ? `<span data-tab-note="${step}">${fret}</span>${'-'.repeat(4-fret.length)}` : '----';
  });
  return `${string} | ${cells.join('')}|`;
 });
 const countRow=`  | ${counts.map((count,i)=>`<span data-tab-count="${steps[i]}">${count}</span>   `).join('')}|`;
 const noteRow=`  | ${steps.map(step=>{
  const n=notes.find(n=>n.step===step);
  if(!n) return '    ';
  const midi=phraseStrings[n.string]+n.fret;
  const pitch=phraseNoteName(midi);
  const text=n.bend ? `${pitch}→${phraseNoteName(midi+n.bend)}` : pitch;
  return `<span data-tab-note="${step}">${text}</span>${' '.repeat(4-text.length)}`;
 }).join('')}|`;
 const spoken=notes.map(n=>{
  const beat=Math.floor(n.step/stepsPerBeat)+1;
  const time=n.step%stepsPerBeat===0 ? `доля ${beat}` : `upbeat після долі ${beat}`;
  return `${time}, струна ${n.string}, лад ${n.fret}${n.bend?', whole-step band':''}`;
 }).join('. ');
 return `<div data-tab-bar="${index}"><h3>Такт ${index+1} · ${title}</h3><pre aria-label="${spoken}">${[countRow,noteRow,...rows].join('\n')}</pre></div>`;
}
function theoryLink(section, label){
 return `<a class="theory-link" href="#theory/${section}" target="_blank" rel="noopener" aria-label="${label}, відкрити пояснення в новій вкладці">${label}</a>`;
}
function renderLearning(){
 app.innerHTML=hero('Learning','Блюз-рокова фраза на A7',`Зіграй чотири такти з ${theoryLink('shuffle', 'shuffle')}, ${theoryLink('bands', 'whole-step band')} і двома варіантами завершення. Потім зміни останній такт на слух.`)+
 `<article class="practice" lang="uk">
 <section class="panel">
   <h2>Послухай і зіграй</h2>
   <p class="sub">${theoryLink('a7', 'A7')} shuffle · ${theoryLink('tempo', bluesTempo+' BPM')} · ${theoryLink('tempo', '4/4')} · близько 20 хвилин</p>
   <div class="practice-actions">
     <button type="button" class="btn primary" data-practice-audio="backing" aria-pressed="false">Увімкнути A7 backing</button>
     <button type="button" class="btn" data-practice-audio="example" aria-pressed="false">Послухати приклад</button>
   </div>
   <p class="sub">Після 4 кліків ${theoryLink('backing', 'backing')} повторює 4 такти. Приклад додає гітарну фразу. Акцент на кліку позначає першу долю.</p>
   <p class="feedback" id="practice-audio-status" role="status"></p>
 </section>
 <section class="panel">
   <div class="panel-head">
     <h2>Табулатура</h2>
     <button type="button" class="btn" data-practice-visual aria-expanded="false" aria-controls="practice-fretboard">Показати на грифі</button>
   </div>
   <div id="practice-fretboard" hidden>
     <p id="practice-fretboard-note" class="sub">Standard tuning · приклад з уроку</p>
     <div aria-hidden="true">${board('practice')}</div>
   </div>
   <p>${theoryLink('standard-tuning', 'Standard tuning')}, лади 5–9. ${theoryLink('tab', 'TAB')} читається зліва направо. У рядку під рахунком вказані ноти. ${theoryLink('bands', '7b9')} означає whole-step band на 7-му ладу до висоти 9-го. Риски позначають поділки без нової атаки медіатором.</p>
   <p>Перші два такти утворюють ${theoryLink('call-and-response', 'call and response')}.</p>
   <div class="practice-tabs">${bluesPhrase.map(phraseTab).join('')}</div>
   <p>У такті 1 зіграй D на upbeat після другої долі, дотягни до E на третій і заглуши ноту на четвертій. У такті 2 залиш другу долю порожньою, у такті 3 залиш порожньою четверту. У такті 4 дай фінальній A прозвучати до кінця такту.</p>
 </section>
 <section class="panel">
   <h2>Теорія в цій фразі</h2>
   <p>Усі ${theoryLink('intervals', 'інтервали')} тут рахуємо від <strong>A</strong>. ${theoryLink('pentatonic', 'A minor pentatonic')} дає <strong>A–C–D–E–G</strong> (1–♭3–4–5–♭7). Акорд <strong>A7</strong> складається з <strong>A–C#–E–G</strong> (1–3–5–♭7). A, E і G є в обох наборах. Це ${theoryLink('chord-tones', 'chord tones')}, на яких можна завершити фразу. Зіграй фінальну A з четвертого такту й послухай, як вона збігається з басовою опорою A7.</p>
   <dl class="practice-theory">
     <dt><strong>C і C# · ${theoryLink('thirds', '♭3 і 3')}</strong></dt>
     <dd>Між A і C три півтони (${theoryLink('thirds', 'minor third')}), а між A і C# чотири (${theoryLink('thirds', 'major third')}). C дає блюзову напругу проти C# в акорді A7. У четвертому такті C#–C–A дає почути обидві терції перед поверненням на ${theoryLink('root', 'root')}. Під A7 backing зіграй C–A, потім C#–A з тим самим ритмом. Порівняй, як звучить перша нота в кожній парі.</dd>
     <dt><strong>D–Eb–E · 4–♭5–5</strong></dt>
     <dd>Якщо додати Eb до A minor pentatonic, вийде ${theoryLink('blues-scale', 'A blues scale')}. Eb тут працює як ${theoryLink('passing-note', 'passing note')} між D та E, по одному півтону з кожного боку. У першому такті ти проходиш ту саму відстань D→E одним whole-step band. Порівняй плавний підйом у першому такті з трьома окремими атаками в третьому.</dd>
     <dt><strong>Shuffle і ${theoryLink('upbeat', 'upbeat')}</strong></dt>
     <dd>Поділи долю на три рівні частини й рахуй «one-trip-let». Пряма восьма після долі була б посередині, а в цьому shuffle вона припадає на третю частину, «let». У TAB вона позначена <strong>a</strong>. Поплескай першу A з тактів 1 і 3 саме на «let» після першої долі.</dd>
   </dl>
 </section>
 <section class="panel">
   <h2>Три проходи</h2>
   <ol class="practice-steps">
     <li><strong>Відчуй shuffle.</strong> Послухай приклад і відстукуй долі. Під A7 backing двічі зіграй лише такти 1 і 3. Зверни увагу, щоб перша A щоразу звучала на upbeat.</li>
     <li><strong>Перевір інтонацію whole-step band.</strong> Зіграй E на 9-му ладу струни G. Потім зіграй D на 7-му ладу тієї ж струни й підтягни її до E. Підтримай безіменний палець сусідніми пальцями. Повтори тричі, тоді зіграй усі чотири такти під backing.</li>
     <li><strong>${theoryLink('improvisation', 'Імпровізуй')} закінчення.</strong> Залиши такти 1–3 як у TAB. У четвертому пропусти першу G, зіграй E на upbeat після першої долі й C# на другій. Зіграй фінальну A спочатку на третю долю, а наступного разу на upbeat після неї. Вибери закінчення, яке тобі більше подобається.</li>
   </ol>
 </section>
 <section class="panel">
   <h2>Запиши й послухай</h2>
   <p>Запиши вісім тактів. Спочатку зіграй фразу за TAB, потім свій варіант. Послухай, чи вчасно входиш на upbeat, чи точно доходиш до E і як фінальна A лягає на backing.</p>
   <div class="tasks">${Object.entries(phrasingChecks).map(([id, label])=>`<label class="task"><input type="checkbox" data-task="${id}" ${progress.tasks[id]?'checked':''}><span>${label}</span></label>`).join('')}</div>
   <p class="sub">Позначки зберігаються в цьому браузері.</p>
 </section>
 </article>`;
}
function renderTheory(){
 app.innerHTML=`<article class="theory" lang="uk">
 ${hero('Theory','Теорія на грифі','Пояснення до вправ у Learning.')}
 <section class="panel" aria-labelledby="intervals">
   <h2 id="intervals" tabindex="-1">Що таке інтервал?</h2>
   <p><strong>Interval</strong> — це відстань за висотою між двома нотами. На одній струні крок на один лад дорівнює одному півтону (<em>semitone</em>), а два лади — одному тону (<em>whole step</em>). Наприклад, на струні D нота A звучить на 7-му ладу, C — на 10-му, а C# — на 11-му. Від A до C три півтони, а від A до C# чотири.</p>
   <h3 id="thirds" tabindex="-1">Як читати 1, ♭3 і 3</h3>
   <p>Цифра показує, якою за рахунком є літера ноти, якщо почати від опорної. A–B–C охоплює три назви, тому і A→C, і A→C# — це терції (<em>thirds</em>). Кількість півтонів уточнює, яка саме терція. У формулах гам і акордів 1 — це сама опорна нота (<em>root</em>), 3 — <em>major third</em>, а ♭3 — на півтону нижча <em>minor third</em>.</p>
   <dl class="practice-theory">
     <dt><strong>A→C · ♭3 · minor third · 3 півтони</strong></dt>
     <dd>Струна D, лади 7→10. C входить до A minor pentatonic.</dd>
     <dt><strong>A→C# · 3 · major third · 4 півтони</strong></dt>
     <dd>Струна D, лади 7→11. C# є chord tone акорду A7.</dd>
     <dt><strong>A→E · 5 · perfect fifth · 7 півтонів</strong></dt>
     <dd>Струна D, лади 7→14. E входить і до A minor pentatonic, і до A7. У вправі ти дотягуєшся до E від D за допомогою whole-step band. Від D до E два півтони, а від A до тієї самої E сім.</dd>
   </dl>
   <h3>Спробуй під A7</h3>
   <p>У Learning увімкни A7 backing. Зіграй A–C–A, потім A–C#–A тим самим ритмом. Послухай, як змінюється середня нота. Так ти зв’яжеш числа ♭3 і 3 зі звучанням, яке вже є у вправі.</p>
 </section>
 <section class="panel" aria-labelledby="pentatonic">
   <h2 id="pentatonic" tabindex="-1">A minor pentatonic</h2>
   <p>Pentatonic — це scale з п’яти нот. У A minor pentatonic це A, C, D, E, G (1, ♭3, 4, 5, ♭7 від A). У першому такті ти вже використовуєш чотири її ноти: A, C, D і E. Зіграй їх як у TAB і зверни увагу, як ритм і пауза перетворюють їх на фразу.</p>
   <h3 id="blues-scale" tabindex="-1">A blues scale</h3>
   <p>A minor blues scale — це A minor pentatonic з доданою ♭5, нотою Eb. Порівняй D–E та D–Eb–E у третьому такті. Додаткова нота змінює звучання переходу, а кінцева E в обох випадках та сама.</p>
   <h3 id="passing-note" tabindex="-1">Passing note</h3>
   <p>Passing note з’єднує дві ноти фрази. Тут Eb стоїть між D і E, по півтону від кожної. Під A7 зіграй D–Eb–E спочатку із зупинкою на Eb, а потім із зупинкою на E. Так можна почути, скільки напруги залишає Eb, коли на ній затриматися.</p>
 </section>
 <section class="panel" aria-labelledby="a7">
   <h2 id="a7" tabindex="-1">Акорд A7</h2>
   <p>A7 — це dominant seventh chord зі ступенями 1–3–5–♭7: A, C#, E, G. Цифра 7 у назві акорду позначає додану seventh, у цьому випадку G. У вправі A7 звучить у всіх чотирьох тактах.</p>
   <h3 id="chord-tones" tabindex="-1">Chord tones</h3>
   <p>Chord tones — це ноти, з яких складається акорд, що звучить у цей момент. Для A7 це A, C#, E та G. Під backing закінчи одну й ту саму коротку фразу спочатку на E, а потім на A. Обидві ноти входять в акорд, але A сильніше підкреслює його центр.</p>
   <h3 id="root" tabindex="-1">Root</h3>
   <p>Root — основна нота, від якої будується акорд або рахується формула scale. У цій вправі A є root акорду A7 та опорною нотою A minor pentatonic. Знайди A на 7-му ладу струни D і зіграй її окремо в кінці четвертого такту.</p>
 </section>
 <section class="panel" aria-labelledby="shuffle">
   <h2 id="shuffle" tabindex="-1">Shuffle</h2>
   <p>У цьому shuffle пара восьмих ділить долю нерівно. Перша восьма займає приблизно дві третини, друга — останню третину. Під backing рахуй «one-trip-let, two-trip-let» і плескай на «one» та «let» кожної долі. Прямі восьмі поділили б долю навпіл.</p>
   <h3 id="upbeat" tabindex="-1">Upbeat</h3>
   <p>Тут upbeat — друга восьма між двома основними долями. У нашому shuffle це «let», а в TAB — <strong>a</strong>. У першому такті нота A вступає на «let» після першої долі. Порівняй цей вступ зі вступом A точно на першу долю.</p>
   <h3 id="tempo" tabindex="-1">BPM і 4/4</h3>
   <p>BPM означає beats per minute. Тут 72 BPM — це 72 четвертні долі за хвилину. Розмір 4/4 каже, що в такті чотири такі долі. Рахуй 1–2–3–4 від яскравішого кліку, а для shuffle поділи кожну долю на три частини.</p>
 </section>
 <section class="panel" aria-labelledby="tab">
   <h2 id="tab" tabindex="-1">TAB</h2>
   <p>Кожен рядок TAB відповідає струні, а цифра позначає лад. Наприклад, 7 у рядку D — це 7-й лад струни D, нота A. Читай зліва направо та звіряй місце атаки з рахунком над TAB. Позначка a — upbeat, а риска означає, що в цій позиції немає нової атаки.</p>
   <h3 id="standard-tuning" tabindex="-1">Standard tuning</h3>
   <p>Від найтовстішої струни до найтоншої відкриті струни мають ноти E–A–D–G–B–E. У цій вправі TAB показує тільки три струни, на яких ти граєш: B, G і D. Вищі за звучанням струни записані вище.</p>
   <h3 id="bands" tabindex="-1">Whole-step band і 7b9</h3>
   <p>Під час band ти підтягуєш струну, щоб підвищити звучання ноти. Whole step — два півтони. 7b9 означає, що ти затискаєш 7-й лад і підтягуєш струну до висоти ноти на 9-му. У першому такті на струні G це D→E. Спершу послухай E на 9-му ладу окремо, потім спробуй отримати ту саму висоту з 7-го.</p>
 </section>
 <section class="panel" aria-labelledby="backing">
   <h2 id="backing" tabindex="-1">Backing і loop</h2>
   <p>Backing — це акомпанемент, під який ти граєш свою партію. У вправі це бас, барабани й ритм-гітара на A7. Loop — уривок, що повторюється. Тут він має чотири такти, тому на п’ятому такті ти знову чуєш початок.</p>
   <h3 id="call-and-response" tabindex="-1">Call and response</h3>
   <p>Call — музичне запитання, response — відповідь на нього. У першому такті фраза піднімається від A до E й робить паузу. У другому відповідь починається нижче, з G, і коротко завершується на A. Зіграй ці два такти й послухай, як пауза відділяє одну думку від іншої.</p>
   <h3 id="improvisation" tabindex="-1">Improvisation</h3>
   <p>Імпровізація — це вибір нот, ритму або способу гри в момент виконання. Почни з одного рішення: у четвертому такті залиш ноту A, але щоразу обирай на слух, чи зіграти її на третій долі, чи на upbeat після неї.</p>
 </section>
 </article>`;
}
function render(){
 document.querySelectorAll('[data-route]').forEach(a=>{a.classList.toggle('active',a.dataset.route===state.route);if(a.dataset.route===state.route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 if(state.route==='scales')renderScales();else if(state.route==='notes')renderNotes();else if(state.route==='theory')renderTheory();else renderLearning();
 if(!storageAvailable)document.querySelector('.local-status').textContent='Storage unavailable';
}
function playQuestion(){
 if(state.route==='notes' && state.trainer==='notes' && state.question) play(state.question.s,state.question.f);
}
function route(){
 clearTimeout(questionTimer);
 const [r, section]=location.hash.slice(1).split('/'), previous=state.route;
 if(previous==='learning' && r!=='learning') stopPracticeAudio();
 state.route=['scales','notes','learning','theory'].includes(r)?r:'scales';
 const previousTrainer=state.trainer;
 state.trainer=section==='chords'?'chords':'notes';
 if(state.route==='notes' && state.trainer==='notes' && state.answered) nextQuestion();
 render();
 if(state.route==='theory'){
  const heading=section && document.getElementById(section);
  if(heading && heading.matches('.theory [tabindex="-1"]')){
   heading.scrollIntoView({block:'start'});
   heading.focus({preventScroll:true});
  }else{
   window.scrollTo(0,0);
  }
 }
 if(state.route==='notes' && (previous!=='notes' || previousTrainer!==state.trainer)) playQuestion();
}
function play(s,f){
 const midi=tunings[state.tuning][s]+f;
 playMidi(midi);
}
const practiceAudio={mode:null, source:null, countIn:null};
const practiceBuffers={};
let practiceCountIn;
let practiceFrame;

function revealPracticeFret(fret){
 if(!fret || fret.closest('[hidden]')) return;
 const viewport=fret.closest('.board-scroll');
 const cell=fret.getBoundingClientRect();
 const edges=viewport.getBoundingClientRect();
 if(cell.right>edges.right || cell.left<edges.left){
  viewport.scrollLeft+=cell.left+cell.width/2-edges.left-edges.width/2;
 }
}

function startPracticeVisualization(context, start, loopDuration){
 const bars=[...app.querySelectorAll('[data-tab-bar]')];
 const readout=app.querySelector('#practice-fretboard-note');
 const frets=new Map([...app.querySelectorAll('[data-practice-fret]')].map(cell=>[cell.dataset.practiceFret,cell]));
 let active=[];
 let lastPosition='';

 function frame(){
  if(!bars[0]?.isConnected) return;
  const {bar,step,note,bent}=phrasePosition(context.currentTime-start,loopDuration);
  const position=`${bar}:${step}:${note?.step}:${bent}`;
  if(position!==lastPosition){
   active.forEach(element=>element.classList.remove('is-playing'));
   const tab=bars[bar];
   const count=tab.querySelector(`[data-tab-count="${step%stepsPerBeat===1?step-1:step}"]`);
   active=[tab,count].filter(Boolean);
   const beat=Math.floor(step/stepsPerBeat)+1;
   const location=`Такт ${bar+1} · доля ${beat}${step%stepsPerBeat===2?'a':''}`;
   if(note){
    const fret=note.fret+(bent?note.bend:0);
    const cell=frets.get(`${note.string}${fret}`);
    active.push(...tab.querySelectorAll(`[data-tab-note="${note.step}"]`));
    if(cell) active.push(cell);
    revealPracticeFret(cell);
    const pitch=phraseNoteName(phraseStrings[note.string]+fret);
    const fingering=`струна ${note.string}, лад ${note.fret}`;
    readout.textContent=bent
     ? `${location} · ${pitch} · ${fingering} підтягнуто до висоти ладу ${fret}`
     : `${location} · ${pitch} · ${fingering}${note.bend?' · початок whole-step band':''}`;
   }else{
    readout.textContent=`${location} · пауза`;
   }
   active.forEach(element=>element.classList.add('is-playing'));
   lastPosition=position;
  }
  practiceFrame=requestAnimationFrame(frame);
 }
 frame();
}

function stopPracticeVisualization(){
 cancelAnimationFrame(practiceFrame);
 app.querySelectorAll('.is-playing').forEach(element=>element.classList.remove('is-playing'));
 const readout=app.querySelector('#practice-fretboard-note');
 if(readout) readout.textContent='Standard tuning · приклад з уроку';
}

function togglePracticeFretboard(button){
 const fretboard=document.getElementById('practice-fretboard');
 const opening=fretboard.hidden;
 fretboard.hidden=!opening;
 button.setAttribute('aria-expanded',String(opening));
 button.textContent=opening?'Сховати гриф':'Показати на грифі';
 if(opening){
  revealPracticeFret(fretboard.querySelector('.is-playing'));
  if(practiceAudio.mode!=='example') togglePracticeAudio('example');
 }else if(practiceAudio.mode==='example'){
  stopPracticeAudio();
 }
}

function setPracticeAudioUI(mode,message=''){
 const status=document.querySelector('#practice-audio-status');
 if(!status) return;
 status.textContent=message;
 app.querySelectorAll('[data-practice-audio]').forEach(button=>{
  const selected=button.dataset.practiceAudio===mode;
  button.setAttribute('aria-pressed',String(selected));
  button.textContent=selected?'Зупинити':button.dataset.practiceAudio==='backing'?'Увімкнути A7 backing':'Послухати приклад';
 });
}
function stopPracticeAudio(){
 const {source,countIn}=practiceAudio;
 practiceAudio.mode=null;
 practiceAudio.source=null;
 practiceAudio.countIn=null;
 source?.stop();
 countIn?.stop();
 stopPracticeVisualization();
 setPracticeAudioUI(null);
}
async function togglePracticeAudio(mode){
 const wasPlaying=practiceAudio.mode===mode;
 stopPracticeAudio();
 if(wasPlaying) return;
 practiceAudio.mode=mode;
 setPracticeAudioUI(mode,'Завантаження аудіо…');
 // Keep a separate playback request so a canceled render cannot start later.
 const request=practiceAudio.request=Symbol();
 try{
  const context=getAudioContext();
  await context.resume();
  practiceBuffers[mode]??=makePracticeBuffer(mode,context);
  const countIn=mode==='backing' ? practiceCountIn??=makePracticeCountIn(context.sampleRate).catch(error=>{
   practiceCountIn=undefined;
   throw error;
  }) : null;
  const [{buffer,sampled},countInBuffer]=await Promise.all([practiceBuffers[mode],countIn]);
  if(!sampled) delete practiceBuffers[mode];
  if(practiceAudio.mode!==mode || practiceAudio.request!==request) return;
  const source=context.createBufferSource();
  source.buffer=buffer;
  source.loop=true;
  source.connect(context.destination);
  const start=context.currentTime;
  source.start(start+(countInBuffer?.duration??0));
  practiceAudio.source=source;
  const message=mode==='example'?'Грає гітарний приклад.':'Грає A7 backing.';
  const playingMessage=sampled?message:'Грає з синтезованими звуками.';
  if(countInBuffer){
   const clickTrack=context.createBufferSource();
   clickTrack.buffer=countInBuffer;
   clickTrack.connect(context.destination);
   clickTrack.onended=()=>{
    if(practiceAudio.countIn!==clickTrack) return;
    practiceAudio.countIn=null;
    setPracticeAudioUI(mode,playingMessage);
   };
   clickTrack.start(start);
   practiceAudio.countIn=clickTrack;
   setPracticeAudioUI(mode,'Відлік · 4 удари');
  }else{
   setPracticeAudioUI(mode,playingMessage);
   if(mode==='example') startPracticeVisualization(context,start,buffer.duration);
  }
 }catch{
  delete practiceBuffers[mode];
  if(practiceAudio.mode!==mode || practiceAudio.request!==request) return;
  stopPracticeAudio();
  setPracticeAudioUI(null,`Аудіо не запустилося. Спробуй ще раз або встанови метроном на ${bluesTempo} BPM.`);
 }
}
app.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.practiceAudio) togglePracticeAudio(d.practiceAudio);
 else if(d.practiceVisual!==undefined) togglePracticeFretboard(b);
 else if(d.root!==undefined){state.root=+d.root;state.chord=-1;state.shape=null;render();}
 else if(d.shape && Object.hasOwn(chordShapes,d.shape)){
  state.shape=d.shape;
  state.chord=-1;
  renderScales();
  app.querySelector(`[data-shape="${d.shape}"]`).focus({preventScroll:true});
 }
 else if(d.playShape!==undefined && state.shape){
  playChord(voicingPitches(chordVoicing(state.shape)));
 }
 else if(d.playQuestionChord!==undefined){
  playChord(voicingPitches(chordVoicing(state.chordQuestion.answer)));
 }
 else if(d.chordShapeVisibility!==undefined){
  state.showChordShape=!state.showChordShape;
  renderChordTrainer();
  app.querySelector('[data-chord-shape-visibility]').focus({preventScroll:true});
 }
 else if(d.nextChord!==undefined){
  state.chordQuestion=newChordQuestion(state.chordQuestion.answer);
  renderChordTrainer();
  app.querySelector('[data-play-question-chord]').focus({preventScroll:true});
  if(!state.showChordShape) playChord(voicingPitches(chordVoicing(state.chordQuestion.answer)));
 }
 else if(d.chordAnswer!==undefined){
  const question=state.chordQuestion;
  if(question.solved || !question.choices.includes(d.chordAnswer) || question.wrong.includes(d.chordAnswer)) return;
  question.solved=d.chordAnswer===question.answer;
  if(!question.solved) question.wrong.push(d.chordAnswer);
  state.chordStreak=recordTrainerAnswer(progress.chords,state.chordStreak,question.solved);
  renderChordTrainer();
  const focus=question.solved?'[data-next-chord]':'[data-chord-answer]:not([disabled])';
  app.querySelector(focus)?.focus({preventScroll:true});
 }
 else if(d.label){state.labels=d.label;render();}
 else if(d.chord!==undefined){state.chord=+d.chord;state.shape=null;render();}
 else if(d.all!==undefined){state.chord=-1;state.shape=null;render();}
 else if(d.fret!==undefined && (state.route==='scales' || state.route==='notes')){play(+d.string,+d.fret);}
 else if(d.answer!==undefined&&!state.answered){
  playMidi(60 + Number(d.answer));
  const n=toneAt(state.question.s,state.question.f),ok=+d.answer===n;
  state.streak=recordTrainerAnswer(progress,state.streak,ok);
  state.result=ok?'good':'bad';
  state.feedback=ok?'Correct! '+note(n)+'.':'Try again.';
  state.answered=ok;
  render();
  if(!ok)return;
  questionTimer=setTimeout(()=>{
   if(state.route!=='notes')return;
   nextQuestion();render();playQuestion();
  },1100);
 }
});
app.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='scale'){state.scale=el.value;state.chord=-1;state.shape=null;render();}
 else if(el.id==='tuning'){
  clearTimeout(questionTimer);
  state.tuning=el.value;
  if(state.route==='notes' && state.trainer==='notes') nextQuestion();
  render();
  playQuestion();
 }
 else if(Object.hasOwn(phrasingChecks,el.dataset.task)){progress.tasks[el.dataset.task]=el.checked;save();}
});
preloadGuitar();
window.addEventListener('hashchange',route);
route();
