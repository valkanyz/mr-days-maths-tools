/* Classroom usability update. Geometry follows controls directly; animations are intentional. */
(function(){
'use strict';
const addControls=html=>$('controls').querySelector('.section').insertAdjacentHTML('beforebegin',html);
const label=(id,t)=>{const el=document.querySelector(`label[for="${id}"]`);if(el){const out=el.querySelector('output');el.replaceChildren(document.createTextNode(t+' '));if(out)el.append(out)}};
const set=(id,v)=>{$(id).value=v;if($(id+'val'))$(id+'val').textContent=fmt(Number($(id).value),3)};
const sup=s=>String(s).split('').map(c=>({'-':'⁻','+':'⁺','(':'⁽',')':'⁾',x:'ˣ',n:'ⁿ',a:'ᵃ',b:'ᵇ',h:'ʰ',k:'ᵏ'}[c]||('0123456789'.includes(c)?'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]:c))).join('');
const pretty=s=>String(s).replace(/\^\(([^()]*)\)|\^([+-]?\d+|[a-z])/gi,(_,a,b)=>sup(a||b));
const style=document.createElement('style');style.textContent=`#controls .ux-range-wrap[hidden]{display:none!important}#controls .ux-range-wrap>input[type=range]{grid-column:1/-1}#controls .ux-range-wrap>input[type=number]{grid-column:2}.machine-belt{stroke-dasharray:8 8}.machine-running .machine-belt{animation:belt 1s linear infinite}@keyframes belt{to{stroke-dashoffset:-32}}.zone-map{width:100%;height:auto}.stem-table td{font:22px/1.7 monospace!important;text-align:left!important}.stem-table td:first-child{border-right:3px solid #8050b4;text-align:right!important;width:95px}.stem-table td:last-child{letter-spacing:6px;color:#078477}.lab-help{font-size:13px;color:#665275}.lab-action{margin:8px 0}.map-marker{paint-order:stroke;stroke:white;stroke-width:4px;stroke-linejoin:round}`;document.head.append(style);

labs.functions.setup=function(){
 controls(select('type','Function family',[['linear','Linear: y = mx + c'],['quadratic','Quadratic: vertex form'],['cubic','Cubic: translated inflection'],['reciprocal','Reciprocal: y = 1/x'],['exponential','Exponential: y = abˣ + k'],['sine','Sine'],['cosine','Cosine'],['tangentFn','Tangent']])+slider('a','Gradient m',1,-5,5,.05)+slider('b','Base b',2,.1,5,.05)+slider('h','Horizontal shift h',0,-5,5,.05)+slider('k','Intercept c',0,-5,5,.05)+select('angleUnit','Angle units',[['radians','Radians'],['degrees','Degrees']])+check('tangent','Show tangent',false)+input('at','Tangent position x₀',1,-1000,1000,.05)+pair(input('range','Horizontal view ±',8,.1,1000),input('yrange','Vertical view ±',8,.1,1000))+check('integral','Shade signed integral')+pair(input('lo','Lower limit',0,-1000,1000),input('hi','Upper limit',2,-1000,1000)));
 $('controls').dataset.familyControls='true';let graph,F,last='';
 const family=()=>{const kind=$('type').value,t=['sine','cosine','tangentFn'].includes(kind),degrees=$('angleUnit').value==='degrees';return {kind,t,degrees}};
 const configure=(reset=true)=>{const {kind,t,degrees}=family();if(reset){set('a',1);set('h',0);set('k',0);}$('h').min=-5;$('h').max=5;$('h').step=.05;if(reset){set('range',t?(degrees?360:2*Math.PI):8);set('yrange',t?3:8);}if(t){$('b').min=degrees?10:.2;$('b').max=degrees?720:4*Math.PI;$('b').step=degrees?5:'any';if(reset)set('b',kind==='tangentFn'?(degrees?180:Math.PI):(degrees?360:2*Math.PI));}else{$('b').min=.1;$('b').max=5;$('b').step=.05;if(reset)set('b',2)}if(reset)run()};$('type').onchange=()=>configure();$('angleUnit').onchange=()=>configure();$('controls').restoreState=()=>configure(false);
 update=()=>{const {kind,t,degrees}=family(),a=value('a'),b=value('b'),h=value('h'),k=value('k'),period=b,omega=(kind==='tangentFn'?Math.PI:2*Math.PI)/period;
 showControl('b',t||kind==='exponential');showControl('h',kind!=='linear'&&kind!=='exponential');showControl('angleUnit',t);showControl('at',$('tangent').checked);showControl('lo',$('integral').checked);showControl('hi',$('integral').checked);
 label('a',kind==='linear'?'Gradient m':t&&kind!=='tangentFn'?'Amplitude / reflection a':'Vertical scale / reflection a');label('b',t?'Period':'Base b');label('h','Horizontal shift h');label('k',kind==='linear'?'y-intercept c':t?'Midline k':'Vertical shift k');
 const u=x=>x-h;F=kind==='linear'?{f:x=>a*x+k,d:x=>a}:kind==='quadratic'?{f:x=>a*u(x)**2+k,d:x=>2*a*u(x)}:kind==='cubic'?{f:x=>a*u(x)**3+k,d:x=>3*a*u(x)**2}:kind==='reciprocal'?{f:x=>u(x)===0?NaN:a/u(x)+k,d:x=>-a/u(x)**2}:kind==='exponential'?{f:x=>a*b**x+k,d:x=>a*b**x*Math.log(b)}:kind==='sine'?{f:x=>a*Math.sin(omega*u(x))+k,d:x=>a*omega*Math.cos(omega*u(x))}:kind==='cosine'?{f:x=>a*Math.cos(omega*u(x))+k,d:x=>-a*omega*Math.sin(omega*u(x))}:{f:x=>Math.abs(Math.cos(omega*u(x)))<1e-10?NaN:a*Math.tan(omega*u(x))+k,d:x=>Math.abs(Math.cos(omega*u(x)))<1e-10?NaN:a*omega/Math.cos(omega*u(x))**2};
 const r=value('range'),yr=value('yrange'),g=chart(-r,r,-yr,yr,t?'x ('+(degrees?'degrees':'radians')+')':'x','y'),at=value('at');graph=g;let s=g.s,d='',lastX=null;
 for(let i=0;i<=1600;i++){const x=-r+2*r*i/1600,y=F.f(x),pole=lastX!==null&&(kind==='reciprocal'?(lastX-h)*(x-h)<=0:kind==='tangentFn'?Math.floor((omega*(lastX-h)+Math.PI/2)/Math.PI)!==Math.floor((omega*(x-h)+Math.PI/2)/Math.PI):false);if(!Number.isFinite(y)||Math.abs(g.Y(y))>1e4){lastX=null;continue}d+=(lastX===null||pole?'M':'L')+g.X(x)+','+g.Y(y);lastX=x}s+=`<path d="${d}" clip-path="url(#plotclip)" fill="none" stroke="${C.purple}" stroke-width="3"/>`;
 if(kind==='reciprocal'&&a!==0)s+=line(g,[h,-yr],[h,yr],C.gold,'5 5')+line(g,[-r,k],[r,k],C.gold,'5 5');if(kind==='exponential'&&a!==0&&b!==1)s+=line(g,[-r,k],[r,k],C.gold,'5 5');
 if(kind==='quadratic'||kind==='cubic')s+=point(g,h,k,C.teal,6);
 if($('tangent').checked&&Number.isFinite(F.f(at))&&Number.isFinite(F.d(at)))s+=curve(g,x=>F.f(at)+F.d(at)*(x-at),C.gold)+point(g,at,F.f(at),C.red,8);
 let integral=null;if($('integral').checked){const lo=value('lo'),hi=value('hi');if(hi<lo)throw Error('Lower limit must not exceed upper limit.');const pole=kind==='reciprocal'&&lo<=h&&hi>=h||kind==='tangentFn'&&Math.ceil((omega*(lo-h)-Math.PI/2)/Math.PI-1e-12)<=Math.floor((omega*(hi-h)-Math.PI/2)/Math.PI+1e-12);if(!pole){// Evaluate the antiderivative directly, including narrow intervals near a pole.
 const primitive=x=>{
  const z=u(x),angle=omega*z;
  switch(kind){
   case 'linear':return x*x/2;
   case 'quadratic':return z**3/3;
   case 'cubic':return z**4/4;
   case 'reciprocal':return Math.log(Math.abs(z));
   case 'exponential':return b===1?x:b**x/Math.log(b);
   case 'sine':return -Math.cos(angle)/omega;
   case 'cosine':return Math.sin(angle)/omega;
   case 'tangentFn':return -Math.log(Math.abs(Math.cos(angle)))/omega;
  }
 };
 integral=a*(primitive(hi)-primitive(lo))+k*(hi-lo);const pts=[[lo,0],...Array.from({length:301},(_,i)=>{const x=lo+(hi-lo)*i/300;return[x,Number.isFinite(F.f(x))?F.f(x):'Undefined']}),[hi,0]];s+=`<polygon clip-path="url(#plotclip)" points="${pts.map(p=>[g.X(p[0]),g.Y(p[1])].join(',')).join(' ')}" fill="${C.teal}" opacity=".16"/>`}}
 const lead=a===1?'':a===-1?'−':fmt(a),plus=v=>v<0?' − '+fmt(-v):v>0?' + '+fmt(v):'',shift=h?'(x'+plus(-h)+')':'x',rule=kind==='linear'?`${lead}x${plus(k)}`:kind==='quadratic'?`${lead}${shift}²${plus(k)}`:kind==='cubic'?`${lead}${shift}³${plus(k)}`:kind==='reciprocal'?`${fmt(a)} / ${shift}${plus(k)}`:kind==='exponential'?`${fmt(a)} × ${fmt(b)}ˣ${plus(k)}`:`${fmt(a)} ${kind==='tangentFn'?'tan':kind==='sine'?'sin':'cos'}(${degrees?(kind==='tangentFn'?'180':'360'):(kind==='tangentFn'?'π':'2π')} / ${fmt(period)} × ${shift})${plus(k)}`;
 svg(s,'Function graph with family-specific transformations');formula('y = '+rule);legend([['Function',C.purple],...($('tangent').checked?[['Tangent',C.gold]]:[])]);
 const teaching=a===0?'The output is constant wherever the original expression is defined.':kind==='linear'?`Gradient m = ${a}; y-intercept c = ${k}. Change the slope and intercept independently.`:kind==='quadratic'?`Vertex (${h}, ${k}); axis of symmetry x = ${h}. a controls width and whether the parabola opens up or down (a = 0 gives a horizontal line).`:kind==='cubic'?`Point of inflection (${h}, ${k}). a controls steepness and reflection.`:kind==='reciprocal'?`Asymptotes x = ${h} and y = ${k}. a controls branch orientation and scale. x = ${h} is excluded.`:kind==='exponential'?`Base ${b}: ${b>1?'growth':b<1?'decay':'constant'}. Initial value a + k = ${a+k}; horizontal asymptote y = ${k} when a ≠ 0 and b ≠ 1.`:`Period ${fmt(period)} ${degrees?'degrees':'radians'}; ${kind==='tangentFn'?'vertical scale':'amplitude'} |a| = ${Math.abs(a)}; phase shift h = ${h}; midline y = ${k}.`;
 note(teaching+($('tangent').checked?' Drag across the graph to move the tangent.':''));results([['Family',$('type').selectedOptions[0].text],...($('tangent').checked?[['f(x₀)',Number.isFinite(F.f(at))?fmt(F.f(at)):'Undefined'],['Gradient',Number.isFinite(F.d(at))?fmt(F.d(at)):'Undefined']]:[]),...($('integral').checked?[['Signed integral',integral===null?'Undefined across an asymptote':fmt(integral,5)]]:[])]);table(['x','y'],Array.from({length:17},(_,i)=>{const x=-r+i*r/8;return[x,Number.isFinite(F.f(x))?F.f(x):'Undefined']}));
 };
 let held=false;const move=e=>{if(!held||!graph)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('viz').querySelector('svg').getScreenCTM().inverse());set('at',graph.xmin+(Math.max(60,Math.min(810,p.x))-60)/750*(graph.xmax-graph.xmin));run()};$('viz').style.touchAction='none';$('viz').onpointerdown=e=>{if(!$('tangent').checked)return;held=true;$('viz').setPointerCapture(e.pointerId);move(e)};$('viz').onpointermove=move;$('viz').onpointerup=$('viz').onpointercancel=()=>held=false;
};

// Consolidated statistics: retain existing box plots and regression, improve discrete displays.
const statisticsSetup=labs.statistics.setup;
labs.statistics.setup=function(){statisticsSetup();$('display').insertAdjacentHTML('beforeend','<option value="stem">Stem-and-leaf plot</option>');addControls(check('extraValue','Include an extra value')+input('extraNumber','Extra value',40,-1e6,1e6));const base=update;
 update=()=>{const raw=$('data').value,one=$('mode').value==='one',mode=$('display').value;showControl('extraValue',one&&mode!=='parallel');showControl('extraNumber',one&&mode!=='parallel'&&$('extraValue').checked);if(one&&mode!=='parallel'&&$('extraValue').checked)$('data').value=raw+', '+value('extraNumber');try{$('viz').style.height='';base();if(!one||mode==='parallel')return;const data=$('data').value.trim().split(/[\s,;]+/).map(Number),S=M.stats(data),counts=new Map;data.forEach(v=>counts.set(v,(counts.get(v)||0)+1));
 if(mode==='hist'){const rows=exportRows.slice(1),edges=[...rows.map(r=>r[0]),rows.at(-1)[1]],n=rows.length,max=Math.max(1,...rows.map(r=>r[2])),W=Math.max(840,n*85),X=x=>70+(x-edges[0])/(edges.at(-1)-edges[0])*(W-110),Y=y=>380-y/max*320;let s='';for(let y=0;y<=max;y+=Math.max(1,Math.ceil(max/6)))s+=`<path d="M70 ${Y(y)}H${W-40}" stroke="#e5deec"/>`+txt(45,Y(y)+5,y,13);rows.forEach(([lo,hi,c])=>s+=`<rect x="${X(lo)}" y="${Y(c)}" width="${X(hi)-X(lo)}" height="${380-Y(c)}" fill="${C.purple}" fill-opacity=".65" stroke="white"><title>${fmt(lo,6)} to ${fmt(hi,6)}: ${c}</title></rect>`);edges.forEach(v=>s+=`<path d="M${X(v)} 380v7" stroke="#70547f"/><text x="${X(v)}" y="405" font-size="13" text-anchor="end" transform="rotate(-35 ${X(v)} 405)">${fmt(v,6)}</text>`);if($('stMean').checked&&$('reveal').checked)s+=`<path data-stat-mean="true" d="M${X(S.mean)} 60V380" stroke="${C.teal}" stroke-width="2" stroke-dasharray="7 4"/>`;s+=txt(W/2,475,'Bin boundaries',16)+`<text x="22" y="225" transform="rotate(-90 22 225)" text-anchor="middle" font-size="15">Frequency</text>`;$('viz').style.height='auto';$('viz').style.overflowX='auto';$('viz').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 500" role="img" aria-label="Histogram with every bin boundary labelled" style="width:100%;min-width:${W}px;height:auto">${s}</svg>`;note('Each label marks a bin boundary. Scroll horizontally when there are many bins. Bins include the lower edge and exclude the upper edge, except the final bin.');legend([['Frequency',C.purple],...($('stMean').checked&&$('reveal').checked?[['Mean (dashed)',C.teal]]:[])]);
 }else if(mode==='dots'){const values=[...counts.keys()].sort((a,b)=>a-b),lo=values[0],hi=values.at(-1),span=hi-lo||2,X=x=>80+(x-lo+.5*(hi===lo?2:(hi-lo)*.1))/(span*1.1)*680,max=Math.max(...counts.values()),step=Math.min(26,280/max),gap=values.length>1?Math.min(...values.slice(1).map((v,i)=>X(v)-X(values[i]))):30,r=Math.max(2,Math.min(9,(step-3)/2,gap/2-1));const baseline=240+Math.min(110,max*step/2);let s=`<path d="M60 ${baseline}H810" stroke="#907b9d" stroke-width="2"/>`;for(const [v,c]of counts){for(let j=0;j<c;j++)s+=`<circle cx="${X(v)}" cy="${baseline-15-j*step}" r="${r}" fill="${C.teal}"><title>${v}</title></circle>`;s+=`<path d="M${X(v)} ${baseline}v7" stroke="#907b9d"/>`+txt(X(v),baseline+30,fmt(v),values.length>25?10:15)}if($('stMean').checked&&$('reveal').checked)s+=`<path data-stat-mean="true" d="M${X(S.mean)} 40V${baseline}" stroke="${C.purple}" stroke-width="2" stroke-dasharray="7 4"/>`;s+=txt(420,baseline+75,'Value · each dot is one observation',17);svg(s,'Stacked dot plot with a shared number line');legend([['One observation',C.teal],...($('stMean').checked&&$('reveal').checked?[['Mean (dashed)',C.purple]]:[])]);note('Dots stack above their numerical value. Repeated observations share a column. Spacing along the number line represents numerical distance.');
 }else if(mode==='stem'){const decimals=Math.min(6,Math.max(...data.map(v=>{const [n,e='0']=String(v).toLowerCase().split('e');return Math.max(0,(n.split('.')[1]||'').length-Number(e))}))),factor=10**decimals,unit=1/factor,groups=new Map;for(const v of [...data].sort((a,b)=>a-b)){const scaled=Math.round(Math.abs(v)*factor),stem=Math.floor(scaled/10),key=(v<0?'-':'+')+stem;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(scaled%10)}const example=23*unit;$('viz').style.height='auto';$('viz').innerHTML='<div style="padding:24px;max-height:600px;overflow:auto"><p>Leaf unit: '+fmt(unit,6)+' · Key: 2 | 3 means '+fmt(example,6)+'; −2 | 3 means '+fmt(-example,6)+'</p><table class="stem-table"><thead><tr><th>Stem</th><th>Leaves</th></tr></thead><tbody>'+[...groups].map(([st,leaves])=>'<tr><td>'+st.replace('+','').replace('-','−')+'</td><td>'+leaves.join(' ')+'</td></tr>').join('')+'</tbody></table></div>';legend([]);note('Negative and positive stems are separate. The minus sign applies to the entire value. Leaves retain repeated values; negative rows run from greatest to least leaf so the data remain in numerical order. Display precision is up to six decimal places; statistics use the original data.');}else $('viz').style.height='';
 const maxCount=Math.max(...counts.values()),modes=maxCount===1?[]:[...counts].filter(v=>v[1]===maxCount).map(v=>v[0]);results([['n',S.n],...($('stMean').checked?[['Mean',fmt(S.mean)]]:[]),['Median',fmt(S.median)],['Mode',modes.length?modes.join(', '):'None'],['Range',fmt(S.max-S.min)],['IQR',fmt(S.iqr)],['Population σ',fmt(S.sd)],['Sample s',fmt(S.sampleSD)]]);
 }finally{$('data').value=raw;}};
};
delete labs.juniorstats;for(const group of Object.values(activityGroups)){const i=group.indexOf('juniorstats');if(i>=0)group.splice(i,1)}

// Circle angle dragging uses the same coordinate conversion as triangle vertices.
const trigBefore=labs.trigonometry.setup;
labs.trigonometry.setup=function(){trigBefore();const base=update,el=$('viz'),old={down:el.onpointerdown,move:el.onpointermove,up:el.onpointerup};let held=false,previous=0;
 update=()=>{base();if($('mode').value==='circle'){const a=value('circleAngle')*Math.PI/180;el.querySelector('svg').insertAdjacentHTML('beforeend',handle(420+160*Math.cos(a),220-160*Math.sin(a),'circleAngle',C.red));note('Drag the red endpoint around the unit circle. The angle is shown in degrees and radians. Negative angles represent clockwise turns.');}};
 el.style.touchAction='none';el.onpointerdown=e=>{if($('mode').value==='circle'&&e.target.closest('[data-drag="circleAngle"]')){held=true;previous=value('circleAngle');el.setPointerCapture(e.pointerId);e.preventDefault()}else old.down?.(e)};el.onpointermove=e=>{if(!held){old.move?.(e);return}const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(el.querySelector('svg').getScreenCTM().inverse());if(Math.hypot(p.x-420,p.y-220)<20)return;let a=Math.atan2(220-p.y,p.x-420)*180/Math.PI;while(a-previous>180)a-=360;while(a-previous< -180)a+=360;previous=Math.max(-360,Math.min(360,a));set('circleAngle',previous);run()};el.onpointerup=el.onpointercancel=e=>{held=false;old.up?.(e)};
};

const vectorBefore=labs.vectors3.setup;
labs.vectors3.setup=function(){vectorBefore();const base=update,el=$('viz');let drag=null;
 update=()=>{base();const p=project3(value('yaw')*Math.PI/180,value('pitch')*Math.PI/180,28);let grid='';for(let i=-8;i<=8;i++)grid+=path([p([i,-8,0]),p([i,8,0])],i===0?'#8f7ba3':'#d9cfe3')+path([p([-8,i,0]),p([8,i,0])],i===0?'#8f7ba3':'#d9cfe3');for(let z=1;z<=6;z++)grid+=path([p([-8,8,z]),p([8,8,z])],'#ebe4f0');el.querySelector('svg').insertAdjacentHTML('afterbegin',`<g opacity=".75" stroke-width="1">${grid}</g>`);};
 const position=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(el.querySelector('svg').getScreenCTM().inverse());
 el.style.touchAction='none';
 el.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  const tip=e.target.closest('[data-drag]')?.dataset.drag;
  const yaw=value('yaw'),pitch=value('pitch');
  if(tip==='a'||tip==='b'){
   const point=position(e);
   drag={pointer:e.pointerId,tip,point,yaw,pitch,vector:['x','y','z'].map(k=>value(tip+k))};
  }else drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
  el.setPointerCapture(e.pointerId);e.preventDefault();
 };
 el.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.pointer)return;
  if(drag.tip){
   const point=position(e),dx=(point.x-drag.point.x)/28,dy=(point.y-drag.point.y)/28;
   const yaw=drag.yaw*Math.PI/180,pitch=drag.pitch*Math.PI/180;
   const delta=[Math.cos(yaw)*dx+Math.sin(pitch)*Math.sin(yaw)*dy,-Math.sin(yaw)*dx+Math.sin(pitch)*Math.cos(yaw)*dy,-Math.cos(pitch)*dy];
   ['x','y','z'].forEach((axis,i)=>set(drag.tip+axis,Math.max(-8,Math.min(8,drag.vector[i]+delta[i])).toFixed(2)));
  }else{
   const angle=drag.yaw+(e.clientX-drag.x)*.5;
   set('yaw',((angle+180)%360+360)%360-180);
   set('pitch',Math.max(-80,Math.min(80,drag.pitch-(e.clientY-drag.y)*.4)));
   for(const id of ['yaw','pitch'])$(id+'val').textContent=$(id).value;
  }
  run();
 };
 el.onpointerup=el.onpointercancel=e=>{if(drag?.pointer===e.pointerId)drag=null};
};

// Exponent controls keep visible expressions in mathematical notation.
for(const id of ['integration','calculus']){const setup=labs[id].setup;labs[id].setup=function(){setup();const fieldId=id==='integration'?'integrand':'ownFunction',el=$(fieldId);el.value=pretty(el.value);el.insertAdjacentHTML('afterend','<div class="actions"><button type="button" id="power2">²</button><button type="button" id="power3">³</button><button type="button" id="powerN">Insert power</button><input id="powerValue" aria-label="Exponent to insert" type="number" min="-10" max="10" step="1" value="4" style="width:70px"></div>');for(const [button,power]of [['power2',2],['power3',3],['powerN',null]])$(button).onclick=()=>{const exponent=power===null?Number($('powerValue').value):power;if(!Number.isInteger(exponent)||Math.abs(exponent)>10)return;const start=el.selectionStart,end=el.selectionEnd;el.setRangeText(sup(exponent),start,end,'end');if(id==='integration')$('intFamily').value='custom';el.focus();run()};const base=update;update=()=>{base();const walk=root=>{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(n.textContent.includes('^'))n.textContent=pretty(n.textContent)};walk($('formula'));walk($('note'));walk($('error'));};};}

const patternsBefore=labs.patterns.setup;
labs.patterns.setup=function(){patternsBefore();$('fMode').value='machine';addControls(check('machineSimple','Simple view')+btn('machineRun','Run production line')+btn('machinePause','Pause'));let running=false,progress=0,last=0,raf=null;const base=update;
 const frame=now=>{if(current!=='patterns'||!running){running=false;return}if(last)progress=Math.min(1,progress+(now-last)/18000);last=now;run();if(progress<1)raf=requestAnimationFrame(frame);else running=false};
 $('machineRun').onclick=()=>{progress=0;last=0;running=true;$('machinePause').textContent='Pause';cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)};$('machinePause').onclick=()=>{running=!running;if(running){last=0;raf=requestAnimationFrame(frame)}else cancelAnimationFrame(raf);$('machinePause').textContent=running?'Pause':'Resume'};
 update=()=>{base();const machine=$('fMode').value==='machine',simple=$('machineSimple').checked;showControl('machineSimple',machine);$('machineRun').hidden=$('machinePause').hidden=!machine||simple;if(!machine||simple){running=false;if(machine)formula($('fRule').checked?`y = ${value('fA')}x + ${value('fB')}`:'y = mx + c');return}const m=value('fA'),c=value('fB'),x=value('fN'),y=m*x+c;
 let s='<defs><pattern id="factoryFloor" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="#e8e2eb" fill="none"/></pattern></defs><rect width="840" height="440" fill="url(#factoryFloor)"/>';
 s+=`<g class="machine-conveyor"><rect x="35" y="240" width="770" height="56" rx="28" fill="#4f5363"/><path class="machine-belt" d="M60 253H780 M60 283H780" stroke="#b9bfca" stroke-width="6" stroke-dashoffset="${-progress*480}"/>`;
 for(let bx=65;bx<=785;bx+=40)s+=`<circle cx="${bx}" cy="269" r="9" fill="#252c3b" stroke="#8e96a7" stroke-width="3"/>`;
 const px=70+700*progress,stage=px<300?0:px<570?1:2,v=stage===0?x:stage===1?m*x:y,tiles=Math.abs(v),columns=Math.min(10,Math.max(1,Math.ceil(Math.sqrt(tiles)))),rows=Math.ceil(tiles/columns),size=12,hiddenOutput=stage===2&&!revealed();
 s+=`<g class="machine-products" transform="translate(${px-columns*size/2} ${235-rows*size})">`;for(let i=0;i<tiles&&!hiddenOutput;i++)s+=`<rect class="machine-unit" x="${i%columns*size}" y="${Math.floor(i/columns)*size}" width="10" height="10" fill="${stage===0?C.blue:stage===1?C.purple:C.teal}" stroke="white"><title>1 unit</title></rect>`;s+='</g>';
 // Paint the opaque machine fronts last so products travel inside them.
 for(const [bx,title,col]of [[230,'× '+m,C.purple],[500,'+ '+c,C.teal]]){s+=`<g class="machine-front"><rect x="${bx}" y="85" width="140" height="180" rx="12" fill="${col}" stroke="#3e334d" stroke-width="4"/><rect x="${bx+15}" y="100" width="110" height="56" rx="5" fill="#f5f1f9"/>`+txt(bx+70,138,title,30,col)+`<circle cx="${bx+35}" cy="214" r="12" fill="#eac36a"/><path d="M${bx+85} 201h30m-30 10h30m-30 10h30" stroke="#fff9" stroke-width="4"/></g>`}
 s+=txt(px,65,hiddenOutput?'?':v+' units',18)+txt(100,330,'Input x = '+x,19,C.blue)+txt(720,330,progress===1&&revealed()?'Output y = '+y:'Output y = ?',19,C.teal)+txt(420,390,stage===0?'Input travels to the multiplier':stage===1?`${x} × ${m} = ${m*x}`:`${m*x} + ${c} = ${revealed()?y:'?'}`,22)+'</g>';
 svg(s,'Two-stage function machine conveyor with tiles multiplied then added');formula($('fRule').checked?`y = ${m}x + ${c}`:'y = mx + c · reveal the rule to show m and c');legend([['Input tiles',C.blue],['Multiply by m',C.purple],['Add c',C.teal]]);note('Run the line to follow one input through multiplication, then addition. Pause to discuss a stage. Every small square represents one unit, including after multiplication and addition. Simple view keeps the original boxes.');};
};

