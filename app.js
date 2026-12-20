const names = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const scales = {
  major:{name:'Major (Ionian)', steps:[0,2,4,5,7,9,11], chords:['','m','m','','','m','dim'], degrees:['I','ii','iii','IV','V','vi','vii°']},
  minor:{name:'Natural minor', steps:[0,2,3,5,7,8,10], chords:['m','dim','','m','m','',''], degrees:['i','ii°','III','iv','v','VI','VII']},
  minorP:{name:'Minor pentatonic', steps:[0,3,5,7,10]},
  majorP:{name:'Major pentatonic', steps:[0,2,4,7,9]},
  blues:{name:'Blues', steps:[0,3,5,6,7,10]}
};
const tunings = {standard:[4,11,7,2,9,4],dropD:[4,11,7,2,9,2]};
const lessons = [
  {title:'Blues phrasing',type:'Lead · 20 min',desc:'Build expressive phrases in A minor pentatonic. Leave space between ideas.',tasks:['Play the A minor pentatonic box slowly','Match five whole-step bends to the target pitch','Record four bars using bends, vibrato and rests']},
  {title:'Rhythm and dynamics',type:'Rhythm · 20 min',desc:'Explore the punch and contrast of roots-rock rhythm.',tasks:['Play eighth notes at a comfortable metronome tempo','Alternate muted and open strokes for four bars','Play one riff quietly, then with strong accents']},
  {title:'Connecting positions',type:'Fretboard · 25 min',desc:'Move between pentatonic positions along the neck.',tasks:['Locate A roots on every string','Connect two adjacent pentatonic positions','Improvise across both positions for eight bars']},
  {title:'Riff writing',type:'Songwriting · 25 min',desc:'Create a memorable riff with a short rhythmic idea.',tasks:['Choose three to five notes in A minor','Write a two-bar riff with a deliberate pause','Record the riff and develop a variation']},
  {title:'Chord tones',type:'Harmony · 20 min',desc:'Follow a major-key progression by targeting chord tones.',tasks:['Find the triads of C major','Play C–F–G with a steady pulse','Improvise while landing on a chord tone each change']},
  {title:'Fretboard recall',type:'Notes · 15 min',desc:'Build quick recall across the first twelve frets.',tasks:['Name notes on the low E string','Name notes on the A string','Complete 20 note trainer questions'] }
];
const key = 'fretroom-progress-v1';
const initial = () => ({tasks:{}, attempts:0,correct:0,best:0});
let progress = initial();
try { const saved=JSON.parse(localStorage.getItem(key)); if(saved && typeof saved==='object') progress={...initial(),...saved,tasks:saved.tasks && typeof saved.tasks==='object'?saved.tasks:{}}; } catch {}
let storageAvailable=true;
function save(){try{localStorage.setItem(key,JSON.stringify(progress));}catch{storageAvailable=false;}}
const state={route:'scales',root:9,scale:'minorP',tuning:'standard',labels:'notes',chord:-1,question:null,feedback:'',result:'',streak:0,answered:false};
const app=document.querySelector('#app');
const mod=n=>((n%12)+12)%12;
const note=n=>names[mod(n)];
const toneAt=(s,f)=>mod(tunings[state.tuning][s]+f);
const scaleNotes=()=>scales[state.scale].steps.map(x=>note(state.root+x));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function options(obj,selected){return Object.entries(obj).map(([v,label])=>`<option value="${v}" ${v===selected?'selected':''}>${label}</option>`).join('');}
function hero(k,title,desc){return `<section class="hero"><p class="eyebrow">${k}</p><h1>${title}</h1><p class="intro">${desc}</p></section>`;}
function tuningField(){return `<label class="field"><span>Tuning</span><select id="tuning">${options({standard:'Standard · E A D G B E',dropD:'Drop D · D A D G B E'},state.tuning)}</select></label>`;}
function board(mode){
 const scale=scales[state.scale].steps.map(x=>mod(state.root+x));
 const chordSteps=state.chord>=0 && scales[state.scale].chords ? [0,2,4].map(i=>scale[(state.chord+i)%7]) : null;
 let rows='';
 for(let s=0;s<6;s++){
  rows+=`<div class="fret-row"><span class="string-label">${note(tunings[state.tuning][s])}</span>`;
  for(let f=0;f<=12;f++){
   const n=toneAt(s,f), root=n===state.root, active=scale.includes(n)&&(!chordSteps||chordSteps.includes(n));
   const target=mode==='notes' && state.question?.s===s && state.question?.f===f;
   const show=mode==='scales'?active:target;
   const label=mode==='notes'?(state.answered&&target?note(n):'?'):(state.labels==='interval'?intervalName(mod(n-state.root)):note(n));
   const cls=['fret-cell',f===0?'open':'',target?'target':'',target&&state.answered?'correct':''].join(' ');
   rows+=`<button class="${cls}" data-fret="${f}" data-string="${s}" style="--wire:${(1+s*.45).toFixed(1)}px" aria-label="String ${6-s}, fret ${f}${mode==='scales'?', '+note(n):''}"><span class="tone ${root&&mode==='scales'?'root':''} ${show?'':'hidden'}">${show?label:''}</span></button>`;
  }
  rows+='</div>';
 }
 const markers=Array.from({length:13},(_,f)=>`<span class="fret-marker ${f===12?'double':''}">${[3,5,7,9,12].includes(f)?'<i></i>':''}</span>`).join('');
 const columns='30px 0.65fr '+Array.from({length:12},(_,i)=>(2**(-i/12)).toFixed(4)+'fr').join(' ');
 return `<div class="board-scroll"><div class="board" style="--frets:${columns}"><div class="board-grid"><div class="fret-markers" aria-hidden="true"><span></span>${markers}</div>${rows}</div><div class="fret-nums"><span></span>${Array.from({length:13},(_,f)=>`<span>${f===0?'Open':f}</span>`).join('')}</div></div></div>`;
}
function intervalName(n){return ['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'][n];}
function renderScales(){
 const sc=scales[state.scale], notes=scaleNotes();
 const chords=sc.chords?sc.chords.map((suffix,i)=>`<button class="chip chord ${state.chord===i?'active':''}" data-chord="${i}">${notes[i]}${suffix}<small>${sc.degrees[i]}</small></button>`).join(''):'';
 app.innerHTML=hero('Fretboard explorer','Scales & chords','Explore scale shapes across the neck and see how chords fit into the key.')+
 `<section class="panel"><div class="controls">
 <div class="field"><span>Root note</span><div class="chips">${names.map((n,i)=>`<button class="chip ${i===state.root?'active':''}" data-root="${i}">${n}</button>`).join('')}</div></div>
 <label class="field"><span>Scale</span><select id="scale">${options(Object.fromEntries(Object.entries(scales).map(([k,v])=>[k,v.name])),state.scale)}</select></label>
 ${tuningField()}</div></section>
 <section class="panel"><div class="panel-head"><div><h2>${note(state.root)} · ${sc.name}</h2><p class="sub">Standard fret layout · 0–12 frets</p></div>
 <div class="chips"><button class="chip ${state.labels==='notes'?'active':''}" data-label="notes">Notes</button><button class="chip ${state.labels==='interval'?'active':''}" data-label="interval">Intervals</button></div></div>
 ${board('scales')}<div class="legend"><span><i class="swatch root"></i>Root</span><span><i class="swatch"></i>Scale tone</span><span>Click a fret to hear it</span></div></section>
 <div class="info-grid"><section class="panel"><h2>Scale notes</h2><p class="sub">Notes in ascending order</p><div class="note-list">${notes.map(n=>`<span class="note-pill">${n}</span>`).join('')}</div></section>
 <section class="panel"><h2>Key chords</h2><p class="sub">${chords?'Select a chord to highlight its triad on the neck.':'Choose major or natural minor to explore diatonic triads.'}</p>
 ${chords?`<div class="chord-list">${chords}</div><button class="btn section-gap" data-all>Show full scale</button>`:''}</section></div>`;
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
function renderNotes(){
 if(!state.question) nextQuestion();
 app.innerHTML=hero('Fretboard practice','Note trainer','Name the highlighted note. Build accuracy and speed across the first twelve frets.')+
 `<div class="stats"><div class="stat"><strong>${progress.correct}</strong><span>Correct answers</span></div><div class="stat"><strong>${progress.attempts-progress.correct}</strong><span>Incorrect answers</span></div><div class="stat"><strong>${progress.attempts?Math.round(progress.correct/progress.attempts*100):0}%</strong><span>Accuracy</span></div><div class="stat"><strong>${state.streak}</strong><span>Current streak</span></div><div class="stat"><strong>${progress.best}</strong><span>Best streak</span></div></div>
 <section class="panel"><div class="panel-head"><div><h2>Find the note</h2><p class="sub">String ${6-state.question.s}, fret ${state.question.f}</p></div>${tuningField()}</div>
 ${board('notes')}<div class="field section-gap"><span>Choose your answer</span><div class="chips">${names.map((n,i)=>`<button class="chip" data-answer="${i}" ${state.answered?'disabled':''}>${n}</button>`).join('')}</div></div>
 <p class="feedback ${state.result}" role="status">${esc(state.feedback||'Choose a note to answer.')}</p>
 </section>`;
}
function renderLearning(){
 const total=lessons.reduce((a,l)=>a+l.tasks.length,0);
 const done=lessons.reduce((a,l,i)=>a+l.tasks.filter((_,j)=>progress.tasks[i+'-'+j]).length,0);
 const pct=Math.round(done/total*100);
 app.innerHTML=hero('Practice curriculum','Learning plan','A practical route toward expressive blues, classic rock riffs and confident rhythm playing.')+
 `<section class="panel"><div class="panel-head"><div><h2>Overall progress</h2><p class="sub">${done} of ${total} practice tasks completed</p></div><h2>${pct}%</h2></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></section>
 <div class="lesson-grid">${lessons.map((l,i)=>{
 const count=l.tasks.filter((_,j)=>progress.tasks[i+'-'+j]).length;
 return `<section class="panel lesson"><div class="tag">Lesson ${String(i+1).padStart(2,'0')} · ${l.type}</div><h3>${l.title}</h3><p class="sub">${l.desc}</p><div class="progress-track"><div class="progress-fill" style="width:${count/l.tasks.length*100}%"></div></div><div class="tasks">${l.tasks.map((t,j)=>`<label class="task ${progress.tasks[i+'-'+j]?'done':''}"><input type="checkbox" data-task="${i}-${j}" ${progress.tasks[i+'-'+j]?'checked':''}><span>${t}</span></label>`).join('')}</div></section>`;
 }).join('')}</div><p class="sub section-gap">Progress is stored in this browser on this device.</p>`;
}
function render(){
 document.querySelectorAll('[data-route]').forEach(a=>{a.classList.toggle('active',a.dataset.route===state.route);if(a.dataset.route===state.route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 if(state.route==='scales')renderScales();else if(state.route==='notes')renderNotes();else renderLearning();
 if(!storageAvailable)document.querySelector('.local-status').textContent='Storage unavailable';
}
function playQuestion(){
 if(state.route==='notes' && state.question) play(state.question.s,state.question.f);
}
function route(){
 clearTimeout(questionTimer);
 const r=location.hash.slice(1), previous=state.route;
 state.route=['scales','notes','learning'].includes(r)?r:'scales';
 if(state.route==='notes' && state.answered) nextQuestion();
 render();
 if(state.route==='notes' && previous!=='notes') playQuestion();
}
let audioContext;
function play(s,f){
 const midi=[64,59,55,50,45,state.tuning==='dropD'?38:40][s]+f;
 playMidi(midi);
}
function playMidi(midi){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  audioContext??=new Audio();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
  const t=audioContext.currentTime,osc=audioContext.createOscillator(),gain=audioContext.createGain();
  osc.type='triangle';osc.frequency.value=440*2**((midi-69)/12);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.14,t+.012);gain.gain.exponentialRampToValueAtTime(.001,t+.7);
  osc.connect(gain);gain.connect(audioContext.destination);osc.start(t);osc.stop(t+.72);
 }catch{}
}
app.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.root!==undefined){state.root=+d.root;state.chord=-1;render();}
 else if(d.label){state.labels=d.label;render();}
 else if(d.chord!==undefined){state.chord=+d.chord;render();}
 else if(d.all!==undefined){state.chord=-1;render();}
 else if(d.fret!==undefined && (state.route==='scales' || state.route==='notes')){play(+d.string,+d.fret);}
 else if(d.answer!==undefined&&!state.answered){
  playMidi(60 + Number(d.answer));
  const n=toneAt(state.question.s,state.question.f),ok=+d.answer===n;
  progress.attempts++;if(ok){progress.correct++;state.streak++;progress.best=Math.max(progress.best,state.streak);}else state.streak=0;
  state.result=ok?'good':'bad';
  state.feedback=ok?'Correct! '+note(n)+'.':'Try again.';
  state.answered=ok;
  save();render();
  if(!ok)return;
  questionTimer=setTimeout(()=>{
   if(state.route!=='notes')return;
   nextQuestion();render();playQuestion();
  },1100);
 }
});
app.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='scale'){state.scale=el.value;state.chord=-1;render();}
 else if(el.id==='tuning'){clearTimeout(questionTimer);state.tuning=el.value;if(state.route==='notes')nextQuestion();render();if(state.route==='notes')playQuestion();}
 else if(el.dataset.task!==undefined){progress.tasks[el.dataset.task]=el.checked;save();renderLearning();}
});
window.addEventListener('hashchange',route);
route();
