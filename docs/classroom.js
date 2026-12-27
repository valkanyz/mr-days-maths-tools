/* Shared classroom interface. Preferences and activity data stay on this device. */
(function(){'use strict';
const by=id=>document.getElementById(id),q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],make=(tag,html='',cls='')=>{const el=document.createElement(tag);el.innerHTML=html;el.className=cls;return el},safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('mdmt:'+key))??fallback}catch{return fallback}},save=(key,data)=>{try{localStorage.setItem('mdmt:'+key,JSON.stringify(data))}catch{}};
const style=make('style',`
:root{--ux-purple:#7543a3;--ux-teal:#087c70;--ux-gold:#9b6510;--ux-ink:#352342}button,input,select,summary,a{touch-action:manipulation}button{min-height:40px}button:active:not(:disabled){transform:translateY(2px);filter:brightness(.97)}button,input,select{transition:box-shadow .15s,background .15s}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #d89b29;outline-offset:3px}.ux-toolbar{position:sticky;top:0;z-index:50;background:#28153e;color:white;border-bottom:1px solid #ffffff30;padding:10px 20px;display:flex;flex-wrap:wrap;align-items:center;gap:8px}.ux-toolbar a{color:#f3eafa;text-decoration:none;font-weight:750}.ux-toolbar button,.ux-toolbar select,.ux-toolbar summary{background:#fcf8ff;color:#352342;border:1px solid #d5c4e2;border-radius:8px;padding:8px 12px;font:600 13px system-ui;min-height:40px;cursor:pointer}.ux-toolbar select{max-width:260px}#uxMode{width:175px;max-width:175px}.ux-toolbar button[aria-pressed=true]{background:#d9eee8;border-color:#37a28f}.ux-toolbar button:disabled{opacity:.45;cursor:default}.ux-spacer{flex:1}.ux-toolbar details{position:relative}.ux-menu{position:absolute;right:0;top:46px;background:#fff;color:#352342;border:1px solid #d5c4e2;border-radius:12px;padding:12px;box-shadow:0 8px 30px #16052240;min-width:230px;display:grid;gap:8px}.ux-menu label{font-size:13px;display:flex;gap:9px;align-items:center}.ux-toast{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:100;background:#352342;color:white;padding:13px 22px;border-radius:12px;box-shadow:0 5px 20px #0003;font:600 15px system-ui;max-width:90vw;text-align:center}.ux-shared main{max-width:1700px;margin:auto;padding:18px 22px}.ux-shared main>#tag,.ux-shared #subtitle,.ux-shared .stage>.bar,.ux-shared .footer{display:none}.ux-shared .layout{grid-template-columns:280px minmax(0,1fr);align-items:start;gap:18px}.ux-shared aside>.panel:not(.controls){display:none}.ux-shared .controls{max-height:none;overflow:visible;padding:16px}.ux-shared .stage{position:sticky;top:82px;padding:18px;min-width:0}.ux-shared .viz{height:clamp(360px,57dvh,720px);overflow:hidden}.ux-shared .formula{font-size:clamp(19px,1.8vw,27px);line-height:1.5;color:#432354;margin:0 0 10px}.ux-shared .legend{font-size:14px}.ux-shared .note{font-size:14px;color:#594365}.ux-shared .stat small{font-size:13px;color:#634b73}.ux-shared .stat strong{font-size:23px}.ux-shared #controls label{font-size:14px;color:#4d355e}.ux-shared #controls input:not([type=checkbox]):not([type=range]),.ux-shared #controls select{font-size:16px;min-height:42px}.ux-shared .pair:has(input[type=range]){grid-template-columns:1fr}.ux-shared input[type=range]{height:32px;accent-color:#7543a3}.ux-shared input[type=range]::-webkit-slider-thumb{min-width:22px;min-height:22px}.ux-shared .tablewrap{max-height:none!important}.ux-shared .stage>details{margin-top:16px}.ux-shared summary{font-size:14px!important;cursor:pointer;padding:10px 0;font-weight:650}.ux-group{border-top:1px solid #dfd3e8;padding:5px 0 10px;margin-top:12px}.ux-group>div{display:grid;gap:7px}.ux-range-wrap{display:grid!important;grid-template-columns:minmax(0,1fr) 76px;gap:5px 10px;align-items:center}.ux-range-wrap[hidden]{display:none!important}.ux-range-wrap>label{grid-column:1/-1}.ux-range-wrap>input[type=range]{grid-column:1/-1}.ux-range-value{justify-self:end}.ux-range-value{width:76px!important;min-height:36px!important;padding:4px 8px!important;font-size:14px!important;margin:0!important}.ux-shared .controls>.section:has(#reset){display:none}.ux-shared .controls .actions:has(#fNext),.ux-shared .controls .actions:has(#proofNext){display:none}.ux-no-settings .layout,.ux-present .layout{grid-template-columns:1fr!important}.ux-no-settings aside,.ux-present aside{display:none!important}.ux-present main{max-width:none!important;padding:12px!important}.ux-present .stage{position:static}.ux-present .viz{height:calc(100dvh - 245px);min-height:330px}.ux-present .formula{font-size:30px}.ux-present .note,.ux-present .stage>details{display:none}.ux-present .results{grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}.ux-check{padding:14px;border:2px solid #d7c3e9;border-radius:12px;background:#f7f1fc;margin:12px 0;display:flex;flex-wrap:wrap;gap:10px;align-items:center}.ux-check label{font-size:16px;font-weight:650}.ux-check input{max-width:150px;font-size:18px;padding:8px}.ux-check button{background:#087c70;color:white;border:0;border-radius:8px;padding:10px 18px;font-weight:700}.ux-check [role=status]{flex-basis:100%;font-size:15px}.ux-confetti{position:fixed;pointer-events:none;z-index:200;inset:0;overflow:hidden}.ux-confetti i{position:absolute;left:50%;top:35%;width:9px;height:14px;border-radius:2px}.ux-standalone header:not(.ux-toolbar){display:none}.ux-standalone .intro h1,.ux-standalone .intro .eyebrow,.ux-standalone main>.top h1,.ux-standalone main>.top .eyebrow,.ux-standalone main>h1,.ux-standalone main>.eyebrow,.ux-standalone .footer{display:none}.ux-standalone.ux-no-settings .config,.ux-standalone.ux-present .config{display:none}.ux-standalone .controls{max-height:none;overflow:visible}.ux-standalone.ux-no-settings .lab,.ux-standalone.ux-present .lab{grid-template-columns:1fr}.ux-standalone #undo,.ux-standalone #reset,.ux-standalone #restart,.ux-standalone #export{display:none}.ux-standalone.ux-present .tools{display:block!important}.ux-standalone.ux-present .layout:has(.tools){grid-template-columns:minmax(0,1fr) 300px!important}.ux-standalone.ux-present main{max-width:none}.ux-standalone .ux-toolbar{margin-bottom:16px}.ux-standalone.ux-present .sidebar{display:none}.ux-standalone.ux-present .layout{grid-template-columns:1fr}.ux-help{font:13px/1.5 system-ui;color:#695477;margin:12px 0}.ux-topic-filters{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}.ux-topic-filters button{border:1px solid #ffffff40;border-radius:25px;background:#38204f;color:white;padding:9px 15px;cursor:pointer}.ux-topic-filters button[aria-pressed=true]{background:#f2e7fc;color:#352342}.ux-home .filters{position:sticky;top:0;z-index:5;background:#28153ef5;padding:12px 0;gap:8px;margin:16px 0}.ux-home .filters button{padding:8px 12px;border-radius:9px;border:1px solid #ffffff40;background:#38204f;color:white;cursor:pointer}.ux-card-wrap{position:relative;min-width:0}.ux-card-wrap>.card{height:100%;padding-right:45px}.ux-favourite{position:absolute;right:12px;top:12px;border:0;background:transparent;color:#7953a0;font-size:24px;cursor:pointer;min-width:40px}.ux-compact .card{padding:18px 45px 18px 18px;display:block}.ux-compact .card .icon,.ux-compact .card .open{display:none}.ux-compact .card h3{font-size:18px;margin:0 0 7px}.ux-compact .card p{font-size:13px;margin:0 0 9px}.ux-recent{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:15px 0}.ux-recent a{color:#f8efff;border:1px solid #ffffff30;border-radius:8px;padding:7px 11px;text-decoration:none;font-size:13px}.ux-home h1{font-size:32px}.ux-motion-off *{animation:none!important;transition:none!important}@media(max-width:800px){.ux-toolbar{position:static;padding:9px 12px;gap:6px}.ux-toolbar select{flex:1;min-width:160px;max-width:none}.ux-spacer{display:none}.ux-shared main{padding:12px}.ux-shared .layout{display:flex;flex-direction:column}.ux-shared .stage{order:0;position:static;width:100%;padding:12px}.ux-shared aside{order:1;width:100%}.ux-shared .controls{display:block}.ux-shared .viz{height:350px}.ux-toolbar button,.ux-toolbar summary{font-size:12px;padding:8px}.ux-shared .formula{font-size:20px}.ux-present .viz{height:55dvh}.ux-menu{right:0}.ux-home .filters{position:static}.ux-home .filters select{width:auto;flex:1}.ux-present .formula{font-size:24px}}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`);document.head.append(style);
const keyFor=()=>location.pathname+(location.hash||''),home=/\/mr-days-maths-tools\/?$/.test(location.pathname)||location.pathname==='/'||(/\/index.html$/.test(location.pathname)&&!/(labs|lab)\//.test(location.pathname));
if(home&&q('.cards')){homeUI();return}
const shared=!!by('activity')&&!!by('controls')&&typeof labs!=='undefined';let restoring=false,teaching=false,challenge=false,forceReveal=false,frames=[],challengeKey='',solvedKeys=new Set,cache=new Map;
window.MathsUX={get teaching(){return teaching},celebrate};
const prefs=read('preferences',{motion:true,celebrate:true});const reduced=()=>!prefs.motion||matchMedia('(prefers-reduced-motion: reduce)').matches;
const nativeAnimate=Element.prototype.animate;Element.prototype.animate=function(keys,options){return nativeAnimate.call(this,keys,reduced()?{...(typeof options==='object'?options:{}),duration:0,delay:0}:options)};
const title=shared?labs[current].title:document.title.split('·')[0].trim();save('recent',[{key:keyFor(),title},...read('recent',[]).filter(r=>r.key!==keyFor())].slice(0,6));
const toolbar=make('nav',`<a href="../" aria-label="All maths tools">← Tools</a><span id="uxActivity"></span><span class="ux-spacer"></span><button id="uxSettings" aria-pressed="true">Settings</button><button id="uxPresent" aria-pressed="false">Present</button><button id="uxPrev" title="Previous working step">← Previous</button><button id="uxNext" title="Next working step">Next →</button><button id="uxReveal" aria-pressed="false">Reveal answers</button><button id="uxUndo">Undo</button><button id="uxReset">Reset</button><details><summary>More</summary><div class="ux-menu"><button id="uxShare">Copy activity link</button><button id="uxImage">Save diagram (SVG)</button><button id="uxCSV">Export table (CSV)</button><button id="uxStar">☆ Favourite</button><label><input type="checkbox" id="uxMotion"> Process animations</label><label><input type="checkbox" id="uxCelebrate"> Celebrations</label></div></details>`,'ux-toolbar');toolbar.setAttribute('aria-label','Classroom tools');document.body.prepend(toolbar);document.body.classList.add(shared?'ux-shared':'ux-standalone');
if(shared){by('uxActivity').append(by('activity'));by('activity').setAttribute('aria-label','Choose activity');if(q('body>header'))q('body>header').hidden=true;const mode=make('select','<option value="explore">Explore</option><option value="teach">Teach step by step</option><option value="challenge">Check understanding</option>');mode.id='uxMode';mode.setAttribute('aria-label','Classroom mode');toolbar.insertBefore(mode,by('uxSettings'));mode.onchange=()=>{teaching=mode.value==='teach';challenge=mode.value==='challenge';forceReveal=false;if(teaching){let guard=0;while(stepButton('prev')&&!stepButton('prev').disabled&&guard++<15)stepButton('prev').click()}if(mode.value==='explore')by('reveal').checked=true;run()};}
else by('uxActivity').textContent=title;
by('uxMotion').checked=prefs.motion;by('uxCelebrate').checked=prefs.celebrate;
function motionPrefs(){prefs.motion=by('uxMotion').checked;prefs.celebrate=by('uxCelebrate').checked;save('preferences',prefs);document.body.classList.toggle('ux-motion-off',!prefs.motion)}by('uxMotion').onchange=by('uxCelebrate').onchange=motionPrefs;motionPrefs();
function toast(message){by('uxToast')?.remove();const el=make('div',safe(message),'ux-toast');el.id='uxToast';el.setAttribute('role','status');document.body.append(el);setTimeout(()=>el.remove(),3500)}
function celebrate(message='Correct — well done!'){toast(message);if(!prefs.celebrate||reduced())return;const layer=make('div','','ux-confetti');layer.setAttribute('aria-hidden','true');document.body.append(layer);for(let i=0;i<42;i++){const bit=make('i');bit.style.background=['#8b59bc','#21a68d','#ecab37','#d94e69','#428ece'][i%5];layer.append(bit);const angle=(i/42)*Math.PI*2,dist=120+(i%7)*38;bit.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:`translate(${Math.cos(angle)*dist}px,${Math.sin(angle)*dist-100}px) rotate(${i*31}deg)`,opacity:1,offset:.55},{transform:`translate(${Math.cos(angle)*dist*1.2}px,${Math.sin(angle)*dist+330}px) rotate(${i*61}deg)`,opacity:0}],{duration:1400+(i%4)*90,easing:'cubic-bezier(.15,.6,.5,1)'});}setTimeout(()=>layer.remove(),1800)}
by('uxPresent').onclick=()=>{const on=document.body.classList.toggle('ux-present');by('uxPresent').setAttribute('aria-pressed',on);by('uxPresent').textContent=on?'Exit presentation':'Present';window.dispatchEvent(new Event('resize'))};
by('uxSettings').onclick=()=>{const hidden=document.body.classList.toggle('ux-no-settings');by('uxSettings').setAttribute('aria-pressed',!hidden)};if(matchMedia('(max-width:800px)').matches)by('uxSettings').click();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('ux-present'))by('uxPresent').click()});
const stepButton=dir=>shared?['nt','f','proof','sim','ratio','net'].map(prefix=>by(prefix+(dir==='next'?'Next':'Prev'))).find(el=>el&&!el.hidden&&!el.closest('[hidden]'))||null:null;
by('uxNext').onclick=()=>stepButton('next')?.click();by('uxPrev').onclick=()=>stepButton('prev')?.click();
by('uxReveal').onclick=()=>{if(shared){if(teaching||challenge)forceReveal=!forceReveal;else by('reveal').checked=!by('reveal').checked;run()}else{const el=by('reveal')||by('probabilities')||by('working');if(el){el.click();sync()}}};
by('uxUndo').onclick=()=>{if(shared&&frames.length){const prev=frames.pop();restoreInputs(prev);run();return}by('undo')?.click()};
by('uxReset').onclick=()=>{if(!shared&&typeof model!=='undefined'){by('reset')?.click();return}if(!confirm('Reset this activity? Your current work will be cleared.'))return;if(shared){cache.delete(current);delete sessions[current];save('shared',sessions);baseLaunch(current);forceReveal=false;frames=[];after();saveSession()}else{(by('reset')||by('restart'))?.click();}};
by('uxCSV').onclick=()=>{(by('csv')||by('export'))?.click();toolbar.querySelector('details').open=false};
by('uxImage').onclick=()=>{const source=q('#viz svg')||q('#diagram svg')||q('#matrixOrderResult:not([hidden]) svg')||q('#board svg')||q('#scale')||q('#canvas svg')||q('#chart svg');if(!source){toast('This view has no SVG diagram to export.');return}const clone=source.cloneNode(true);clone.setAttribute('xmlns','http://www.w3.org/2000/svg');clone.querySelectorAll('[data-vertex],[data-rotation-axis]').forEach(e=>e.remove());const blob=new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml;charset=utf-8'});downloadBlob(blob,`${shared?current:'maths'}-diagram.svg`)};
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=make('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function inputs(){return [...document.querySelectorAll(shared?'#controls input[id],#controls select[id],#controls textarea[id]':'body input[id],body select[id],body textarea[id]')].filter(el=>!el.id.startsWith('ux')).map(el=>[el.id,el.type==='checkbox'?el.checked:el.value])}
function restoreInputs(items,events=true){restoring=true;const restore=shared&&by('controls').restoreState;if(restore){restore(items);for(const [id,v]of items||[]){const el=by(id);if(el?.tagName==='SELECT')el.value=String(v)}restore()}for(const [id,v]of items||[]){const el=by(id);if(!el||id.startsWith('ux'))continue;if(el.type==='checkbox')el.checked=!!v;else el.value=String(v);if(el.type==='range'&&by(id+'val'))by(id+'val').textContent=el.value;if(events&&!restore){el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}}if(restore){restore();run()}restoring=false}
by('uxShare').onclick=async()=>{const data={inputs:inputs(),extra:shared?null:standaloneState(),mode:by('uxMode')?.value},url=new URL(location.href);url.search='';url.searchParams.set('example',btoa(unescape(encodeURIComponent(JSON.stringify(data)))));if(url.href.length>24000){toast('This experiment is too large for a link. Export its results instead.');return}try{await navigator.clipboard.writeText(url.href);toast('Activity link copied')}catch{const area=make('textarea');area.value=url.href;area.setAttribute('aria-label','Activity link');toolbar.append(area);area.select();toast('Copy the selected activity link')}};
function favourite(){const key=keyFor(),favs=read('favourites',[]),yes=favs.includes(key);by('uxStar').textContent=yes?'★ Favourited':'☆ Favourite';by('uxStar').setAttribute('aria-pressed',yes)}by('uxStar').onclick=()=>{const key=keyFor(),favs=read('favourites',[]);save('favourites',favs.includes(key)?favs.filter(v=>v!==key):[...favs,key]);favourite()};
let sessions=read('shared',{}),baseLaunch,baseRun;
// Retire incompatible controls once, retaining data in unaffected labs.
if(read('labRevision','')!=='20261030'){for(const id of ['functions','measurement','inequalities','timezones','area','patterns'])delete sessions[id];delete sessions.juniorstats;save('shared',sessions);save('labRevision','20261030')}

if(read('netViewRevision','')!=='showroom-isometric-v1'){if(sessions.nets)sessions.nets=sessions.nets.filter(([id])=>!['netTurnView','netTiltView','netYView','netRollView','netPositionView','netMirrorView'].includes(id));save('shared',sessions);save('netViewRevision','showroom-isometric-v1')}

function saveSession(){if(!shared||restoring)return;sessions[current]=inputs();save('shared',sessions)}
function svgBefore(){return [...(by('viz')?.querySelectorAll('svg rect,svg circle,svg polygon,svg path')||[])].slice(0,180).map(el=>({tag:el.tagName,box:el.getBoundingClientRect(),fill:el.getAttribute('fill'),shape:el.getAttribute('d')||el.getAttribute('points')}))}
// Geometry updates directly: generic per-shape transforms detach diagrams during dragging.
function animateProcess(old){}
// Keep exact decimal coefficients as strings so a saved challenge can be serialised.
function challengeTarget(){
 if(!shared||by('error').textContent)return null;
 const num=id=>Number(by(id).value);
 switch(current){
 case 'percentages':{
  const amount=answerRatio(by('fAmount').value);
  if(!amount)return null;
  const [n,d]=amount,p=num('fPercent'),mode=by('fMode').value;
  const factor=mode==='increase'?100+p:mode==='decrease'?100-p:p;
  return ['What is the resulting amount?',String(n*BigInt(factor))+'/'+String(d*100n),'decimal'];
 }
 case 'decimals':{
  const mode=by('fMode').value,a=DecimalModel.parse(by('fA').value);
  const b=['calculate','compare'].includes(mode)?DecimalModel.parse(by('fB').value):null;
  const plan=DecimalModel.build({mode,a,b,operation:by(mode==='powers'?'fPowerOp':'fOp').value,places:num('fPower'),dp:num('fRound')});
  const label=mode==='place'?'What is the rounded value?':mode==='compare'?'How much greater is the larger number?':plan.approximate?'Give the quotient to 12 decimal places or as an exact fraction.':'What is the answer?';
  return [label,DecimalModel.format(plan.result).replace('−','-'),'decimal',plan.approximate?[DecimalModel.format(a),DecimalModel.format(b)]:null];
 }
 case 'powers':return [by('fMode').value==='root'?'What is the square root? Give at least 3 decimal places if needed.':'What is the value?',Number(exportRows[1][1])];
 case 'patterns':{
  if(by('fMode').value!=='machine')return ['How many tiles are in the selected term?',num('fA')*num('fN')+num('fB')];
  if(by('machineContinuous').checked&&by('machineRandom').checked)return null;
  const ratio=by('machineInput').outputRatio;
  if(!ratio||ratio.length>256)return null;
  const [n,d]=ratio.split('/').map(Number),output=n/d;
  if(!Number.isFinite(output))return null;
  const approximate=/sin|cos|tan|sqrt|π|pi|√/i.test(by('machineFunction').value+' '+by('machineInput').value);
  return approximate?['What is the output? Give at least 4 significant figures if needed.',output,'approx']:
   ['What is the output? Use an exact fraction for recurring decimals.',ratio,'decimal'];
 }
 case 'area':{
  const perimeter=by('fShape').value==='builder'&&by('compositeTask').value==='perimeter';
  const row=exportRows[perimeter?2:1];
  if(!row||!Number.isFinite(row[1]))return null;
  const unit=by('fShape').value==='builder'?by('compositeUnit').value:'units';
  const label=perimeter?'What is the perimeter in '+unit+'?':'What is the area in '+(unit==='units'?'square units':unit+'²')+'?';
  return [label+(Number.isInteger(row[1])?'':' Give at least 3 decimal places.'),row[1]];
 }
 case 'transformations':return exportRows[1]?['What is the image x-coordinate of A?',Number(exportRows[1][3])]:null;
 default:return null;
 }
}
// Parse both sides of a fraction as exact base-ten numbers, including a typed exponent.
function answerRatio(raw){
 function part(s){
  const m=/^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(s.trim());
  if(!m||!(m[2]||m[3])||Math.abs(Number(m[4]||0))>100)return null;
  const scale=(m[3]||'').length-Number(m[4]||0);
  return [BigInt(m[1]+m[2]+(m[3]||''))*10n**BigInt(Math.max(0,-scale)),10n**BigInt(Math.max(0,scale))];
 }
 if(raw.length>256)return null;
 const parts=raw.split('/');
 if(parts.length>2)return null;
 const a=part(parts[0]),b=part(parts[1]??'1');
 return a&&b&&b[0]!==0n?[a[0]*b[1],a[1]*b[0]]:null;
}
function gradeAnswer(raw,target){
 const ratio=answerRatio(raw);
 if(!ratio)return null;
 const [n,d]=ratio;
 if(target[2]==='decimal'){
  const matches=ratio=>!!ratio&&n*ratio[1]===d*ratio[0];
  return matches(answerRatio(target[1]))||!!(target[3]&&matches(answerRatio(target[3].join('/'))));
 }
 const expected=target[1],actual=Number(n)/Number(d);
 if(!Number.isFinite(actual))return null;
 if(Number.isInteger(expected))return n===BigInt(expected)*d;
 if(current==='transformations')return actual===expected;
 if(target[2]==='approx')return Math.abs(expected-actual)<=.5*10**(Math.floor(Math.log10(Math.abs(expected)))-3)+Number.EPSILON;
 // Approximation only for non-integer measurements, roots and computed values.
 const tolerance=.0005;
 return Math.abs(expected-actual)<=tolerance+Number.EPSILON*Math.abs(expected)*4;
}
function retryHint(raw){
 const ratio=answerRatio(raw);
 const value=ratio?Number(ratio[0])/Number(ratio[1]):NaN;
 if(current==='percentages'){
  const a=Number(by('fAmount').value),p=Number(by('fPercent').value);
  const part=a*p/100;
  if(value===p)return 'That is the percentage. What quantity represents the whole, or 100%?';
  if(value===a*p)return 'Percent means per hundred. Divide the product by 100.';
  if(by('fMode').value==='part'&&value===a-part)return 'That is the amount remaining. Which part was removed?';
  if(value===part)return 'That is the size of the change. Apply it to the starting amount.';
  if(part&&Math.abs(value-part/100)<1e-9)return 'Check the decimal point. Estimate the size of the part before you divide again.';
 }
 if(current==='powers'&&value===Number(by('fBase').value)*2&&by('fMode').value==='square')return 'Doubling and squaring differ. Multiply the base by itself.';
 if(current==='patterns'&&by('fMode').value==='machine'&&value===Number(by('machineInput').value))return 'That is the input. Apply the operations to find the output.';
 switch(current){
 case 'patterns':return by('fMode').value==='machine'?'Substitute the input for x. Follow the brackets and powers before multiplying or adding.':'Multiply the term number by the number of new tiles, then add the fixed tiles.';
 case 'decimals':return by('fMode').value==='place'?'Check the digit just to the right of the rounding place. Round up for 5 or more.':'Check the operation and the place value of each digit.';
 case 'percentages':return by('fMode').value==='part'?'Find 1% by dividing by 100, then multiply by the percentage.':'Find the percentage amount first, then adjust the original amount.';
 case 'transformations':return 'Start with the coordinates of A and apply the rule. Use the first coordinate of the image.';
 case 'area':return by('compositeTask')?.value==='perimeter'&&by('fShape').value==='builder'?'Trace only the exposed boundary, including any cut-outs.':'Count square units. Count overlapping parts only once.';
 case 'powers':return by('fMode').value==='root'?'Square your answer to check the radicand.':'Check how many factors of the base are needed. A non-zero base to power zero is 1.';
 default:return 'Check the diagram and try again.';
 }
}
function checkUI(target){let box=by('uxCheck');if(!challenge||!target){box?.remove();return}const signature=JSON.stringify([current,inputs().filter(p=>p[0]!=='reveal'),target]);if(!box){box=make('form',`<label for="uxAnswer"></label><input id="uxAnswer" autocomplete="off"><button type="submit">Check answer</button><span role="status" id="uxFeedback"></span>`,'ux-check');box.id='uxCheck';q('.stage').insertBefore(box,by('results'));box.onsubmit=e=>{e.preventDefault();const t=challengeTarget();if(!t)return;const raw=by('uxAnswer').value.trim().replace('−','-'),ok=gradeAnswer(raw,t);
 if(ok===null){by('uxFeedback').textContent='Enter a number or a fraction with a non-zero denominator.';return}
 if(ok){by('uxFeedback').textContent='Correct! You can reveal the working to check your method.';if(!solvedKeys.has(challengeKey)){solvedKeys.add(challengeKey);celebrate()} }else{by('uxFeedback').textContent='Not quite. '+retryHint(raw);if(!reduced())box.animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:180})}}}
 if(challengeKey!==signature){challengeKey=signature;by('uxAnswer').value='';by('uxFeedback').textContent=''}box.querySelector('label').textContent=target[0];by('uxAnswer').placeholder=target[2]==='time'?'HH:MM':'Number or fraction';by('uxAnswer').setAttribute('aria-describedby','uxFeedback');}