const powersBefore=labs.powers.setup;
labs.powers.setup=function(){powersBefore();addControls(slider('cubeLayers','Visible cube layers',4,1,12,1));const base=update;update=()=>{base();const cube=$('fMode').value==='cube';showControl('cubeLayers',cube);if(!cube)return;const n=value('fBase');$('cubeLayers').max=n;if(changedControl==='fBase')set('cubeLayers',n);set('cubeLayers',Math.min(n,Number($('cubeLayers').value)));const layers=value('cubeLayers'),unit=Math.min(25,260/(n*1.6)),P=(x,y,z)=>[420+(x-y)*unit*.86,245+(x+y)*unit*.43-z*unit],face=(ps,color)=>`<polygon points="${ps.map(p=>P(...p).join(',')).join(' ')}" fill="${color}" stroke="#fff" stroke-width=".7"/>`;let s='';for(let z=0;z<layers;z++)for(let x=0;x<n;x++)for(let y=0;y<n;y++){if(y===n-1)s+=face([[x,y+1,z],[x+1,y+1,z],[x+1,y+1,z+1],[x,y+1,z+1]],'#8460aa');if(x===n-1)s+=face([[x+1,y,z],[x+1,y+1,z],[x+1,y+1,z+1],[x+1,y,z+1]],'#4b938c');if(z===layers-1)s+=face([[x,y,z+1],[x+1,y,z+1],[x+1,y+1,z+1],[x,y+1,z+1]],'#b6ded2')}
 // Fixed position and scale while peeling layers.
 s+=txt(420,40,`${n} × ${n} × ${n} unit cubes`,24)+txt(420,420,`${layers} of ${n} layers visible · ${n*n*layers} cubes`,20);svg(s,'Isometric MAB-style cube with unit divisions on three faces');formula(`${n}³ = ${n} × ${n} × ${n}`);note('Each small block is one unit cube. Peel back the layers to see n² cubes in each of n layers. Hidden internal cubes count towards the volume.');};};

