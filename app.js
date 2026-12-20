import {getAudioContext, makePracticeBuffer, makePracticeCountIn, playChord, playMidi, preloadGuitar} from './audio.js';
import {loopDuration, noteMidi, phrasePosition} from './phrase.js';
import {lessonGroups, lessons, lessonRedirects} from './lessons/index.js?v=sections-tracks-1';
import {openRangeEditor, mountScore, playPause, restartScore, setAutoScroll, setCountIn, setMix, setSpeed, selectGuitarTrack, stopScore} from './gp-lesson.js?v=restart-1';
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
const key = 'fretroom-progress-v1';
const trainerTotals = () => ({attempts:0,correct:0,best:0});
const playbackDefaults = () => ({countIn:true, autoScroll:true, singleRow:false});
const initial = () => ({tasks:{}, ...trainerTotals(), chords:trainerTotals(), playback:playbackDefaults()});
let progress = initial();
try {
 const saved=JSON.parse(localStorage.getItem(key));
 if(saved && typeof saved==='object'){
  progress={...initial(),...saved,
   tasks:saved.tasks && typeof saved.tasks==='object'?saved.tasks:{},
   chords:{...trainerTotals(),...saved.chords},
   playback:{...playbackDefaults(),...saved.playback}};
 }
}catch{}
let storageAvailable=true;
function save(){try{localStorage.setItem(key,JSON.stringify(progress));}catch{storageAvailable=false;}}
const state={route:'scales',root:9,scale:'minorP',tuning:'standard',labels:'notes',chord:-1,shape:null,question:null,feedback:'',result:'',streak:0,answered:false,trainer:'notes',chordQuestion:null,chordStreak:0,showChordShape:true,lesson:null,lessonGroup:null};
const app=document.querySelector('#app');
const mod=n=>((n%12)+12)%12;
const note=n=>names[mod(n)];
const toneAt=(s,f)=>mod(tunings[state.tuning][s]+f);
const scaleNotes=()=>scales[state.scale].steps.map(x=>note(state.root+x));
const currentLesson=()=>lessons.find(lesson=>lesson.id===state.lesson);
const groupOf=lesson=>lessonGroups.find(group=>group.lessons.includes(lesson));
const sourceLabels={gp3:'Guitar Pro', gp4:'Guitar Pro', gp5:'Guitar Pro', text:'TAB з тексту', screenshot:'TAB зі скриншота'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function options(obj,selected){return Object.entries(obj).map(([v,label])=>`<option value="${v}" ${v===selected?'selected':''}>${label}</option>`).join('');}
function hero(k,title,desc){return `<section class="hero"><p class="eyebrow">${k}</p><h1>${title}</h1><p class="intro">${desc}</p></section>`;}
function tuningField(){return `<label class="field"><span>Tuning</span><select id="tuning">${options({standard:'Standard · E A D G B E',dropD:'Drop D · D A D G B E'},state.tuning)}</select></label>`;}
function board(mode, voicing, practiceLesson=currentLesson()){
 const isPractice=mode==='practice';
 const isChordTrainer=mode==='chord-trainer';
 const maxFret=isChordTrainer?5:isPractice?Math.max(12,...practiceLesson.bars.flatMap(bar=>bar.notes.map(n=>n.fret))):12;
 const revealed=isChordTrainer && state.chordQuestion.solved;
 const strings=isPractice && practiceLesson.tuning?practiceLesson.tuning:tunings[isPractice?'standard':state.tuning];
 const lesson=isPractice?practiceLesson:null;
 const practiceFrets=new Set(isPractice?lesson.bars.flatMap(({notes})=>notes.filter(n=>!n.dead).flatMap(({string,fret,bend})=>{
  const open=lesson.strings[string];
  return bend?[`${open}:${fret}`,`${open}:${fret+bend}`]:[`${open}:${fret}`];
 })):[]);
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
    const key=`${strings[s]}:${f}`;
    const used=practiceFrets.has(key);
    rows+=`<div class="${cls}" ${used?`data-practice-fret="${key}"`:''} style="--wire:${wire}px"><span class="tone ${used?'':'hidden'}">${used?phraseNoteName(lesson,n):''}</span></div>`;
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
function phraseNoteName(lesson,midi){
 return lesson.spelling?.[mod(midi)] ?? note(midi);
}
function stepNoteNames(lesson,notes){
 const pitches=notes.filter(n=>!n.dead).map(n=>{
  const midi=noteMidi(lesson,n);
  const pitch=phraseNoteName(lesson,midi);
  return n.bend ? `${pitch}→${phraseNoteName(lesson,midi+n.bend)}` : pitch;
 });
 return pitches.length ? pitches.join(' ') : 'x';
}
function phraseTab(lesson){
 const steps=lesson.counts.map(([step])=>step);
 const fretText=n=>n.dead ? 'x' : n.bend ? `${n.fret}b${n.fret+n.bend}` : String(n.fret);
 return ({title, notes}, index)=>{
  const labels=steps.map(step=>{
   const at=notes.filter(n=>n.step===step);
   return at.length ? stepNoteNames(lesson,at) : '';
  });
  const width=Math.max(4,...labels.map(label=>label.length+1),...notes.map(n=>fretText(n).length+1));
  const rows=Object.keys(lesson.strings).map(string=>{
   const cells=steps.map(step=>{
    const n=notes.find(n=>n.string===string && n.step===step);
    if(!n) return '-'.repeat(width);
    const fret=fretText(n);
    return `<span data-tab-note="${step}">${fret}</span>${'-'.repeat(width-fret.length)}`;
   });
   return `<span class="tab-lead">${string} | </span>${cells.join('')}|`;
  });
  const countRow=`<span class="tab-lead">  | </span>${lesson.counts.map(([step,count])=>`<span data-tab-count="${step}">${count}</span>${' '.repeat(width-count.length)}`).join('')}|`;
  const noteRow=`<span class="tab-lead">  | </span>${steps.map((step,i)=>labels[i] ? `<span data-tab-note="${step}">${labels[i]}</span>${' '.repeat(width-labels[i].length)}` : ' '.repeat(width)).join('')}|`;
  const spoken=notes.map(n=>{
   const beat=Math.floor(n.step/lesson.stepsPerBeat)+1;
   const time=n.step%lesson.stepsPerBeat===0 ? `доля ${beat}` : `upbeat після долі ${beat}`;
   return `${time}, струна ${n.string}, ${n.dead?'dead note':`лад ${n.fret}`}${n.bend?', whole-step band':''}`;
  }).join('. ');
  return `<div data-tab-bar="${index}"><h3>Такт ${index+1} · ${title}</h3><pre aria-label="${spoken}">${[countRow,noteRow,...rows].join('\n')}</pre></div>`;
 };
}
function theoryLink(section, label){
 return `<a class="theory-link" href="#theory/${section}" target="_blank" rel="noopener" aria-label="${label}, відкрити пояснення в новій вкладці">${label}</a>`;
}
function playbackOptions(phrase=false){
 return `<div class="practice-options">
   ${phrase?`<label class="task practice-option"><input type="checkbox" id="singlerow-option" ${progress.playback.singleRow?'checked':''}><span>Один рядок TAB</span></label>`:''}
   <label class="task practice-option"><input type="checkbox" id="countin-option" ${progress.playback.countIn?'checked':''}><span>Відлік метрономом</span></label>
   <label class="task practice-option"><input type="checkbox" id="autoscroll-option" ${progress.playback.autoScroll?'checked':''}><span>Автопрокрутка TAB</span></label>
 </div>`;
}
function lessonEyebrow(lesson){
 const group=groupOf(lesson);
 return `<a href="#learning">Learning</a> <span aria-hidden="true">·</span> <a href="#learning/${group.id}">${esc(group.title)}</a> <span aria-hidden="true">·</span> <span aria-current="page">${esc(lesson.title)}</span>`;
}
function recordPanel(lesson){
 return `<section class="panel">
   <h2>Запиши й послухай</h2>
   ${lesson.record(theoryLink)}
   <div class="tasks">${Object.entries(lesson.checks).map(([id, label])=>`<label class="task"><input type="checkbox" data-task="${id}" ${progress.tasks[id]?'checked':''}><span>${label}</span></label>`).join('')}</div>
   <p class="sub">Позначки зберігаються в цьому браузері.</p>
 </section>`;
}
function renderPhraseLesson(lesson){
 app.innerHTML=hero(lessonEyebrow(lesson),lesson.title,lesson.intro(theoryLink))+
 `<article class="practice" lang="uk">
 <section class="panel">
   <h2>Послухай і зіграй</h2>
   <p class="sub">${lesson.meta(theoryLink)}</p>
   <div class="practice-actions">
     <button type="button" class="btn primary" data-practice-audio="backing" aria-pressed="false">${lesson.backing.label}</button>
     <button type="button" class="btn" data-practice-audio="example" aria-pressed="false">Послухати приклад</button>
   </div>
   <p class="sub">${lesson.listenNote(theoryLink)} Пробіл запускає приклад і зупиняє будь-яке відтворення. R перезапускає поточний режим із початку.</p>
   <p class="feedback" id="practice-audio-status" role="status"></p>
 </section>
 <section class="panel">
   <div class="panel-head">
     <h2>Табулатура</h2>
     <div class="panel-tools">
       ${playbackOptions(true)}
       <button type="button" class="btn" data-practice-visual aria-expanded="false" aria-controls="practice-fretboard">Показати на грифі</button>
     </div>
   </div>
   <div id="practice-fretboard" hidden>
     <p id="practice-fretboard-note" class="sub">Standard tuning · приклад з уроку</p>
     <div aria-hidden="true">${board('practice')}</div>
   </div>
   ${lesson.tabIntro(theoryLink)}
   <div class="practice-tabs${progress.playback.singleRow?' is-single-row':''}">${lesson.bars.map(phraseTab(lesson)).join('')}</div>
   ${lesson.tabOutro(theoryLink)}
 </section>
 ${lesson.sections(theoryLink)}
 ${recordPanel(lesson)}
 </article>`;
}
function setGpStatus(message){
 const status=app.querySelector('#gp-status');
 if(status) status.textContent=message;
}
function renderGpLesson(lesson){
 app.innerHTML=hero(lessonEyebrow(lesson),lesson.title,lesson.intro(theoryLink))+
 `<article class="practice" lang="uk">
 <section class="panel">
   <h2>Послухай і зіграй</h2>
   <p class="sub">${lesson.meta(theoryLink)}</p>
   <div class="controls">
     <button type="button" class="btn primary" data-gp-play aria-pressed="false" disabled>Завантаження…</button>
     <label class="field"><span>Гітарна доріжка</span><select id="gp-track" disabled><option>Завантаження…</option></select></label>
     <label class="field"><span>Що грає</span><select id="gp-mix">${options({solo:'Тільки гітара',band:'Гітара + band',minus:'Без гітари'},'solo')}</select></label>
     <label class="field"><span>Темп</span><select id="gp-speed">${options({'0.5':'50%','0.75':'75%','1':'100%'},'1')}</select></label>
   </div>
   <p class="sub">Якщо увімкнено «Відлік метрономом», перед запуском звучать 4 кліки. Риф повторюється, доки не натиснеш «Зупинити» або пробіл. R перезапускає з першого такту обраного діапазону, а без діапазону — з початку уроку.</p>
   <p class="feedback" id="gp-status" role="status"></p>
 </section>
 <section class="panel">
   <div class="panel-head">
     ${lesson.tabHelp?`<div class="tab-help">
       <h2><button type="button" class="tab-help-trigger" aria-describedby="tab-help-content">Табулатура <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 11v6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="7" r="1" fill="currentColor"/></svg></button></h2>
       <div class="tab-tooltip" id="tab-help-content" role="tooltip">${lesson.tabHelp(theoryLink)}</div>
     </div>`:'<h2>Табулатура</h2>'}
     <div class="panel-tools">
       ${playbackOptions()}
       <button type="button" class="btn" data-practice-visual aria-expanded="false" aria-controls="practice-fretboard" disabled>Показати на грифі</button>
     </div>
   </div>
   <div id="practice-fretboard" hidden>
     <p id="practice-fretboard-note" class="sub">Ноти з Guitar Pro</p>
     <div id="gp-fretboard"></div>
   </div>
   ${lesson.tabIntro(theoryLink)}
   <div class="gp-viewport"><div id="gp-score"></div></div>
   <p class="sub">Натисни на ноту в TAB, і відтворення почнеться з цього місця. Клік поза обраним діапазоном повертає повтор усіх тактів.</p>
   <button type="button" class="btn" data-gp-range disabled>Обрати діапазон тактів</button>
 </section>
 ${lesson.sections(theoryLink)}
 ${recordPanel(lesson)}
 </article>`;
 const help=app.querySelector('.tab-help');
 if(help){
  const showHelp=()=>{
   const rect=help.getBoundingClientRect();
   const below=window.innerHeight-rect.bottom;
   const above=rect.top>below;
   help.classList.toggle('above',above);
   help.style.setProperty('--tab-help-height',`${Math.max(120,(above?rect.top:below)-16)}px`);
   help.classList.remove('dismissed');
  };
  help.addEventListener('pointerenter',showHelp);
  help.addEventListener('focusin',showHelp);
  help.addEventListener('keydown',event=>{
   if(event.key==='Escape') help.classList.add('dismissed');
  });
 }
 const button=app.querySelector('[data-gp-play]');
 let guitarTrack;
 mountScore(app.querySelector('#gp-score'),lesson,{
  autoScroll:progress.playback.autoScroll,
  countIn:progress.playback.countIn,
  onScore(track, guitars){
   if(!button.isConnected) return;
   guitarTrack=track;
   const selector=app.querySelector('#gp-track');
   selector.innerHTML=guitars.map(guitar=>`<option value="${guitar.index}">${esc(guitar.name.trim())}</option>`).join('');
   selector.value=String(track.index);
   const staff=track.staves[0];
   const tuning=staff.stringTuning.tunings;
   const strings=Object.fromEntries(tuning.map((midi,index)=>[tuning.length-index,midi]));
   const bars=staff.bars.map(bar=>({notes:bar.voices.flatMap(voice=>voice.beats.flatMap(beat=>beat.notes.map(n=>({string:n.string,fret:n.fret,dead:n.isDead}))))}));
   app.querySelector('#gp-fretboard').innerHTML=board('practice',null,{tuning,strings,bars});
  },
  onRangeChange(range){
   if(!button.isConnected || !guitarTrack) return;
   const bars=guitarTrack.staves[0].bars;
   const selected=range?bars.slice(range[0]-1,range[1]):bars;
   const positions=new Set(selected.flatMap(bar=>bar.voices.flatMap(voice=>voice.beats.flatMap(beat=>
    beat.notes.filter(n=>!n.isDead).map(n=>`${n.stringTuning}:${n.fret}`)))));
   app.querySelectorAll('#gp-fretboard [data-practice-fret]').forEach(cell=>{
    const visible=positions.has(cell.dataset.practiceFret);
    cell.querySelector('.tone').classList.toggle('hidden',!visible);
    if(!visible) cell.classList.remove('is-playing');
   });
  },
  onBeats(beats){
   if(button.isConnected) showGpBeats(beats,guitarTrack?.name.trim());
  },
  onReady(){
   if(!button.isConnected) return;
   setMix(app.querySelector('#gp-mix').value);
   setSpeed(Number(app.querySelector('#gp-speed').value));
   button.disabled=false;
   app.querySelector('#gp-track').disabled=false;
   app.querySelector('[data-gp-range]').disabled=false;
   app.querySelector('[data-practice-visual]').disabled=false;
   button.textContent='Відтворити';
  },
  onState(playing){
   if(!button.isConnected) return;
   button.setAttribute('aria-pressed',String(playing));
   button.textContent=playing?'Зупинити':'Відтворити';
   if(!playing) stopPracticeVisualization();
  },
  onError(error){
   console.warn('Fretroom could not load the Guitar Pro lesson.', error);
   setGpStatus(`Урок не завантажився. Встанови метроном на ${lesson.tempo} BPM.`);
  },
 });
}
function lessonCard(lesson){
 const tag=sourceLabels[lesson.source];
 return `<a class="panel lesson-card" href="#learning/${lesson.id}">${tag?`<span class="tag">${tag}</span>`:''}<h3>${esc(lesson.menuTitle)}</h3></a>`;
}
function renderLessonList(){
 const group=lessonGroups.find(group=>group.id===state.lessonGroup);
 const groups=group?[group]:lessonGroups;
 app.innerHTML=(group?hero(`<a href="#learning">Learning</a> <span aria-hidden="true">·</span> <span aria-current="page">${esc(group.title)}</span>`,esc(group.title),esc(group.description)):hero('Learning','Learning','Обери фрази для соло або рифи з пісень.'))+
 `<div class="lesson-list" lang="uk">${groups.map(item=>`<section class="lesson-group" aria-label="${esc(item.title)}">
   ${group?'':`<h2><a href="#learning/${item.id}">${esc(item.title)}</a></h2><p class="sub">${esc(item.description)}</p>`}
   <div class="lesson-grid">${item.lessons.map(lessonCard).join('')}</div>
 </section>`).join('')}</div>`;
}
function renderLearning(){
 const lesson=currentLesson();
 if(!lesson) renderLessonList();
 else if(lesson.kind==='gp') renderGpLesson(lesson);
 else renderPhraseLesson(lesson);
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
 const activeGroup=state.lessonGroup ?? (currentLesson() && groupOf(currentLesson()).id);
 document.querySelectorAll('[data-group-link]').forEach(a=>{
  if(state.route==='learning' && a.dataset.groupLink===activeGroup) a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 });
 if(state.route==='scales')renderScales();else if(state.route==='notes')renderNotes();else if(state.route==='theory')renderTheory();else renderLearning();
 if(!storageAvailable)document.querySelector('.local-status').textContent='Storage unavailable';
}
function playQuestion(){
 if(state.route==='notes' && state.trainer==='notes' && state.question) play(state.question.s,state.question.f);
}
function route(){
 clearTimeout(questionTimer);
 const [r, section]=location.hash.slice(1).split('/'), previous=state.route, previousLesson=state.lesson;
 if(r==='learning' && lessonRedirects[section]){
  location.replace(`#learning/${lessonRedirects[section]}`);
  return;
 }
 const next=['scales','notes','learning','theory'].includes(r)?r:'scales';
 const nextLesson=next==='learning' ? (lessons.some(lesson=>lesson.id===section)?section:null) : previousLesson;
 if(previous==='learning' && (next!=='learning' || nextLesson!==previousLesson)){
  stopPracticeAudio();
  stopScore();
 }
 state.route=next;
 state.lesson=nextLesson;
 if(next==='learning') state.lessonGroup=lessonGroups.some(group=>group.id===section)?section:null;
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
const practiceCountIns={};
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

function revealTabPosition(tab,newBar){
 const row=tab.closest('.is-single-row');
 const viewport=row ?? tab.querySelector('pre');
 if(newBar) (row ?? tab).scrollIntoView({block:'center',inline:'nearest',behavior:'smooth'});
 const marker=tab.querySelector('pre .is-playing');
 if(!marker || viewport.scrollWidth<=viewport.clientWidth) return;
 const box=viewport.getBoundingClientRect(), spot=marker.getBoundingClientRect();
 if(row) viewport.scrollTo({left:viewport.scrollLeft+spot.left-box.left-box.width/3,behavior:'smooth'});
 else if(spot.left<box.left || spot.right>box.right) viewport.scrollLeft+=spot.left-box.left-box.width/2;
}

function startPracticeVisualization(lesson, context, start, duration){
 const bars=[...app.querySelectorAll('[data-tab-bar]')];
 const fretboard=app.querySelector('#practice-fretboard');
 const readout=app.querySelector('#practice-fretboard-note');
 const frets=new Map([...app.querySelectorAll('[data-practice-fret]')].map(cell=>[cell.dataset.practiceFret,cell]));
 const spb=lesson.stepsPerBeat;
 let active=[];
 let lastPosition='';
 let lastBar=-1;

 function frame(){
  if(!bars[0]?.isConnected) return;
  if(context.currentTime<start){
   readout.textContent='Відлік · 4 удари';
   practiceFrame=requestAnimationFrame(frame);
   return;
  }
  const {bar,step,notes,bent}=phrasePosition(lesson,context.currentTime-start,duration);
  const position=`${bar}:${step}:${notes.map(n=>n.step).join()}:${bent}`;
  if(position!==lastPosition){
   active.forEach(element=>element.classList.remove('is-playing'));
   const tab=bars[bar];
   const countStep=lesson.counts.map(([at])=>at).filter(at=>at<=step).pop();
   const count=tab.querySelector(`[data-tab-count="${countStep}"]`);
   active=[tab,count].filter(Boolean);
   const offbeat=step%spb ? lesson.counts.find(([at])=>at===step)?.[1] ?? '' : '';
   const location=`Такт ${bar+1} · доля ${Math.floor(step/spb)+1}${offbeat}`;
   if(notes.length){
    const sounding=notes.filter(n=>!n.dead);
    active.push(...new Set(notes.flatMap(n=>[...tab.querySelectorAll(`[data-tab-note="${n.step}"]`)])));
    sounding.forEach(n=>{
     const cell=frets.get(`${lesson.strings[n.string]}:${n.fret+(bent&&n.bend?n.bend:0)}`);
     if(cell) active.push(cell);
    });
    revealPracticeFret(active.find(element=>element.dataset.practiceFret));
    const bend=sounding.find(n=>n.bend);
    if(bend){
     const fret=bend.fret+(bent?bend.bend:0);
     const pitch=phraseNoteName(lesson,noteMidi(lesson,bend)+(bent?bend.bend:0));
     const fingering=`струна ${bend.string}, лад ${bend.fret}`;
     readout.textContent=bent
      ? `${location} · ${pitch} · ${fingering} підтягнуто до висоти ладу ${fret}`
      : `${location} · ${pitch} · ${fingering} · початок whole-step band`;
    }else{
     const pitch=stepNoteNames(lesson,notes);
     const fingering=notes.map(n=>`струна ${n.string}, ${n.dead?'dead note':`лад ${n.fret}`}`).join(' + ');
     readout.textContent=`${location} · ${pitch} · ${fingering}`;
    }
   }else{
    readout.textContent=`${location} · пауза`;
   }
   active.forEach(element=>element.classList.add('is-playing'));
   if(progress.playback.autoScroll && fretboard.hidden) revealTabPosition(tab,bar!==lastBar);
   lastBar=bar;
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
 if(readout) readout.textContent=currentLesson()?.kind==='gp'?'Ноти з Guitar Pro':'Standard tuning · приклад з уроку';
}

function showGpBeats(beats,trackName){
 const readout=app.querySelector('#practice-fretboard-note');
 app.querySelectorAll('[data-practice-fret].is-playing').forEach(cell=>cell.classList.remove('is-playing'));
 const selected=beats.filter(beat=>beat.voice.bar.staff.track.name.trim()===trackName);
 const notes=selected.flatMap(beat=>beat.notes);
 for(const n of notes){
  const midi=n.stringTuning;
  if(!n.isDead) app.querySelector(`[data-practice-fret="${midi}:${n.fret}"]`)?.classList.add('is-playing');
 }
 if(selected.length){
  const bar=selected[0].voice.bar.index+1;
  readout.textContent=`Такт ${bar} · ${notes.length?notes.map(n=>`струна ${n.beat.voice.bar.staff.stringTuning.tunings.length-n.string+1}, ${n.isDead?'dead note':`лад ${n.fret}`}`).join(' + '):'пауза'}`;
 }
 revealPracticeFret(app.querySelector('[data-practice-fret].is-playing'));
}

function togglePracticeFretboard(button){
 const fretboard=document.getElementById('practice-fretboard');
 const opening=fretboard.hidden;
 fretboard.hidden=!opening;
 button.setAttribute('aria-expanded',String(opening));
 button.textContent=opening?'Сховати гриф':'Показати на грифі';
 if(opening) revealPracticeFret(fretboard.querySelector('.is-playing'));
}

function setPracticeAudioUI(mode,message=''){
 const status=document.querySelector('#practice-audio-status');
 if(!status) return;
 status.textContent=message;
 app.querySelectorAll('[data-practice-audio]').forEach(button=>{
  const selected=button.dataset.practiceAudio===mode;
  button.setAttribute('aria-pressed',String(selected));
  button.textContent=selected?'Зупинити':button.dataset.practiceAudio==='backing'?currentLesson().backing.label:'Послухати приклад';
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
  const lesson=currentLesson();
  const bufferKey=`${lesson.id}:${mode}`;
  practiceBuffers[bufferKey]??=makePracticeBuffer(lesson,mode,context);
  const countIn=progress.playback.countIn ? practiceCountIns[lesson.tempo]??=makePracticeCountIn(context.sampleRate,lesson.tempo).catch(error=>{
   delete practiceCountIns[lesson.tempo];
   throw error;
  }) : null;
  const [{buffer,sampled},countInBuffer]=await Promise.all([practiceBuffers[bufferKey],countIn]);
  if(!sampled) delete practiceBuffers[bufferKey];
  if(practiceAudio.mode!==mode || practiceAudio.request!==request) return;
  const source=context.createBufferSource();
  source.buffer=buffer;
  source.loop=true;
  source.connect(context.destination);
  const start=context.currentTime;
  source.start(start+(countInBuffer?.duration??0));
  practiceAudio.source=source;
  const message=mode==='example'?'Грає гітарний приклад.':lesson.backing.playing;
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
  }
  if(mode==='example') startPracticeVisualization(lesson,context,start+(countInBuffer?.duration??0),loopDuration(lesson));
 }catch{
  const lesson=currentLesson();
  delete practiceBuffers[`${lesson.id}:${mode}`];
  if(practiceAudio.mode!==mode || practiceAudio.request!==request) return;
  stopPracticeAudio();
  setPracticeAudioUI(null,`Аудіо не запустилося. Спробуй ще раз або встанови метроном на ${lesson.tempo} BPM.`);
 }
}
app.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.practiceAudio) togglePracticeAudio(d.practiceAudio);
 else if(d.gpPlay!==undefined) playPause();
 else if(d.gpRange!==undefined) openRangeEditor(e.target.closest('[data-gp-range]'));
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
 else if(el.id==='gp-track') selectGuitarTrack(el.value);
 else if(el.id==='gp-mix') setMix(el.value);
 else if(el.id==='gp-speed') setSpeed(Number(el.value));
 else if(el.id==='autoscroll-option'){progress.playback.autoScroll=el.checked;save();setAutoScroll(el.checked);}
 else if(el.id==='singlerow-option'){progress.playback.singleRow=el.checked;save();app.querySelector('.practice-tabs')?.classList.toggle('is-single-row',el.checked);}
 else if(el.id==='countin-option'){progress.playback.countIn=el.checked;save();setCountIn(el.checked);}
 else if(state.route==='learning' && Object.hasOwn(currentLesson()?.checks ?? {},el.dataset.task)){progress.tasks[el.dataset.task]=el.checked;save();}
});
const learningMenu=document.querySelector('[data-learning-menu]');
const learningToggle=learningMenu.querySelector('[data-route="learning"]');
learningMenu.querySelector('.nav-dropdown').innerHTML=lessonGroups.map(group=>`<a href="#learning/${group.id}" data-group-link="${group.id}">${esc(group.title)}</a>`).join('');
function setLearningMenu(open){
 learningMenu.classList.toggle('open',open);
 learningMenu.classList.toggle('dismissed',!open);
 learningToggle.setAttribute('aria-expanded',String(open));
}
learningToggle.addEventListener('click',e=>{
 if(!matchMedia('(hover: none)').matches || learningMenu.classList.contains('open')) return;
 e.preventDefault();
 setLearningMenu(true);
});
learningMenu.addEventListener('click',e=>{if(e.target.closest('[data-group-link]')) setLearningMenu(false);});
learningMenu.addEventListener('focusin',()=>learningMenu.classList.remove('dismissed'));
learningMenu.addEventListener('focusout',e=>{if(!learningMenu.contains(e.relatedTarget)) setLearningMenu(false);});
document.addEventListener('click',e=>{if(!learningMenu.contains(e.target)) setLearningMenu(false);});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape' || !learningMenu.contains(document.activeElement)) return;
 learningToggle.focus();
 setLearningMenu(false);
});
document.addEventListener('keydown',e=>{
 if(document.querySelector('.gp-range-dialog[open]')) return;
 const restart=e.code==='KeyR';
 if((e.code!=='Space' && !restart) || state.route!=='learning' || !currentLesson()) return;
 if(e.isComposing || (restart && (e.altKey || e.ctrlKey || e.metaKey))) return;
 if(e.target.closest?.('textarea,[contenteditable],input:not([type="checkbox"])')) return;
 e.preventDefault();
 if(e.repeat) return;
 if(currentLesson().kind==='gp') restart ? restartScore() : playPause();
 else if(restart){
  const mode=practiceAudio.mode ?? 'example';
  stopPracticeAudio();
  togglePracticeAudio(mode);
 }else togglePracticeAudio(practiceAudio.mode ?? 'example');
});
preloadGuitar();
window.addEventListener('hashchange',route);
route();