function groupControls(){if(!shared)return;for(const range of qa('#controls input[type=range]')){if(range.dataset.uxReady)continue;range.dataset.uxReady='1';range.parentElement.classList.add('ux-range-wrap');const field=make('input','','ux-range-value');field.type='number';field.min=range.min;field.max=range.max;field.step=range.step;field.value=range.value;field.dataset.for=range.id;field.setAttribute('aria-label',(q(`label[for="${range.id}"]`)?.textContent||range.id)+' — exact value');range.parentElement.append(field);field.oninput=()=>{if(!field.value||!field.validity.valid)return;range.value=field.value;range.dispatchEvent(new Event('input',{bubbles:true}))}}
 if(current==='functions'&&!by('controls').dataset.familyControls&&!by('uxFunctionGroups')){by('controls').dataset.grouped='functions';const grouping=[['Transformations',['a','b','h','k'],true],['Graph view',['range','yrange'],false],['Calculus',['at','tangent','integral','lo','hi'],false]];for(const [name,ids,open]of grouping){const d=make('details',`<summary>${name}</summary><div></div>`,'ux-group');d.open=open;d.id=name==='Transformations'?'uxFunctionGroups':'uxGroup'+name.replace(' ','');for(const id of ids){const el=by(id);if(!el)continue;const wrap=el.closest('label.check')||el.parentElement;if(wrap.parentElement?.classList.contains('pair')){d.lastChild.append(wrap.parentElement)}else d.lastChild.append(wrap)}by('controls').append(d)}const label=make('label','<input type="checkbox" id="uxForm"> Show transformation form','check');by('uxFunctionGroups').lastChild.append(label);by('uxForm').onchange=()=>run()}
 for(const field of qa('.ux-range-value')){const r=by(field.dataset.for);if(r){field.value=r.value;field.min=r.min;field.max=r.max;field.step=r.step;field.setAttribute('aria-label',(q(`label[for="${r.id}"]`)?.textContent||r.id)+' — exact value')}}
}
function functionEquation(){if(current!=='functions'||by('controls').dataset.familyControls)return;const n=id=>Number(by(id).value),a=n('a'),b=n('b'),h=n('h'),k=n('k'),kind=by('type').value,number=v=>String(Number(v.toFixed(8))),plus=v=>v===0?'':` ${v<0?'−':'+'} ${number(Math.abs(v))}`,coef=v=>v===1?'':v===-1?'−':number(v),u=h===0?'x':`(x${plus(-h)})`;let rule;if(kind==='linear'){const m=a*b,c=k-m*h;rule=m===0?number(c):`${coef(m)}x${plus(c)}`}else {const inner=b===1?u:`${coef(b)}${u}`,powerInner=b===1?inner:`(${inner})`,f={quadratic:`${powerInner}²`,cubic:`${powerInner}³`,sine:`sin(${inner})`,cosine:`cos(${inner})`,tangentFn:`tan(${inner})`,exponential:`e<sup>${safe(inner)}</sup>`}[kind]||inner;rule=a===0?number(k):`${coef(a)}${f}${plus(k)}`}document.querySelectorAll('.equation-banner').forEach(el=>el.remove());by('formula').innerHTML=`f(x) = ${rule}${by('uxForm')?.checked?`<div style="font-size:15px;margin-top:8px">Transformation parameters: a = ${a}, b = ${b}, h = ${h}, k = ${k}</div>`:''}`;for(const id of ['lo','hi'])showControl(id,by('integral').checked);showControl('at',by('tangent').checked);}
function sync(){const next=stepButton('next'),prev=stepButton('prev');by('uxNext').hidden=by('uxPrev').hidden=!next;by('uxNext').disabled=!next||next.disabled;by('uxPrev').disabled=!prev||prev.disabled;const reveal=by('reveal')||by('probabilities')||by('working');by('uxReveal').hidden=!reveal||(!shared&&typeof Fractions!=='undefined'&&mode==='explore');const isShown=shared?(teaching||challenge?forceReveal:by('reveal').checked):reveal?.type==='checkbox'?reveal.checked:typeof shown!=='undefined'?shown:false;by('uxReveal').textContent=isShown?'Hide answers':'Reveal answers';by('uxReveal').setAttribute('aria-pressed',isShown);by('uxUndo').disabled=shared?!frames.length:!by('undo')||by('undo').disabled;by('uxUndo').hidden=!shared&&!by('undo');by('uxReset').hidden=!shared&&!by('reset')&&!by('restart');by('uxCSV').hidden=!shared&&!['dice-lab','coin-lab'].some(x=>location.pathname.includes(x));by('uxCSV').disabled=shared?!by('csv')||by('csv').disabled:false;if(!shared&&typeof busy!=='undefined'){for(const id of ['uxReset','uxUndo','uxSettings','uxShare'])by(id).disabled=busy||(id==='uxUndo'&&(!by('undo')||by('undo').disabled))}favourite()}
function after(){if(!shared)return;if(by('error')?.parentElement!==by('controls'))by('controls').append(by('error'));groupControls();functionEquation();by('viz').querySelectorAll('svg text[font-size="11"]').forEach(t=>t.setAttribute('font-size','14'));const plot=by('viz').querySelector('svg:has(.axis-tick)');
 if(plot&&matchMedia('(max-width:600px)').matches){
  plot.setAttribute('viewBox','-116 -12 1020 540');
  const lastTick={};
  for(const tick of plot.querySelectorAll('.axis-tick')){
   const vertical=tick.getAttribute('x')==='51';
   const pos=Number(tick.getAttribute(vertical?'y':'x'));
   if(Math.abs(pos-lastTick[vertical])<(vertical?48:140)){tick.style.display='none';continue}
   lastTick[vertical]=pos;
   tick.setAttribute('font-size','36');
   if(!vertical)tick.setAttribute('y','435');
   if(tick.getComputedTextLength()>125){
    tick.setAttribute('textLength','125');tick.setAttribute('lengthAdjust','spacingAndGlyphs');
   }
  }
  for(const label of plot.querySelectorAll('.axis-title')){
   label.setAttribute('font-size','34');
   if(label.hasAttribute('transform'))label.setAttribute('transform','translate(-85 205) rotate(-90)');
   else label.setAttribute('y','490');
  }
 }
 const target=challengeTarget();if((challenge&&!target)||(teaching&&!stepButton('next'))){challenge=false;teaching=false;by('uxMode').value='explore';by('reveal').checked=true;by('results').hidden=false;by('table').hidden=false;by('csv').disabled=false;baseRun()}by('uxMode').querySelector('[value=teach]').disabled=!stepButton('next');by('uxMode').querySelector('[value=challenge]').disabled=!target;const st=by('fStep')?.textContent.match(/Step (\d+) of (\d+)/);if((teaching||challenge)&&!forceReveal){const final=teaching&&(st?st[1]===st[2]:stepButton('next')?.disabled===true);by('results').hidden=!final;by('table').hidden=!final;by('csv').disabled=!final;by('controls').querySelector('#reveal').closest('label').hidden=true;}checkUI(target);sync();}