labs.area.setup=function(){
 controls(select('fShape','Shape',[['rectangle','Rectangle'],['triangle','Right triangle'],['parallelogram','Parallelogram'],['trapezium','Trapezium'],['circle','Circle'],['composite','L-shaped composite'],['free','Build with unit squares']])+slider('fWidth','Width / base / radius',8,1,20,1)+slider('fHeight','Perpendicular height',5,1,12,1)+slider('topWidth','Top base / cut-out width',4,1,19,1)+slider('cutHeight','Cut-out height',2,1,11,1)+slider('slant','Horizontal lean',2,0,6,.25)+check('fGrid','Show unit grid',true)+check('fBoundary','Highlight perimeter',true)+check('decompose','Show decomposition',true)+btn('clearArea','Clear unit squares'));
 $('controls').insertAdjacentHTML('beforeend','<input type="hidden" id="areaCells" value="3,3;4,3;5,3;3,4;4,4;3,5">');let cells=new Set();$('clearArea').onclick=()=>{$('areaCells').value='';run()};
 update=()=>{cells=new Set($('areaCells').value.split(';').filter(k=>/^([0-9]|1[0-4]),([0-9]|1[01])$/.test(k)));const kind=$('fShape').value,w=value('fWidth'),h=value('fHeight'),t=value('topWidth'),cut=value('cutHeight'),lean=value('slant'),free=kind==='free',circle=kind==='circle';showControl('fGrid',!circle&&!free);for(const id of ['fWidth','fHeight'])showControl(id,!free&&(id==='fWidth'||!circle));showControl('topWidth',['trapezium','composite'].includes(kind));showControl('cutHeight',kind==='composite');showControl('slant',kind==='parallelogram');showControl('decompose',['triangle','trapezium','composite'].includes(kind));$('clearArea').hidden=!free;let area=0,perimeter=0,s='',rule='';
 if(free){const unit=28,ox=210,oy=40;for(let y=0;y<12;y++)for(let x=0;x<15;x++){const key=x+','+y,on=cells.has(key);s+=`<rect data-cell="${key}" x="${ox+x*unit}" y="${oy+y*unit}" width="${unit}" height="${unit}" fill="${on?'#b8ddd2':'#faf7fc'}" stroke="#ddd2e6" style="cursor:pointer"/>`;if(on){area++;for(const [dx,dy,edge]of [[-1,0,[[0,0],[0,1]]],[1,0,[[1,0],[1,1]]],[0,-1,[[0,0],[1,0]]],[0,1,[[0,1],[1,1]]]])if(!cells.has((x+dx)+','+(y+dy))){perimeter++;if($('fBoundary').checked)s+=path(edge.map(([a,b])=>[ox+(x+a)*unit,oy+(y+b)*unit]),C.red)}}}rule='Area = number of squares · perimeter = exposed unit edges';
 }else{if(kind==='composite'&&(t>=w||cut>=h))throw Error('Cut-out width and height must be smaller than the outside dimensions.');let pts;if(kind==='rectangle'){pts=[[0,0],[w,0],[w,h],[0,h]];area=w*h;perimeter=2*(w+h);rule='A = width × height; P = 2(width + height)'}else if(kind==='triangle'){pts=[[0,0],[w,0],[0,h]];area=w*h/2;perimeter=w+h+Math.hypot(w,h);rule='A = ½ × base × height; P = sum of the three sides'}else if(kind==='parallelogram'){pts=[[0,0],[w,0],[w+lean,h],[lean,h]];area=w*h;perimeter=2*(w+Math.hypot(lean,h));rule='A = base × perpendicular height'}else if(kind==='trapezium'){pts=[[0,0],[w,0],[t,h],[0,h]];area=(w+t)*h/2;perimeter=w+t+h+Math.hypot(w-t,h);rule='A = ½ × (parallel sides added) × height'}else if(kind==='composite'){pts=[[0,0],[w,0],[w,h-cut],[w-t,h-cut],[w-t,h],[0,h]];area=w*h-t*cut;perimeter=2*(w+h);rule='A = outer rectangle − cut-out rectangle'}else{area=Math.PI*w*w;perimeter=2*Math.PI*w;rule='A = πr²; C = 2πr'}
 const shapeWidth=circle?2*w:Math.max(...pts.map(p=>p[0])),unit=Math.min(560/shapeWidth,280/(circle?2*w:h)),X=x=>170+x*unit,Y=y=>355-y*unit;
 if(circle)s=`<circle cx="420" cy="210" r="${w*unit}" fill="#b8ddd2" stroke="${$('fBoundary').checked?C.red:C.teal}" stroke-width="3"/>`+path([[420,210],[420+w*unit,210]],C.purple)+txt(420+w*unit/2,195,'r = '+w,18);
 else{s=`<defs><clipPath id="builderClip"><polygon points="${pts.map(([x,y])=>[X(x),Y(y)].join(',')).join(' ')}"/></clipPath></defs><polygon points="${pts.map(([x,y])=>[X(x),Y(y)].join(',')).join(' ')}" fill="#b8ddd2" stroke="${$('fBoundary').checked?C.red:C.teal}" stroke-width="3"/>`;if($('fGrid').checked){let grid='';for(let x=0;x<=shapeWidth;x++)grid+=`M${X(x)} ${Y(0)}V${Y(h)}`;for(let y=0;y<=h;y++)grid+=`M${X(0)} ${Y(y)}H${X(shapeWidth)}`;s+=`<path d="${grid}" clip-path="url(#builderClip)" stroke="#07847755" fill="none"/>`}pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],len=Math.hypot(q[0]-p[0],q[1]-p[1]);s+=txt((X(p[0])+X(q[0]))/2+((p[0]===q[0])?-20:0),(Y(p[1])+Y(q[1]))/2+(p[1]===q[1]?22:-12),fmt(len,2),16,C.red)});if($('decompose').checked&&kind==='triangle')s+=path([[X(w),Y(0)],[X(w),Y(h)],[X(0),Y(h)]],C.purple);if($('decompose').checked&&kind==='composite')s+=path([[X(w-t),Y(0)],[X(w-t),Y(h)]],C.purple);if($('decompose').checked&&kind==='trapezium')s+=path([[X(Math.min(w,t)),Y(0)],[X(Math.min(w,t)),Y(h)]],C.purple);if(kind==='parallelogram')s+=path([[X(lean),Y(0)],[X(lean),Y(h)]],C.purple)+txt(X(lean)+25,Y(h/2),'h = '+h,17);}
 }
 svg(s,'Perimeter and area model with dimensions and optional decomposition');formula(rule);results([['Area',fmt(area,3)+' square units'],['Perimeter',fmt(perimeter,3)+' units']]);legend([['Area',C.teal],['Boundary',C.red],['Height / decomposition',C.purple]]);note(free?'Click squares to add or remove them. Shared edges are internal and do not count towards the perimeter. Holes and separate islands are included.':'All dimensions share one scale. Area uses perpendicular height; perimeter adds edge lengths. Try shapes with equal area but different perimeters.');table(['Shape','Area','Perimeter'],[[kind,area,perimeter]]);
 };
 $('viz').onclick=e=>{const key=e.target.closest('[data-cell]')?.dataset.cell;if(!key)return;if(cells.has(key))cells.delete(key);else cells.add(key);$('areaCells').value=[...cells].join(';');run()};
};

const projectBefore=labs.projects.setup;
labs.projects.setup=function(){projectBefore();$('projectTime').step='any';addControls(btn('projectPlay','Play')+btn('projectRewind','Rewind')+slider('projectSpeed','Playback speed (time units / second)',1,.25,4,.25));const base=update;let playing=false,last=0,frameId=null;
 let clock=0;const frame=now=>{if(current!=='projects'||!playing){playing=false;return}if(last){clock=Math.min(Number($('projectTime').max),clock+(now-last)/1000*Number($('projectSpeed').value));set('projectTime',clock)}last=now;run();if(Number($('projectTime').value)>=Number($('projectTime').max)){playing=false;$('projectPlay').textContent='Replay';return}frameId=requestAnimationFrame(frame)};
 $('projectPlay').onclick=()=>{playing=!playing;if(playing){if(Number($('projectTime').value)>=Number($('projectTime').max))set('projectTime',0);clock=Number($('projectTime').value);last=0;frameId=requestAnimationFrame(frame)}else cancelAnimationFrame(frameId);$('projectPlay').textContent=playing?'Pause':'Play'};$('projectRewind').onclick=()=>{playing=false;cancelAnimationFrame(frameId);set('projectTime',0);$('projectPlay').textContent='Play';run()};
 update=()=>{base();const time=Number($('projectTime').value),root=$('viz').querySelector('svg'),rows=exportRows.slice(1),nodes=[...root.querySelectorAll('rect')];rows.forEach((r,i)=>{const node=nodes[i];if(!node||time<r[2]||time>=r[3])return;const x=Number(node.getAttribute('x')),y=Number(node.getAttribute('y')),w=Number(node.getAttribute('width')),f=(time-r[2])/r[1];root.insertAdjacentHTML('beforeend',`<path d="M${x+6} ${y+54}h${(w-12)*f}" stroke="${C.teal}" stroke-width="3"/><circle cx="${x+6+(w-12)*f}" cy="${y+54}" r="4" fill="${C.teal}"/>`)});formula('Project time: '+fmt(time,2)+' · Play / pause to follow the schedule');note('Highlighted tasks are currently active. A dot crosses each active task over its actual duration; all parallel tasks advance together. All prerequisites must finish before a task starts.');};
};