if(shared){
 const rawChart=chart;chart=function(a,b,c,d,x,y,e,t={}){const ticks=(lo,hi)=>{const raw=(hi-lo)/(matchMedia('(max-width:600px)').matches?4:8),mag=10**Math.floor(Math.log10(raw||1)),step=([1,2,2.5,5,10].find(v=>v*mag>=raw)||10)*mag,start=Math.ceil(lo/step)*step;return Array.from({length:Math.max(0,Math.floor((hi-start)/step)+1)},(_,i)=>Number((start+i*step).toPrecision(12)))};return rawChart(a,b,c,d,x,y,e,{...t,x:t.x||ticks(a,b),y:t.y||(y==='Frequency'?Array.from({length:Math.floor((d-Math.ceil(c))/Math.max(1,Math.ceil((d-c)/8)))+1},(_,i)=>Math.ceil(c)+i*Math.max(1,Math.ceil((d-c)/8))):ticks(c,d))})};
 baseLaunch=launch;baseRun=run;
 matchMedia('(max-width:600px)').addEventListener('change',()=>run());
 const nodeIDs=['controls','formula','legend','viz','results','note','table'];
 function remember(){if(!current)return;const state={update,rows:exportRows,changed:changedControl,nodes:{},handlers:{},styles:{}};for(const id of nodeIDs){const el=by(id);state.nodes[id]=[...el.childNodes];state.styles[id]=el.style.cssText;state.handlers[id]={};for(const name of ['onclick','oninput','onchange','onkeydown','onpointerdown','onpointermove','onpointerup','onpointercancel','ondblclick','restoreState'])state.handlers[id][name]=el[name]}state.frames=frames;cache.set(current,state);saveSession()}
 launch=function(id){if(!labs[id])id='functions';if(id!==current){
  // Finish any pending edit against the current model before replacing its controls.
  if(by('controls').contains(document.activeElement))document.activeElement.blur();
  remember();
 }forceReveal=false;by('uxCheck')?.remove();challengeKey='';frames=[];if(cache.has(id)){const saved=cache.get(id);current=id;update=saved.update;exportRows=saved.rows;changedControl='';for(const name of nodeIDs){by(name).replaceChildren(...saved.nodes[name]);by(name).style.cssText=saved.styles[name];Object.assign(by(name),saved.handlers[name])}frames=saved.frames;by('activity').value=id;document.title=labs[id].title+' · Mr Day’s maths tools';run()}else{
  // The first render saves defaults. Capture the previous settings before launching.
  const previous=sessions[id];
  baseLaunch(id);
  if(previous){restoreInputs(previous);run()}
 }save('recent',[{key:keyFor(),title:labs[id].title},...read('recent',[]).filter(r=>r.key!==keyFor())].slice(0,6));};
 run=function(){if((teaching||challenge)&&!restoring){by('reveal').checked=teaching||forceReveal}baseRun();if(!by('error').textContent){after()}else{by('uxCheck')?.remove();challengeKey='';by('uxMode').querySelector('[value=challenge]').disabled=true}saveSession()};
 by('controls').addEventListener('focusin',()=>{if(restoring)return;const v=inputs();if(JSON.stringify(frames.at(-1))!==JSON.stringify(v))frames.push(v);if(frames.length>30)frames.shift();sync()});
 by('controls').addEventListener('input',e=>{if(restoring)return;if(e.target.id&&!e.target.id.startsWith('ux'))saveSession()});
 if(sessions[current])restoreInputs(sessions[current]);run();
}else setupStandalone();
try{const encoded=new URLSearchParams(location.search).get('example');if(encoded&&encoded.length<32000){const data=JSON.parse(decodeURIComponent(escape(atob(encoded))));if(Array.isArray(data.inputs)&&data.inputs.length<180){restoreInputs(data.inputs);if(!shared&&data.extra)restoreStandalone(data.extra);if(shared&&['explore','teach','challenge'].includes(data.mode)){by('uxMode').value=data.mode;by('uxMode').onchange()}toast('Shared example loaded')}}}catch{toast('This example link could not be loaded.')}
window.addEventListener('pagehide',()=>{if(shared)saveSession();else saveStandalone()});sync();
function standaloneState(){try{if(typeof MatrixMath!=='undefined'&&typeof A!=='undefined'&&typeof B!=='undefined')return {kind:'matrices',A,B,selected};if(typeof model!=='undefined'&&model.total!==undefined)return {kind:'experiment',n:model.n,f:model.f,total:model.total,frequencies:model.frequencies,faceFrequencies:model.faceFrequencies,history:model.history};if(typeof BalanceMath!=='undefined')return {kind:'balance',state,initial,history};if(typeof Fractions!=='undefined')return {kind:'fraction',mode,shown,A,B};if(typeof customStages!=='undefined')return {kind:'tree',outcomes,customStages,activeStage,scale,fitMode}}catch{}return null}
function restoreStandalone(data){if(!data)return;try{if(data.kind==='matrices'&&typeof MatrixMath!=='undefined'){const valid=C=>Array.isArray(C)&&C.length>=1&&C.length<=4&&C.every(r=>Array.isArray(r)&&r.length===C[0].length&&r.length>=1&&r.length<=4&&r.every(v=>{try{MatrixMath.parse(v);return true}catch{return false}}));if(!valid(data.A)||!valid(data.B))throw Error('Invalid matrices');A=data.A;B=data.B;selected=Number.isInteger(data.selected)?Math.max(0,data.selected):0;editors();render();}if(data.kind==='experiment'&&typeof model!=='undefined'){model.configure(data.n,data.f);if(Array.isArray(data.frequencies)&&data.frequencies.length===model.frequencies.length&&data.frequencies.every(v=>Number.isInteger(v)&&v>=0)&&data.frequencies.reduce((s,v)=>s+v,0)===data.total){model.frequencies=data.frequencies;model.faceFrequencies=data.faceFrequencies;model.total=data.total;model.history=data.history||[];by('count').value=model.n;if(by('faces'))by('faces').value=model.f;render()}}if(data.kind==='balance'&&typeof BalanceMath!=='undefined'){const revive=s=>({l:side(new Q(s.l.a.n,s.l.a.d),new Q(s.l.b.n,s.l.b.d)),r:side(new Q(s.r.a.n,s.r.a.d),new Q(s.r.b.n,s.r.b.d))});state=revive(data.state);initial=revive(data.initial);history=(data.history||[]).map(h=>({...h,before:revive(h.before),after:revive(h.after)}));render()}if(data.kind==='fraction'&&typeof Fractions!=='undefined'){mode=data.mode;shown=data.shown;A=data.A;B=data.B;render()}if(data.kind==='tree'&&typeof customStages!=='undefined'){outcomes=data.outcomes;customStages=data.customStages;activeStage=data.activeStage;scale=data.scale;fitMode=data.fitMode;editor();build()}}catch{toast('Saved work could not be restored. Starting a fresh activity.')}}
function saveStandalone(){if(restoring||typeof busy!=='undefined'&&busy)return;save('standalone:'+location.pathname,{inputs:inputs(),extra:standaloneState()})}
function setupStandalone(){if(typeof draw==='function'&&typeof customStages!=='undefined'){const oldDraw=draw;draw=function(...args){const r=oldDraw(...args);if(!reduced()&&!restoring)qa('#board svg path').slice(0,120).forEach((p,i)=>{try{const len=p.getTotalLength();p.animate([{strokeDasharray:len,strokeDashoffset:len},{strokeDasharray:len,strokeDashoffset:0}],{duration:500,delay:Math.min(i*8,250)})}catch{}});return r}}if(typeof lock==='function'){const oldLock=lock;lock=function(on){const r=oldLock(on);if(!on)saveStandalone();sync();return r}}const stored=read('standalone:'+location.pathname,null);if(stored){restoreInputs(stored.inputs,false);restoreStandalone(stored.extra)}let wasSolved=typeof isolated==='function'?isolated():false;
 if(typeof render==='function'){const original=render;render=function(...args){const r=original(...args);if(typeof Fractions!=='undefined'&&!reduced()&&!restoring)qa('#canvas .piece.filled').slice(0,180).forEach((p,i)=>p.animate([{opacity:.25},{opacity:1}],{duration:350,delay:Math.min(i*10,200)}));if(typeof isolated==='function'){const now=isolated();if(now&&!wasSolved&&history.length)celebrate('Solved — x is isolated!');wasSolved=now}saveStandalone();sync();return r}}document.addEventListener('change',()=>{saveStandalone();sync()});document.addEventListener('click',()=>setTimeout(()=>{saveStandalone();sync()},50));}
function searchWords(text){
 return text.toLowerCase().replace(/[’']/g,'').split(/[^a-z0-9]+/).filter(Boolean)
  .map(word=>word.replace(/ies$/,'y').replace(/s$/,''));
}
function homeUI(){document.body.classList.add('ux-home');const filters=q('.filters'),course=by('course');course.innerHTML='<option value="all">All years & courses</option><option value="lower">Years 7–8</option><option value="upper">Years 9–10</option><option value="essential">Essential (General)</option><option value="applications">Applications</option><option value="methods">Methods</option><option value="specialist">Specialist</option>';const topics=make('div','','ux-topic-filters');topics.setAttribute('aria-label','Filter by topic');filters.after(topics);let selected='All topics',favouritesOnly=false;const topicsList=['All topics',...qa('section h2').map(h=>h.textContent)];for(const topic of topicsList){const button=make('button',safe(topic));button.setAttribute('aria-pressed',topic===selected);topics.append(button);button.onclick=()=>{selected=topic;topics.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===button));filterHome()}}
 const compact=make('button','Compact cards'),fav=make('button','☆ Favourites');filters.append(compact,fav);const old=read('home',{});document.body.classList.toggle('ux-compact',old.compact??true);compact.setAttribute('aria-pressed',document.body.classList.contains('ux-compact'));compact.onclick=()=>{document.body.classList.toggle('ux-compact');compact.setAttribute('aria-pressed',document.body.classList.contains('ux-compact'));save('home',{compact:document.body.classList.contains('ux-compact')})};fav.onclick=()=>{favouritesOnly=!favouritesOnly;fav.setAttribute('aria-pressed',favouritesOnly);filterHome()};
 for(const card of qa('.card')){const wrapper=make('div','','ux-card-wrap');card.before(wrapper);wrapper.append(card);const button=make('button','','ux-favourite'),url=new URL(card.href),key=url.pathname+url.hash;button.setAttribute('aria-label','Favourite '+card.querySelector('h3').textContent);const paint=()=>{const on=read('favourites',[]).includes(key);button.textContent=on?'★':'☆';button.setAttribute('aria-pressed',on)};button.onclick=()=>{const f=read('favourites',[]);save('favourites',f.includes(key)?f.filter(k=>k!==key):[...f,key]);paint();filterHome()};wrapper.append(button);paint();}
 const recent=make('div','<strong>Recently used</strong>','ux-recent');for(const item of read('recent',[]).slice(0,5)){if(!item.key.startsWith(location.pathname)||item.key.includes('://'))continue;const a=make('a',safe(item.title));a.href=item.key;recent.append(a)}if(recent.children.length>1)topics.after(recent);
 const aliases={
 'class-timer':'countdown exam marks timing stopwatch', 'student-selector':'random names picker wheel attendance',
 'fraction-lab':'equivalent simplify numerator denominator mixed numbers improper common denominator',
 percentages:'percent discount increase decrease change', ratios:'proportion unit pricing speed distance time',
 numberline:'integer negative positive subtraction addition', decimals:'rounding multiplying ordering place value',
 powers:'indices exponent square cube radical surd',finance:'compound simple interest loan repayment deposit depreciation investment growth annuity arithmetic geometric recurrence',
 functions:'gradient slope quadratic equation parabola vertex cubic graph derivative differentiation integration calculus intercept logarithm exponential reciprocal sine cosine tangent inverse domain',
 'equation-balance':'linear equation solve unknown variable',patterns:'input output function rules sequences substitution',
 tiles:'factorise factorisation expand brackets completing square quadratic',inequalities:'regions linear constraints graph',
 binomial:'pascal triangle coefficients theorem',calculus:'differentiation derivative limit gradient tangent secant',
 integration:'integral area trapezoidal midpoint approximation',area:'rectangle triangle composite perimeter circle trapezium parallelogram',
 angles:'parallel lines transversal polygon interior exterior corresponding alternate',measurement:'similarity enlargement scale factor',
 nets:'surface area volume prism cylinder pyramid',pythagoras:'pythagorean theorem hypotenuse right angle triangle',
 trigonometry:'right angle triangle sohcahtoa sine cosine tangent sin cos tan radians degrees unit circle',transformations:'cartesian reflection rotation translation dilation enlargement',
 bearings:'compass north navigation',timezones:'clock daylight saving utc international time',
 circles:'tangent cyclic quadrilateral chord circumference inscribed',capacity:'litres millilitres conversion volume',
 journeys:'train travel elapsed time transport schedule', 'geometry-maker':'drawing test worksheet angle diagram',
 'dice-lab':'experimental probability die frequency simulation', 'coin-lab':'heads tails toss trial simulation',
 arrays:'sample space outcomes two dice grid',venn:'conditional union intersection complement sets',
 'tree-lab':'conditional replacement independent dependent events',distributions:'normal binomial standard deviation z score bell curve',
 'plinko-lab':'galton board binomial',counting:'factorial ordering selection repetition',
 statistics:'mean median mode range quartile interquartile iqr outlier standard deviation regression correlation scatterplot residual boxplot box whisker',
 sampling:'mean standard error sample size central limit',inference:'confidence level population mean coverage margin error',
 timeseries:'moving average trend seasonality forecast', 'matrices-lab':'matrix determinant inverse simultaneous equations multiplication transpose',
 vectors:'scalar dot product magnitude projection',transitions:'markov steady state population stochastic',
 complex:'imaginary modulus argument polar conjugate argand',vectors3:'dot cross product projection line plane',
 networks:'dijkstra prim kruskal shortest path spanning tree euler flow cut assignment connectivity',
 projects:'critical path float slack gantt scheduling',target:'number puzzle arithmetic',bingo:'times tables multiplication',
 risk:'bank dice total',pirate:'treasure grid money',cray:'weather pots income',
 'ecology-lab':'population estimate diversity density quadrat transect','natural-selection-lab':'evolution inheritance simulation'
};
 const index=new Map(qa('.card').map(card=>{
  const url=new URL(card.href),slug=url.hash.slice(1)||url.pathname.split('/').filter(Boolean).pop();
  const title=card.closest('section').querySelector('h2').textContent;
  const body=[...card.querySelectorAll('h3,p,.meta')].map(el=>el.textContent).join(' ');
  return [card,searchWords([title,body,aliases[slug]||''].join(' '))];
 }));
 const toggle=make('button','All topics ▾','ux-topic-toggle');
 topics.id='catalogueTopics';toggle.setAttribute('aria-controls',topics.id);
 toggle.setAttribute('aria-expanded','false');topics.before(toggle);
 toggle.onclick=()=>toggle.setAttribute('aria-expanded',toggle.getAttribute('aria-expanded')!=='true');
 topics.addEventListener('click',e=>{if(e.target.closest('button')){
  toggle.textContent=selected+' ▾';toggle.setAttribute('aria-expanded','false');
  if(toggle.offsetWidth)toggle.focus();
 }});
 document.head.append(make('style',`
 .ux-home>header,.ux-topic-toggle{display:none}
 @media(max-width:600px){
 .ux-home main{padding-top:8px}.ux-home h1{font-size:26px;margin-bottom:0}
 .ux-home main>p{margin:4px 0}.ux-home .filters{margin:14px 0 8px;display:grid;grid-template-columns:1fr 1fr}
 .ux-home .filters input,.ux-home .filters select{grid-column:1/-1;width:100%;min-width:0}
 .ux-home .ux-topic-toggle{display:block;width:100%;background:#493163;color:white;border:1px solid #ffffff55;border-radius:10px;font:inherit}
 .ux-home .ux-topic-toggle[aria-expanded=false]+.ux-topic-filters{display:none}
 .ux-home .category{margin-top:16px}
 }`));
 function filterHome(){const search=searchWords(by('search').value.replace(/factoris(?:e|ing|ation)|factoriz(?:e|ing|ation)/gi,'factorise').replace(/solving/gi,'solve').replace(/angled/gi,'angle')).filter(w=>!['in','of','the','and','a','an','to','with'].includes(w)),level=course.value;let total=0;for(const section of qa('main>section')){const topic=section.querySelector('h2').textContent;let count=0;for(const card of section.querySelectorAll('.card')){const text=card.textContent.toLowerCase(),courses=card.dataset.course.split(' '),junior=courses.includes('junior'),foundation=text.includes('foundations'),years=card.querySelector('.meta').textContent.match(/(\d+)[–-](\d+)/),match=level==='all'||level==='lower'&&years&&+years[1]<=8&&+years[2]>=7||level==='upper'&&years&&+years[1]<=10&&+years[2]>=9||courses.includes(level),u=new URL(card.href),key=u.pathname+u.hash,show=(selected==='All topics'||selected===topic)&&match&&search.every(word=>index.get(card).some(term=>term.startsWith(word)))&&(!favouritesOnly||read('favourites',[]).includes(key));card.hidden=!show;card.parentElement.hidden=!show;if(show)count++}section.hidden=!count;section.querySelector('.count').textContent=count+' '+(count===1?'tool':'tools');total+=count}by('empty').hidden=total>0}
 by('search').oninput=filterHome;course.onchange=filterHome;filterHome();}
})();