// IANA names and date-aware offsets; map boundaries are an independent geographic layer.
let zoneMap=null,zonePoints=null,landMap=null,mapPromise=null;const zoneCanonical=z=>{try{return new Intl.DateTimeFormat('en',{timeZone:z}).resolvedOptions().timeZone}catch{return z}},zoneLookup=(z,ids)=>ids.find(id=>id===z)||ids.find(id=>zoneCanonical(id)===zoneCanonical(z));
const zoneNames=[...new Set(['UTC','Australia/Perth','Australia/Sydney',...(Intl.supportedValuesOf?Intl.supportedValuesOf('timeZone'):[]),...Array.from({length:27},(_,i)=>'Etc/GMT'+(i-14===0?'':i-14>0?'+'+(i-14):i-14))])].sort();
const partsAt=(ms,zone)=>Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(ms)).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
const asUTC=p=>Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second||0);
const offsetAt=(ms,zone)=>(asUTC(partsAt(ms,zone))-Math.floor(ms/1000)*1000)/60000;
const utcFromLocal=(text,zone,occurrence='earlier')=>{const wall=Date.parse(text+'Z');if(!Number.isFinite(wall))throw Error('Enter a departure date and time.');const offsets=[...new Set([-36,0,36].map(h=>offsetAt(wall+h*3600000,zone)))],matches=offsets.map(o=>wall-o*60000).filter(ms=>asUTC(partsAt(ms,zone))===wall).sort((a,b)=>a-b);if(!matches.length)throw Error('This local time does not exist because clocks move forward. Choose another departure time.');return{ms:matches[occurrence==='later'?matches.length-1:0],ambiguous:matches.length>1}};
const offsetLabel=n=>'UTC'+(n<0?'−':'+')+Math.floor(Math.abs(n)/60)+(Math.abs(n)%60?':'+String(Math.abs(n)%60).padStart(2,'0'):'');
const zoneHoverLabel=(zone,ms)=>{try{const label=offsetLabel(offsetAt(ms,zone));return zone.replaceAll('_',' ')+' · '+label+' / '+label.replace('UTC','GMT')+' (at departure)'}catch{return zone.replaceAll('_',' ')+' · offset unavailable'}};
// Discrete cartographic palette: no misleading gradients or dataset-order colours.
// Nine deliberately contrasted hues repeat with distinct tone groups, giving
// every whole-hour UTC offset from -12 to +14 its own mapped shade.
// Non-hour offsets receive a separate variation of the preceding hour's shade.
const timeZoneMapFill=minutes=>{
 if(!Number.isFinite(minutes))return '#e9eef1';
 const hour=Math.floor(minutes/60),index=Math.max(0,Math.min(26,hour+12));
 const hues=[206,139,37,278,12,178,94,329,244];
 const tier=Math.floor(index/9),fraction=Math.round(minutes-hour*60);
 const h=(hues[index%9]+(fraction?11+fraction/3:0))%360;
 const saturation=[38,42,44][tier]+(fraction?4:0);
 const lightness=[80,85,77][tier]-(fraction?5:0);
 return `hsl(${Math.round(h)} ${saturation}% ${lightness}%)`;
};
// City search is local: no typed query is sent to a third-party service.
const cityCountry=new Intl.DisplayNames(['en'],{type:'region'}),cityKey=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),cityLabel=r=>[r[0],r[2],cityCountry.of(r[1])].filter(Boolean).join(', ');
let cityRows=[['Perth','AU','Western Australia','Australia/Perth',115.8614,-31.9522,2384371],['Sydney','AU','New South Wales','Australia/Sydney',151.2073,-33.8678,5638830]],cityPromise=null,cityReady=false;
const cityMatch=text=>{const key=cityKey(text.trim()),exact=cityRows.find(r=>cityKey(cityLabel(r))===key);if(exact)return exact;const names=cityRows.filter(r=>cityKey(r[0])===key);if(names.length===1)return names[0];const z=zoneNames.find(z=>cityKey(z)===key);return z?[z.split('/').at(-1).replaceAll('_',' '),'','',z,null,null]:null};
const citySuggestions=id=>{const field=$(id),terms=cityKey(field.value.trim()).split(/\s+/).filter(Boolean),matches=cityRows.filter(r=>terms.every(t=>cityKey(cityLabel(r)).includes(t))).slice(0,20),zones=zoneNames.filter(z=>terms.every(t=>cityKey(z.replaceAll('_',' ')).includes(t))).slice(0,5);$(id+'Options').innerHTML=matches.map(r=>`<option value="${esc(cityLabel(r))}"></option>`).join('')+zones.map(z=>`<option value="${esc(z)}"></option>`).join('')};
const cityField=(id,label,initial)=>`<div><label for="${id}">${label}</label><input id="${id}" list="${id}Options" autocomplete="off" placeholder="Type a city, e.g. Mandurah" value="${initial}"><datalist id="${id}Options"></datalist></div>`;
labs.timezones.setup=function(){
 controls('<input type="hidden" id="zoneFrom" value="Australia/Perth"><input type="hidden" id="zoneTo" value="Australia/Sydney">'+cityField('cityFrom','Departure city','Perth, Western Australia, Australia')+cityField('cityTo','Destination city','Sydney, New South Wales, Australia')+`<div><label for="zoneDate">Local departure date and time</label><input type="datetime-local" id="zoneDate" value="${new Date().toISOString().slice(0,10)}T09:00"></div>`+select('zoneOccurrence','When the clock repeats this time',[['earlier','First occurrence'],['later','Second occurrence']])+pair(input('journeyHours','Journey hours',4,0,720,1),input('journeyMinutes','Journey minutes',0,0,59,1))+select('zoneView','Map',[['simple','Simple UTC bands'],['real','Real time-zone boundaries']])+select('zoneColours','Map colours',[['focus','Highlight selected time zones'],['all','Show all UTC offsets']])+check('zone12','12-hour clock',true));for(const id of ['cityFrom','cityTo']){$(id).oninput=()=>citySuggestions(id);citySuggestions(id)}
 $('controls').restoreState=(items=[])=>{for(const [zone,city]of [['zoneFrom','cityFrom'],['zoneTo','cityTo']]){const saved=items.find(r=>r[0]===zone);if(saved&&!items.some(r=>r[0]===city))$(city).value=saved[1]}for(const id of ['cityFrom','cityTo'])citySuggestions(id)};
 if(!cityPromise)cityPromise=fetch('assets/cities.json').then(r=>{if(!r.ok)throw Error('City database unavailable');return r.json()}).then(rows=>{cityRows=rows;cityReady=true;if(current==='timezones'){for(const id of ['cityFrom','cityTo'])citySuggestions(id);run()}}).catch(()=>{cityPromise=null;if(current==='timezones')note('City search could not load. Perth, Sydney and IANA time-zone names remain available. Reload to retry.')});

 if(!mapPromise){mapPromise=Promise.all(['timezones.geojson','world-land.geojson','zone-points.json'].map(f=>fetch('assets/'+f).then(r=>{if(!r.ok)throw Error('Map unavailable');return r.json()}))).then(([zones,land,points])=>{zoneMap=zones;landMap=land;zonePoints=points;for(const z of Object.keys(points)){try{new Intl.DateTimeFormat('en',{timeZone:z});if(!zoneNames.includes(z))zoneNames.push(z)}catch{}}zoneNames.sort();if(current==='timezones'){for(const id of ['cityFrom','cityTo'])citySuggestions(id);run()}}).catch(()=>{mapPromise=null;if(current==='timezones')note('The map could not load. Time calculations still work; reload to retry the geographic map.')});}
 update=()=>{const origin=cityMatch($('cityFrom').value),destination=cityMatch($('cityTo').value);if(!origin||!destination)throw Error(cityReady?'Choose a matching city from the suggestions, including its region and country.':'Loading the city database…');$('zoneFrom').value=origin[3];$('zoneTo').value=destination[3];const from=origin[3],to=destination[3],{ms,ambiguous}=utcFromLocal($('zoneDate').value,from,$('zoneOccurrence').value),duration=value('journeyHours')*60+value('journeyMinutes'),arrival=ms+duration*60000,fo=offsetAt(ms,from),toStart=offsetAt(ms,to),toEnd=offsetAt(arrival,to),real=$('zoneView').value==='real',time=(t,z)=>new Intl.DateTimeFormat('en-AU',{timeZone:z,day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:$('zone12').checked}).format(new Date(t)),P=([lon,lat])=>[30+(lon+180)/360*780,65+(90-lat)/180*390];showControl('zoneOccurrence',ambiguous);showControl('zoneColours',real);
 const focusColours=$('zoneColours').value!=='all';
 // The normal view is a true OpenStreetMap tile map, with OSM-derived
 // Timezone Boundary Builder polygons aligned to Leaflet geographic coords.
 // Keep the old SVG as a fallback if a CDN/script cannot load.
 const osmAvailable=!!(window.TimeZoneOSM&&window.TimeZoneOSM.available());
 if(osmAvailable){
  const fallbackPoint=z=>zonePoints?.[zoneLookup(z,Object.keys(zonePoints))]||null;
  window.TimeZoneOSM.render({
   container:$('viz'),mode:real?'real':'simple',colourMode:$('zoneColours').value,
   zoneMap,zonePoints,from,to,fromCity:origin,toCity:destination,ms,
   offsetAt,offsetLabel,zoneCanonical,zoneLookup,timeZoneMapFill,fallbackPoint
  });
  $('viz').style.height='auto';
 }else{
 let s='<rect x="30" y="65" width="780" height="390" fill="#eef6fa" rx="4"/>';
 const geometry=(geom)=>{const polys=geom.type==='Polygon'?[geom.coordinates]:geom.coordinates;return polys.map(poly=>poly.map(ring=>'M'+ring.map(p=>P(p).map(n=>n.toFixed(1)).join(',')).join('L')+'Z').join('')).join('')};
 if(!real){
  // Each 15-degree band is a separate, legible colour category.
  for(let i=-12;i<=12;i++){
   const x=Math.max(30,30+(i+11.5)*32.5),width=(Math.abs(i)===12?16.25:32.5);
   const label=offsetLabel(i*60)+' / '+offsetLabel(i*60).replace('UTC','GMT')+' · approximate 15° band';
   s+=`<rect data-zone-label="${esc(label)}" x="${x}" y="65" width="${width}" height="390" fill="${timeZoneMapFill(i*60)}" stroke="#ffffff" stroke-width="1.1"><title>${esc(label)}</title></rect>`;
   s+=txt(x+width/2,475,(i>=0?'+':'')+i,10);
  }
  // The world silhouette makes the longitude bands understandable rather
  // than presenting a large, context-free wall of coloured stripes.
  if(landMap){
   s+='<g pointer-events="none">';
   for(const f of landMap.features)s+=`<path d="${geometry(f.geometry)}" fill="#ffffff" fill-opacity=".16" stroke="#536c79" stroke-opacity=".65" stroke-width=".7" fill-rule="evenodd"/>`;
   s+='</g>';
  }
 }
 if(real){
  // Geographic zone shading is deliberately restricted to the populated world.
  // The broad, simplified Antarctic station polygons otherwise create a
  // misleading, brightly striped band across the bottom of the map.
  const antarcticY=P([0,-60])[1];
  s+=`<defs><clipPath id="tz-mainland-clip"><rect x="30" y="65" width="780" height="${antarcticY-65}"/></clipPath></defs>`;
  if(landMap)for(const f of landMap.features)s+=`<path pointer-events="none" d="${geometry(f.geometry)}" fill="#e4ebef" stroke="#a9bac5" stroke-width=".55" fill-rule="evenodd"/>`;
  if(zoneMap){
   const startZone=zoneCanonical(from),endZone=zoneCanonical(to),sameZone=startZone===endZone;
   let basePaths='',highlightPaths='';
   for(const f of zoneMap.features){
    const id=f.properties.tzid,zone=zoneCanonical(id),isStart=zone===startZone,isEnd=zone===endZone,selected=isStart||isEnd;
    let offset=NaN;
    try{offset=offsetAt(ms,id)}catch{}
    const label=Number.isFinite(offset)?zone.replaceAll('_',' ')+' · '+offsetLabel(offset)+' / '+offsetLabel(offset).replace('UTC','GMT')+' (at departure)':zoneHoverLabel(id,ms);
    // Focus mode is intentionally restrained: neutral geography with only
    // the two chosen IANA regions coloured. The optional full comparison mode
    // retains the exact same discrete offset colour for matching UTC offsets.
    const offsetFill=timeZoneMapFill(offset);
    const chosenFill=sameZone?'#bfe2de':isStart?'#d5c0eb':'#f3c6cb';
    const chosenStroke=sameZone?C.teal:isStart?C.purple:C.red;
    const fill=focusColours?(selected?chosenFill:'#e5ecef'):offsetFill;
    const stroke=selected?chosenStroke:focusColours?'#d1dce1':fill;
    const shape=`<path data-zone-label="${esc(label)}" d="${geometry(f.geometry)}" fill="${fill}" stroke="${stroke}" stroke-width="${selected?2.15:focusColours?.32:.5}" fill-rule="evenodd"><title>${esc(label)}</title></path>`;
    if(selected)highlightPaths+=shape;else basePaths+=shape;
   }
   // Fill colours identify offsets; separate coastline outlines keep the
   // map recognisable without drawing busy seams between same-offset zones.
   s+=`<g clip-path="url(#tz-mainland-clip)">${basePaths}</g>`;
   if(landMap){s+='<g clip-path="url(#tz-mainland-clip)" pointer-events="none">';for(const f of landMap.features)s+=`<path d="${geometry(f.geometry)}" fill="none" stroke="#8ca2ae" stroke-width=".75" fill-rule="evenodd"/>`;s+='</g>';}
   s+=`<g clip-path="url(#tz-mainland-clip)">${highlightPaths}</g>`;
  }
  // Keep Antarctica on the map, but neutral: these are station-based time
  // zones, not an explanatory 15° band of coloured jurisdictions.
  s+=`<rect pointer-events="none" x="30" y="${antarcticY}" width="780" height="${455-antarcticY}" fill="#eef6fa" fill-opacity=".82"/>`;
  s+=`<defs><clipPath id="tz-polar-clip"><rect x="30" y="${antarcticY}" width="780" height="${455-antarcticY}"/></clipPath></defs>`;
  if(landMap){s+='<g clip-path="url(#tz-polar-clip)" pointer-events="none">';for(const f of landMap.features)s+=`<path d="${geometry(f.geometry)}" fill="#e3e9ec" stroke="#b7c5cc" stroke-width=".55" fill-rule="evenodd"/>`;s+='</g>';}

 } if(real)for(let i=-12;i<=12;i+=4)s+=txt(30+(i+12)*32.5,478,(i*15)+'°',10);
 const position=(z,o)=>zonePoints?.[zoneLookup(z,Object.keys(zonePoints))]||[Math.max(-179,Math.min(179,o/4)),0],
 A=P(origin[4]===null?position(from,fo):[origin[4],origin[5]]),
 B=P(destination[4]===null?position(to,toStart):[destination[4],destination[5]]);
 const sharedZone=zoneCanonical(from)===zoneCanonical(to);
 const fromColour=sharedZone?C.teal:C.purple,toColour=sharedZone?C.teal:C.red;
 if(origin!==destination)s+=`<path d="M${A} Q${(A[0]+B[0])/2} ${Math.max(40,Math.min(A[1],B[1])-65)} ${B}" fill="none" stroke="${C.gold}" stroke-opacity=".85" stroke-width="2.5" marker-end="url(#arrow)"/>`;
 for(const [p,z,col]of [[A,origin[0],fromColour],[B,destination[0],toColour]])
 s+=`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${col}" stroke="white" stroke-width="2"/><text class="map-marker" x="${Math.max(90,Math.min(750,p[0]))}" y="${p[1]+19}" text-anchor="middle" font-size="12" fill="${col}" stroke="white" stroke-width="3" paint-order="stroke">${esc(z.split('/').at(-1).replaceAll('_',' '))}</text>`;
 s+=txt(420,35,real?'Geographic time-zone boundaries':'Simplified 15° UTC bands',19);
 // The key explains the selected places directly. There is deliberately
 // no gradient legend: time zones are a stepped classification.
 s+='<g aria-label="Selected time zones">';
 s+=`<circle cx="190" cy="501" r="6" fill="${fromColour}" stroke="white" stroke-width="1.5"/>`;
 s+=txt(305,506,`Departure · ${offsetLabel(fo)}`,15);
 s+=`<circle cx="512" cy="501" r="6" fill="${toColour}" stroke="white" stroke-width="1.5"/>`;
 s+=txt(636,506,`Destination · ${offsetLabel(toStart)}`,15);
 s+='</g>';
 s+=txt(420,545,real?(focusColours?'Selected geographic time zones highlighted · Other regions muted · Hover for UTC offsets.':'Same UTC offset = same colour at departure · Hover for UTC offsets.'):'Each 15° band represents an approximate UTC hour · Actual borders vary.',12);
 svg(s,'World time-zone map and journey');
 const mapSvg=$('viz').querySelector('svg');mapSvg.setAttribute('viewBox','0 0 840 560');mapSvg.style.height='auto';mapSvg.insertAdjacentHTML('beforeend','<g id="zoneTooltip" pointer-events="none" visibility="hidden"><rect rx="5" height="28" fill="#2e193d"/><text x="9" y="19" font-size="13" fill="white"></text></g>');const tip=mapSvg.querySelector('#zoneTooltip'),tipText=tip.querySelector('text'),tipBox=tip.querySelector('rect');mapSvg.onpointermove=e=>{const label=e.target.closest('[data-zone-label]')?.getAttribute('data-zone-label');if(!label){tip.setAttribute('visibility','hidden');return}tipText.textContent=label;const width=Math.min(820,tipText.getComputedTextLength()+18),point=mapSvg.createSVGPoint();point.x=e.clientX;point.y=e.clientY;const p=point.matrixTransform(mapSvg.getScreenCTM().inverse());tipBox.setAttribute('width',width);tip.setAttribute('transform',`translate(${Math.max(10,Math.min(830-width,p.x+12))},${Math.max(5,p.y-36)})`);tip.setAttribute('visibility','visible')};mapSvg.onpointerleave=()=>tip.setAttribute('visibility','hidden');$('viz').style.height='auto';
 }
 formula('Arrival = departure instant + journey duration, shown in destination local time');results([['Departure',time(ms,from)],['Destination at departure',time(ms,to)],['Arrival',time(arrival,to)],['Departure offset',offsetLabel(fo)],['Destination arrival offset',offsetLabel(toEnd)]]);note((ambiguous?'This time occurs twice when clocks move back; your selected occurrence is used. ':'')+'Daylight saving is calculated for the chosen date using your browser’s IANA time-zone data. '+(osmAvailable?'The interactive OpenStreetMap basemap shows actual roads and place geometry. Time-zone overlays use OpenStreetMap-derived boundaries. Pan or zoom to explore. ':'The OpenStreetMap map library could not load; a schematic SVG fallback is displayed. Reload when online to use the interactive map. ')+'Simple 15° bands are approximations, not legal time-zone boundaries. '+(toStart!==toEnd?'The destination changes its UTC offset during this journey. ':''));$('note').insertAdjacentHTML('beforeend','<br>City database: <a style="color:#68418a" href="https://www.geonames.org/">GeoNames</a> (CC BY) · <a style="color:#68418a" href="https://github.com/evansiroky/timezone-boundary-builder">Timezone Boundary Builder / © OpenStreetMap contributors</a> · <a style="color:#68418a" href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a> · Basemap: <a style="color:#68418a" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.');table(['Event','Local date and time','UTC offset'],[['Departure',time(ms,from),offsetLabel(fo)],['Destination at departure',time(ms,to),offsetLabel(toStart)],['Arrival',time(arrival,to),offsetLabel(toEnd)]]);
 };
};

// Format displayed powers everywhere, including legacy formula and help text.
const originalRun=run;
run=function(){originalRun();for(const root of [$('formula'),$('note'),$('results'),$('legend'),$('table'),$('controls'),$('viz')]){if(!root)continue;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;while(node=walker.nextNode()){if(node.parentElement?.closest('script,style,textarea'))continue;if(node.textContent.includes('^'))node.textContent=pretty(node.textContent)}}};
$('activity').innerHTML=Object.entries(activityGroups).map(([topic,ids])=>`<optgroup label="${topic}">${ids.map(id=>`<option value="${id}">${labs[id].title}</option>`).join('')}</optgroup>`).join('');
if(location.hash==='#juniorstats')history.replaceState(null,'','#statistics');
launch(location.hash.slice(1));
})();
