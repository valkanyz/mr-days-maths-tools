/* Foundation activities. All models run locally; no external dependencies. */
const Foundation = {
 roundDecimal(a,dp){return Math.round(Math.round(a*1000)/10**(3-dp))/10**dp},
 percent(amount,p,mode){const part=amount*p/100;return {part,total:mode==='increase'?amount+part:mode==='decrease'?amount-part:part}},
 transform([x,y],kind,a,b){switch(kind){case 'translate':return[x+a,y+b];case 'reflectX':return[x,-y];case 'reflectY':return[-x,y];case 'reflectD':return[y,x];case 'rotate':return a===90?[-y,x]:a===180?[-x,-y]:[y,-x];case 'dilate':return[a*x,a*y]}},
 area(kind,w,h){return {area:kind==='triangle'?w*h/2:w*h,perimeter:kind==='triangle'?w+h+Math.hypot(w,h):2*(w+h)}},
 stats(a){const sorted=[...a].sort((a,b)=>a-b),sum=a.reduce((s,v)=>s+v,0),n=a.length,counts=new Map;for(const v of a)counts.set(v,(counts.get(v)||0)+1);const max=Math.max(...counts.values());return {sorted,sum,mean:sum/n,median:n%2?sorted[(n-1)/2]:(sorted[n/2-1]+sorted[n/2])/2,modes:max===1?[]:[...counts].filter(p=>p[1]===max).map(p=>p[0]).sort((a,b)=>a-b),range:sorted[n-1]-sorted[0],counts}},
 time(start,from,to,duration){return start+(to-from)*60+duration},
 clock(minutes,h12){const day=Math.floor(minutes/1440),m=((minutes%1440)+1440)%1440,h=Math.floor(m/60),mi=String(m%60).padStart(2,'0');return {day,text:h12?`${h%12||12}:${mi} ${h<12?'am':'pm'}`:`${String(h).padStart(2,'0')}:${mi}`}},
 decimals(a,b,op){if(op==='divide'&&b===0)throw Error('Choose a non-zero divisor.');return op==='add'?a+b:op==='subtract'?a-b:op==='multiply'?a*b:a/b}
};
(function(){
const colours=['#8050b4','#078477','#d24452','#287caf','#b57618'];
const text=(x,y,t,size=18,c='#50315f',anchor='middle')=>{const lines=[''],limit=Math.floor(750/(size*.54));if(x===420&&y>=300){for(const word of String(t).split(' ')){if(lines.at(-1).length+word.length>limit)lines.push('');lines[lines.length-1]+=(lines.at(-1)?' ':'')+word}}else lines[0]=String(t);return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${c}">${lines.map((l,i)=>`<tspan x="${x}" dy="${i?size+3:0}">${esc(l)}</tspan>`).join('')}</text>`};
const rect=(x,y,w,h,c,opacity=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}" opacity="${opacity}"/>`;
const stepsHTML=()=>`<div class="section wide"><div class="actions"><button id="fPrev">← Previous</button><button id="fNext">Next step →</button></div><p id="fStep" style="font-size:12px;margin-bottom:0"></p></div>`;
function stepper(){let step=0;let last='';$('fPrev').onclick=()=>{step=Math.max(0,step-1);run()};$('fNext').onclick=()=>{step++;run()};return (list,key)=>{if(last!==key){step=0;last=key}step=Math.min(step,list.length-1);$('fPrev').disabled=step===0;$('fNext').disabled=step===list.length-1;$('fStep').textContent=`Step ${step+1} of ${list.length}`;return {step,s:list[step]}}}
function work(message){$('note').textContent=message}
function register(id,title,group,setup){addLab(id,title,'YEARS 7–8 · FOUNDATIONS',setup);labs[id].subtitle='Build understanding, one step at a time.';activityGroups[group].push(id)}
function integerTicks(a,b,max=12){const d=Math.max(1,Math.ceil((b-a)/max)),first=Math.ceil(a/d)*d;return Array.from({length:Math.max(0,Math.floor((b-first)/d)+1)},(_,i)=>first+i*d)}
register('percentages','Percentages Lab','Number & finance',()=>{
 controls(select('fMode','Explore',[['part','Percentage of an amount'],['increase','Percentage increase'],['decrease','Percentage decrease']])+input('fAmount','Original amount',80,0,100000,.01)+slider('fPercent','Percentage',25,0,100,1)+check('fGrid','Show amount tiles',true)+stepsHTML());const next=stepper();let percentageDragging=false;
 update=()=>{const a=value('fAmount'),p=value('fPercent'),mode=$('fMode').value,r=Foundation.percent(a,p,mode),reveal=$('reveal').checked;
 const host=$('viz');
 $('fGrid').closest('label').lastChild.textContent=mode==='part'?'Show amount tiles':'Show hundred square';
 if(mode==='part'){
  const model=PercentageAmount.plan(a,p),st=next(PercentageAmount.steps(model),[a,p,mode].join());
  const teaching=!!window.MathsUX?.teaching;
  host.style.height='clamp(500px,72dvh,780px)';
  svg(PercentageAmount.render(model,{tiles:$('fGrid').checked,reveal,teaching,step:st.step}),'The whole amount, percentage number line and selected amount tiles');
  host.querySelector('svg').setAttribute('viewBox','0 0 840 630');
  host.style.touchAction='none';
  const setPercentage=event=>{
   const root=host.querySelector('svg'),point=root.createSVGPoint();
   point.x=event.clientX;point.y=event.clientY;
   const position=point.matrixTransform(root.getScreenCTM().inverse());
   const percent=Math.max(0,Math.min(100,Math.round((position.x-60)/720*100)));
   if(Number($('fPercent').value)===percent)return;
   $('fPercent').value=String(percent);
   $('fPercentval').textContent=$('fPercent').value;
   run();
  };
  host.onpointerdown=event=>{
   if(!event.target.closest('[data-percentage-drag]'))return;
   event.preventDefault();percentageDragging=true;host.setPointerCapture(event.pointerId);setPercentage(event);
  };
  host.onpointermove=event=>{if(percentageDragging)setPercentage(event);};
  host.onpointerup=host.onpointercancel=()=>{percentageDragging=false;};
  host.onkeydown=event=>{
   if(!event.target.closest('[data-percentage-drag]'))return;
   const movement={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[event.key];
   if(movement===undefined&&event.key!=='Home'&&event.key!=='End')return;
   event.preventDefault();
   $('fPercent').value=String(event.key==='Home'?0:event.key==='End'?100:Math.max(0,Math.min(100,p+movement)));
   $('fPercentval').textContent=$('fPercent').value;
   run();host.querySelector('[data-percentage-drag]').focus({preventScroll:true});
  };
  const finalVisible=reveal&&(!teaching||st.step===4);
  const calculation=finalVisible?' = '+fmt(model.part,4):' = ?';
  $('formula').innerHTML='<math><mtext>'+p+'% of '+fmt(a)+'</mtext><mo>=</mo><mfrac><mn>'+p+'</mn><mn>100</mn></mfrac><mo>×</mo><mn>'+a+'</mn><mtext>'+calculation+'</mtext></math>';
  results([['Percentage amount',finalVisible?fmt(model.part,4):'?'],['10% of the whole',!teaching||st.step>=1?fmt(model.ten,4):'?'],['1% of the whole',!teaching||st.step>=2?fmt(model.one,4):'?']]);
  legend([[model.tens+'% portion',C.purple],[model.ones+'% portion',C.teal]]);
  work(reveal?st.s:'Use the whole amount and the benchmarks to predict the selected amount.');
  table(['Original','Percentage','10% value','1% value','Percentage amount'],[[a,p,model.ten,model.one,model.part]]);
  return;
 }
 percentageDragging=false;
 host.onpointerdown=host.onpointermove=host.onpointerup=host.onpointercancel=host.onkeydown=null;
 host.style.height='';host.style.touchAction='auto';
 const seq=[`The whole amount is ${fmt(a)}. This is 100%.`,`1% = ${fmt(a)} ÷ 100 = ${fmt(a/100,4)}.`,`${p}% = ${fmt(a/100,4)} × ${p} = ${fmt(r.part,4)}.`];if(mode!=='part')seq.push(`${fmt(a)} ${mode==='increase'?'+':'−'} ${fmt(r.part,4)} = ${fmt(r.total,4)}.`);const st=next(seq,[a,p,mode].join());
 let s=text(420,35,`${p}% ${mode==='part'?'of':mode==='increase'?'increase on':'decrease from'} ${fmt(a)}`,23);
 if($('fGrid').checked){for(let i=0;i<100;i++)s+=rect(65+(i%10)*22,72+Math.floor(i/10)*22,20,20,i<(window.MathsUX?.teaching?(st.step===0?0:st.step===1?1:p):p)?C.teal:'#e8dfee');s+=text(174,320,'Each square = 1%',15)}
 const bx=$('fGrid').checked?335:80,bw=$('fGrid').checked?430:680,max=mode==='increase'?2:1,unit=bw/max,by=135,displayP=window.MathsUX?.teaching?(st.step===0?0:st.step===1?1:p):p;
 s+=rect(bx,by,unit,65,'#e8dfee')+rect(bx,by,unit*(window.MathsUX?.teaching?(st.step===0?0:st.step===1?1:p):p)/100,65,C.teal)+text(bx+unit/2,by-15,'Original amount = 100%',16)+text(bx+unit*displayP/200,by+95,`${displayP}%`,16,C.teal);
 if(mode==='increase'&&(!window.MathsUX?.teaching||st.step===3))s+=rect(bx+unit+2,by,unit*p/100,65,C.gold)+text(bx+unit+unit*p/200,by-15,`+ ${p}%`,16,C.gold);
 if(mode==='decrease'&&(!window.MathsUX?.teaching||st.step===3))s+=`<path d="M${bx} ${by+10}L${bx+unit*p/100} ${by+55} M${bx} ${by+55}L${bx+unit*p/100} ${by+10}" stroke="${C.red}" stroke-width="3"/>`;
 s+=text(420,380,reveal?st.s:'Predict the amount, then reveal.',18);svg(s,'Percentage represented by a hundred square and bar model');$('formula').innerHTML=`<math><mrow><mtext>${p}% = </mtext><mfrac><mn>${p}</mn><mn>100</mn></mfrac><mtext> = ${fmt(p/100,2)}</mtext></mrow></math>`;results([['Percentage amount',fmt(r.part,4)],['Result',fmt(r.total,4)],['Multiplier',fmt(mode==='increase'?1+p/100:mode==='decrease'?1-p/100:p/100,2)]]);work('Use Next step to connect 100%, 1% and the percentage amount.');table(['Original','Percentage','Percentage amount','Result'],[[a,p,r.part,r.total]]);
 };
});
register('decimals','Decimal Lab','Number & finance',()=>{
 const modes=[['place','Place value'],['compare','Compare'],['calculate','Calculate'],['powers','Powers of ten']];
 const modeButtons='<div class="actions decimal-modes" role="group" aria-label="Decimal Lab mode"><input id="fMode" type="hidden" value="place">'
  +modes.map(([id,label])=>'<button type="button" id="decimal-'+id+'" aria-pressed="'+(id==='place')+'">'+label+'</button>').join('')+'</div>';
 controls(modeButtons+input('fA','First number',2.35,0,1e12)+input('fB','Second number',2.4,0,1e12)
  +select('fOp','Operation',[['add','Add'],['subtract','Subtract'],['multiply','Multiply'],['divide','Divide']])
  +select('fRound','Round to',Array.from({length:13},(_,i)=>[String(i),i===0?'Whole number':i+' decimal place'+(i===1?'':'s')]))
  +select('fPowerOp','Operation',[['divide','Divide'],['multiply','Multiply']])
  +slider('fPower','Power of ten',3,0,12,1)
  +select('fNotation','Notation',[['index','Index form'],['ordinary','Ordinary number']])+stepsHTML());
 const next=stepper();
 for(const [id]of modes)$('decimal-'+id).onclick=()=>{$('fMode').value=id;run();};
 update=()=>{
  const mode=$('fMode').value,powers=mode==='powers',reveal=$('reveal').checked;
  for(const [id]of modes)$('decimal-'+id).setAttribute('aria-pressed',String(mode===id));
  showControl('fB',mode==='compare'||mode==='calculate');
  showControl('fOp',mode==='calculate');showControl('fRound',mode==='place');
  for(const id of ['fPowerOp','fPower','fNotation'])showControl(id,powers);
  const a=DecimalModel.parse($('fA').value);
  const b=mode==='compare'||mode==='calculate'?DecimalModel.parse($('fB').value):null;
  const operation=$(powers?'fPowerOp':'fOp').value,places=value('fPower'),notation=$('fNotation').value,dp=Number($('fRound').value);
  const plan=DecimalModel.build({mode,a,b,operation,places,notation,dp});
  const st=next(plan.steps.map(step=>step.message),[mode,$('fA').value,b&&$('fB').value,operation,places,dp].join());
  const frame=reveal?plan.steps[st.step]:{rows:[{label:'First number',value:a},...(b?[{label:'Second number',value:b}]:[])]};
  const diagram=DecimalDiagram.render(plan,frame,!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const host=$('viz');
  host.style.height='auto';host.style.overflow='auto';
  svg(diagram.svg,'Place-value columns showing the current decimal operation step');
  const picture=host.querySelector('svg');
  picture.setAttribute('viewBox','0 0 '+diagram.width+' '+diagram.height);
  picture.style.minWidth=Math.min(diagram.width,Math.max(640,diagram.width*.8))+'px';
  picture.style.height='auto';
  const answer=DecimalModel.display(plan.result,mode!=='place');
  const final=reveal&&st.step===plan.steps.length-1;
  formula(plan.title+(final&&mode!=='compare'?(plan.approximate?' ≈ ':' = ')+answer:''));
  results(mode==='compare'?[['Comparison',final?DecimalModel.format(a)+' '+plan.comparison+' '+DecimalModel.format(b):'?'],['Difference',final?answer:'?']]
   :[[mode==='place'?'Rounded value':'Answer',final?(plan.approximate?'≈ ':'')+answer:'?']]);
  work(reveal?st.s:'Predict the result, then reveal the working.');
  table(['Step','Working'],plan.steps.slice(0,st.step+1).map((step,i)=>[i+1,step.message]));
 };
});
register('powers','Powers & Roots Lab','Number & finance',()=>{
 controls(select('fMode','Explore',[['square','Square numbers'],['cube','Cube numbers'],['power','Powers'],['root','Square roots']])+slider('fBase','Base / side length',4,1,12,1)+slider('fExp','Exponent',3,0,6,1)+input('fRad','Number under the root',20,0,144,1)+stepsHTML());const next=stepper();
 update=()=>{const mode=$('fMode').value,b=value('fBase'),e=mode==='square'?2:mode==='cube'?3:value('fExp'),n=value('fRad'),root=mode==='root',answer=root?Math.sqrt(n):b**e,reveal=$('reveal').checked;showControl('fBase',!root);showControl('fExp',mode==='power');showControl('fRad',root);const symbol=root?`√${n}`:`${b}${String(e).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')}`;
 const lo=Math.floor(Math.sqrt(n)),hi=Math.ceil(Math.sqrt(n));const messages=root?[`Find the square numbers around ${n}.`,`${lo}² = ${lo*lo}; ${hi}² = ${hi*hi}.`,`${symbol} ${lo===hi?'=':'≈'} ${fmt(answer,4)}.`]:[`${symbol} means ${e===0?'the zeroth power':e+' factors of '+b}.`,e===0?'Any non-zero number to the power zero is 1.':Array(e).fill(b).join(' × '),`${symbol} = ${fmt(answer)}.`];const st=next(messages,[mode,b,e,n].join());let s='';
 if(mode==='square'||root){const side=root?Math.max(1,hi):b,size=Math.min(26,265/side),x=420-side*size/2,y=65;for(let i=0;i<side*side;i++)s+=rect(x+i%side*size,y+Math.floor(i/side)*size,size-2,size-2,root&&i>=n?'#eee3f5':C.teal);s+=text(420,365,root?`${n} unit squares`:`${b} rows × ${b} columns`,19)}
 else if(mode==='cube'){const size=Math.min(15,170/b),gap=b*size+16;for(let k=0;k<(window.MathsUX?.teaching&&st.step===0?1:b);k++){const col=k%4,row=Math.floor(k/4),x=40+col*195,y=35+row*110;for(let i=0;i<b*b;i++)s+=rect(x+i%b*(90/b),y+Math.floor(i/b)*(90/b),90/b-1,90/b-1,colours[k%5]);s+=text(x+45,y+105,`Layer ${k+1}`,12)}}
 else {const factor=e===0?'1':Array(e).fill(b).join(' × ');s=text(420,140,symbol,65,C.purple)+text(420,235,factor,32,C.teal)}
 s+=text(420,415,reveal?st.s:'Predict, then reveal.',18);svg(s,'Square arrays, cube layers or repeated multiplication');formula(symbol);results([[root?'Square root':'Value',fmt(answer,4)],...(root?[['Lower square',lo*lo],['Upper square',hi*hi]]:[])]);work(root?'A square root is the non-negative side length of a square with this area.':'An exponent counts factors, not repeated addition. Cube mode shows every square layer.');table(['Expression','Value'],[[symbol,answer]]);
 };
});
register('patterns','Patterns & Function Machines','Algebra & calculus',()=>{
 controls(select('fMode','Model',[['pattern','Growing tile pattern'],['machine','Function machine']])+slider('fA','Multiply by / tiles added each term',3,1,8,1)+slider('fB','Then add / fixed tiles',2,0,10,1)+slider('fN','Term number / input',4,1,12,1)+check('fRule','Show rule',false)+stepsHTML());const next=stepper();
 update=()=>{const a=value('fA'),b=value('fB'),n=value('fN'),machine=$('fMode').value==='machine',ans=a*n+b,reveal=$('reveal').checked,st=next([`Start with ${n}.`,`Multiply: ${n} × ${a} = ${n*a}.`,`Add ${b}: ${n*a} + ${b} = ${ans}.`],[a,b,n,machine].join());let s='';
 if(machine){const boxes=[[55,130,`Input ${n}`,C.blue],[315,130,`× ${a}`,C.purple],[575,130,`+ ${b}`,C.teal]];boxes.forEach(([x,y,t,c],i)=>{if(window.MathsUX?.teaching&&i>st.step)return;s+=rect(x,y,190,100,c,.13)+text(x+95,y+60,t,26,c);if(i<2)s+=`<path d="M${x+200} 180h55" stroke="#8b729c" stroke-width="3" marker-end="url(#arrow)"/>`});s+=text(420,300,reveal&&st.step===2?`Output ${ans}`:'Output ?',30,C.red)}
 else {for(let k=1;k<=4;k++){const term=Math.max(1,n-3)+k-1,x=40+(k-1)*198,size=14;s+=text(x+83,40,`Term ${term}`,18);for(let j=0;j<a*term+b;j++){const fixed=j>=a*term;s+=rect(x+(j%10)*16,65+Math.floor(j/10)*18,size,size,fixed?C.gold:C.teal)}s+=text(x+80,300,reveal?`${a*term+b} tiles`:'? tiles',18)}legend([['Growing tiles',C.teal],['Fixed tiles',C.gold]])}
 s+=text(420,380,reveal?st.s:'Predict the next output, then reveal.',18);svg(s,'Growing tile pattern or two-stage function machine');formula($('fRule').checked?`Output = ${a} × input + ${b}     •     tₙ = ${a}n + ${b}`:'Look for what changes and what stays the same.');results([['Input / term',n],['Output / tiles',ans],['Increase each term',a]]);work('Change the input to compare terms. The gold tiles stay fixed; the other tiles grow in equal groups.');table(['Input / term','Output'],Array.from({length:12},(_,i)=>[i+1,a*(i+1)+b]));
 };
});
register('transformations','Coordinates & Transformations','Geometry & trigonometry',()=>{
 let drag=-1;let pts=[[-3,-1],[-1,-1],[-2,2]];controls(select('fShape','Object',[['triangle','Triangle'],['point','Point']])+select('fTransform','Transformation',[['translate','Translation'],['reflectX','Reflect in x-axis'],['reflectY','Reflect in y-axis'],['reflectD','Reflect in y = x'],['rotate','Rotation about origin'],['dilate','Enlargement from origin']])+pair(input('fDX','Horizontal move',4,-10,10,1),input('fDY','Vertical move',2,-10,10,1))+select('fAngle','Anticlockwise rotation',[['90','90°'],['180','180°'],['270','270°']])+slider('fScale','Scale factor',2,.5,3,.5)+select('fVertex','Edit vertex',[['0','A'],['1','B'],['2','C']])+pair(input('fX','Vertex x',-3,-10,10,1),input('fY','Vertex y',-1,-10,10,1))+check('fImage','Show transformed image',true)+check('fLabels','Show coordinates',true));let editing=0;
 $('fVertex').onchange=()=>{editing=Number($('fVertex').value);$('fX').value=pts[editing][0];$('fY').value=pts[editing][1];run()};
 update=()=>{pts[editing]=[value('fX'),value('fY')];const kind=$('fTransform').value,isPoint=$('fShape').value==='point',source=isPoint?[pts[0]]:pts,a=kind==='rotate'?Number($('fAngle').value):kind==='dilate'?value('fScale'):value('fDX'),b=value('fDY'),dest=source.map(p=>Foundation.transform(p,kind,a,b)),all=source.concat(dest),r=Math.max(5,...all.flat().map(Math.abs))+1;
 for(const id of ['fDX','fDY'])showControl(id,kind==='translate');showControl('fAngle',kind==='rotate');showControl('fScale',kind==='dilate');showControl('fVertex',!isPoint);if(isPoint&&editing!==0){editing=0;$('fVertex').value=0;$('fX').value=pts[0][0];$('fY').value=pts[0][1]}
 const g=chart(-r*2.06,r*2.06,-r,r,'x','y',true,{x:integerTicks(-2*r,2*r),y:integerTicks(-r,r)});let s=g.s;const draw=(ps,c,prime)=>{let out='';if(ps.length>1)out+=`<polygon points="${ps.map(p=>g.X(p[0])+','+g.Y(p[1])).join(' ')}" fill="${c}" fill-opacity=".15" stroke="${c}" stroke-width="2"/>`;ps.forEach((p,i)=>{out+=point(g,...p,c,8)+text(g.X(p[0])+12,g.Y(p[1])-13,`${'ABC'[i]}${prime?'′':''}${$('fLabels').checked?' ('+p.join(', ')+')':''}`,13,c,'start');if(!prime)out+=`<circle data-vertex="${i}" cx="${g.X(p[0])}" cy="${g.Y(p[1])}" r="16" fill="transparent" style="cursor:grab"/>`});return out};
 s+=draw(source,C.purple,false);if($('fImage').checked&&$('reveal').checked)s+=draw(dest,C.teal,true);if(kind==='reflectD')s+=line(g,[-r,-r],[r,r],C.gold,'5 5');svg(s,'Equal-scale Cartesian plane with draggable original vertices and transformed image');legend([['Original',C.purple],['Image',C.teal]]);formula({translate:`(x, y) → (x ${a<0?'−':'+'} ${Math.abs(a)}, y ${b<0?'−':'+'} ${Math.abs(b)})`,reflectX:'(x, y) → (x, −y)',reflectY:'(x, y) → (−x, y)',reflectD:'(x, y) → (y, x)',rotate:`Rotate ${a}° anticlockwise about (0, 0)`,dilate:`(x, y) → (${a}x, ${a}y)`}[kind]);results([['Transformation',$('fTransform').selectedOptions[0].text],['Vertices',source.length]]);work('Drag a purple vertex; it snaps to whole coordinates. You can also edit its coordinates using the controls.');table(['Vertex','Original x','Original y','Image x','Image y'],source.map((p,i)=>['ABC'[i],...p,...dest[i]]));
 const v=$('viz');v.onpointerdown=e=>{const target=e.target.closest('[data-vertex]');if(!target)return;drag=Number(target.dataset.vertex);v.setPointerCapture(e.pointerId);e.preventDefault()};v.onpointermove=e=>{if(drag<0)return;const root=v.querySelector('svg'),p=root.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(root.getScreenCTM().inverse()),x=Math.max(-10,Math.min(10,Math.round(g.xmin+(q.x-60)/750*(g.xmax-g.xmin)))),y=Math.max(-10,Math.min(10,Math.round(g.ymin+(390-q.y)/365*(g.ymax-g.ymin))));pts[drag]=[x,y];editing=drag;$('fVertex').value=drag;$('fX').value=x;$('fY').value=y;const held=drag;update();drag=held};v.onpointerup=v.onpointercancel=()=>{drag=-1};v.style.touchAction='none';
 };
});
register('area','Perimeter & Area Builder','Geometry & trigonometry',()=>{
 controls(select('fShape','Shape',[['rectangle','Rectangle'],['triangle','Right triangle']])+slider('fWidth','Width / base',8,1,20,1)+slider('fHeight','Height',5,1,12,1)+check('fGrid','Show square units',true)+check('fBoundary','Highlight perimeter',true)+stepsHTML());const next=stepper();
 update=()=>{const kind=$('fShape').value,w=value('fWidth'),h=value('fHeight'),r=Foundation.area(kind,w,h),reveal=$('reveal').checked,tri=kind==='triangle',st=next(tri?[`Imagine a ${w} × ${h} rectangle.`,`Its area is ${w} × ${h} = ${w*h} square units.`,`The triangle is half: ${w*h} ÷ 2 = ${r.area} square units.`]:[`Count ${w} square units across.`,`There are ${h} rows of ${w} squares.`,`Area = ${w} × ${h} = ${r.area} square units.`],[kind,w,h].join());const unit=Math.min(600/w,270/h),x=420-w*unit/2,y=75;
 let s='';if(tri)s+=rect(x,y,w*unit,h*unit,window.MathsUX?.teaching&&st.step<2?'#c8e8df':'#eee4f6');const polygon=tri?`${x},${y+h*unit} ${x+w*unit},${y+h*unit} ${x},${y}`:`${x},${y} ${x+w*unit},${y} ${x+w*unit},${y+h*unit} ${x},${y+h*unit}`;
 s+=`<defs><clipPath id="fAreaClip"><polygon points="${polygon}"/></clipPath></defs><polygon points="${polygon}" fill="${C.teal}" fill-opacity="${window.MathsUX?.teaching&&tri&&st.step<2?0:.25}"/>`;
 if($('fGrid').checked){let grid='';for(let i=0;i<=w;i++)grid+=`M${x+i*unit} ${y}v${h*unit}`;for(let j=0;j<=h;j++)grid+=`M${x} ${y+j*unit}h${w*unit}`;s+=`<path d="${grid}" clip-path="url(#fAreaClip)" stroke="${C.teal}" stroke-opacity=".5" fill="none"/>`}
 s+=`<polygon points="${polygon}" fill="none" stroke="${$('fBoundary').checked?C.red:C.teal}" stroke-width="4"/>`+text(420,y+h*unit+24,`${w} units`,17)+text(x-12,y+h*unit/2,`${h}`,17,C.purple,'end');if(tri&&reveal)s+=text(x+w*unit/2+35,y+h*unit/2-15,`${fmt(Math.hypot(w,h))} units`,15,C.red);s+=text(420,415,reveal?st.s:'Compare the area and the boundary.',18);svg(s,'Shape drawn on an equal-scale unit grid');formula(tri?'Area = ½ × base × height':'Area = width × height');results([['Area',fmt(r.area)+' square units'],['Perimeter',fmt(r.perimeter)+' units']]);legend([['Area inside',C.teal],['Perimeter boundary',C.red]]);work('Area counts square units inside; perimeter measures the distance around the boundary.');table(['Shape','Base','Height','Area','Perimeter'],[[kind,w,h,r.area,r.perimeter]]);
 };
});
register('timezones','Time & Time Zones','Number & finance',()=>{
 const zones=[['8','Perth · UTC+8'],['9.5','Adelaide / Darwin · UTC+9:30'],['10','Brisbane / Sydney · UTC+10'],['0','London · UTC+0'],['9','Tokyo · UTC+9'],['-5','New York · UTC−5'],['12','Auckland · UTC+12'],['5.5','New Delhi · UTC+5:30']];
 controls(select('fFrom','Departure / source zone',zones)+select('fTo','Arrival / destination zone',[zones[2],...zones.filter((_,i)=>i!==2)])+pair(check('fDSTFrom','Source: add 1 hour for daylight saving'),check('fDSTTo','Destination: add 1 hour for daylight saving'))+`<div><label for="fTime">Departure time</label><input type="time" id="fTime" value="21:30"></div>`+pair(input('fHours','Journey hours',4,0,168,1),input('fMins','Journey minutes',0,0,59,1))+check('f12','12-hour clock',true)+stepsHTML());const next=stepper();
 update=()=>{const raw=$('fTime').value;if(!/^\d\d:\d\d$/.test(raw))throw Error('Enter a departure time.');const [h,m]=raw.split(':').map(Number),start=h*60+m,from=Number($('fFrom').value)+Number($('fDSTFrom').checked),to=Number($('fTo').value)+Number($('fDSTTo').checked),duration=value('fHours')*60+value('fMins'),local=Foundation.time(start,from,to,0),arrival=Foundation.time(start,from,to,duration),h12=$('f12').checked,clock=t=>Foundation.clock(t,h12),day=t=>{const d=clock(t).day;return d===0?'Same day':d===1?'Next day':d===-1?'Previous day':`${Math.abs(d)} days ${d>0?'later':'earlier'}`},reveal=$('reveal').checked;
 const seq=[`Source: UTC${from<0?'':'+'}${from}; destination: UTC${to<0?'':'+'}${to}.`,`Destination is ${Math.abs(to-from)} hours ${to>=from?'ahead':'behind'}. At departure: ${clock(local).text} (${day(local)}).`,`Add ${Math.floor(duration/60)} h ${duration%60} min. Arrival: ${clock(arrival).text} (${day(arrival)}).`],st=next(seq,[raw,from,to,duration,h12].join());let s='';const times=[start,local,arrival],titles=['Departure','Same instant at destination','Arrival at destination'];times.forEach((t,i)=>{const cx=145+i*275,cy=185,R=78,mins=((t%1440)+1440)%1440,ha=(mins/60%12)*Math.PI/6,ma=(mins%60)*Math.PI/30;s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#faf7fc" stroke="${colours[i]}" stroke-width="4"/>`;for(let k=1;k<=12;k++)s+=text(cx+61*Math.sin(k*Math.PI/6),cy-61*Math.cos(k*Math.PI/6)+5,k,13);if(i===0||(reveal&&(!window.MathsUX?.teaching||i<=st.step)))s+=`<path d="M${cx} ${cy}l${38*Math.sin(ha)} ${-38*Math.cos(ha)} M${cx} ${cy}l${55*Math.sin(ma)} ${-55*Math.cos(ma)}" stroke="${colours[i]}" stroke-width="4" stroke-linecap="round"/>`+text(cx,300,clock(t).text,24,colours[i])+text(cx,329,day(t),15);else s+=text(cx,195,'?',35);s+=text(cx,65,titles[i],15)});s+=text(420,395,reveal?st.s:'Predict the destination time.',15);svg(s,'Three clocks comparing departure, simultaneous destination time and arrival');formula('Destination time = source time + time-zone difference + journey duration');results([['Time difference',`${to-from} h`],['Arrival',clock(arrival).text],['Arrival day',day(arrival)]]);work('Zones show standard UTC offsets. Daylight-saving boxes add one hour manually; this model does not infer dates or local daylight-saving rules.');table(['Event','Time','Day offset'],times.map((t,i)=>[titles[i],clock(t).text,clock(t).day]));
 };
});
register('juniorstats','Junior Statistics Lab','Statistics & probability',()=>{
 controls(`<div class="wide"><label for="fData">Whole-number data (0–99)</label><textarea id="fData" rows="4">4, 5, 5, 6, 7, 7, 8, 9, 12</textarea></div>`+select('fDisplay','Display',[['dots','Dot plot'],['stem','Stem-and-leaf plot']])+check('fOutlier','Add an extra value')+input('fExtra','Extra value',40,0,99,1)+stepsHTML());const next=stepper();
 update=()=>{const raw=$('fData').value.trim();if(!raw)throw Error('Enter at least one whole number.');const base=raw.split(/[\s,;]+/).map(Number);if(base.length>100||base.some(v=>!Number.isInteger(v)||v<0||v>99))throw Error('Use up to 100 whole numbers from 0 to 99.');showControl('fExtra',$('fOutlier').checked);const a=$('fOutlier').checked?[...base,value('fExtra')]:base,S=Foundation.stats(a),B=Foundation.stats(base),reveal=$('reveal').checked,mode=$('fDisplay').value,mid=Math.floor(a.length/2),st=next([`Order the ${a.length} values from smallest to largest.`,`Mean: total ${S.sum} ÷ ${a.length} = ${fmt(S.mean)}.`,`Median: ${a.length%2?'the middle value':'average the two middle values'} = ${S.median}.`,`Mode: ${S.modes.length?S.modes.join(', '):'no mode (all values occur once)'}. Range: ${S.sorted.at(-1)} − ${S.sorted[0]} = ${S.range}.`],[raw,$('fOutlier').checked,$('fExtra').value,mode].join());let s='';
 if(mode==='dots'){$('viz').style.height='';$('viz').style.minHeight='';const max=Math.max(...S.counts.values()),lo=Math.max(0,S.sorted[0]-1),hi=Math.min(100,S.sorted.at(-1)+1),g=chart(lo,hi,0,max+1,'Value','Frequency',false,{x:integerTicks(lo,hi),y:integerTicks(0,max+1,8)});s=g.s;for(const [v,c]of S.counts)for(let k=1;k<=c;k++)s+=point(g,v,k,C.teal,Math.max(2,Math.min(7,140/(max+1))));if(reveal&&st.step>=1)s+=`<path d="M${g.X(S.mean)} 25V390" stroke="${C.red}" stroke-width="2" stroke-dasharray="5 4"/>`;if(reveal&&st.step>=2)s+=`<path d="M${g.X(S.median)} 25V390" stroke="${C.gold}" stroke-width="3"/>`;svg(s,'Dot plot with whole-number frequency axis');legend([['Data',C.teal],['Mean',C.red],['Median',C.gold]])}
 else {const stems=Array.from({length:Math.floor(S.sorted.at(-1)/10)-Math.floor(S.sorted[0]/10)+1},(_,i)=>Math.floor(S.sorted[0]/10)+i);$('viz').style.height='auto';$('viz').style.minHeight='280px';$('viz').innerHTML=`<div style="padding:20px;overflow:auto"><div style="font-size:16px;margin-bottom:16px">Key: 2 | 4 means 24</div><table style="width:100%"><thead><tr><th>Stem (tens)</th><th>Leaves (ones)</th></tr></thead><tbody>${stems.map(stem=>`<tr><td style="width:110px;border-right:2px solid #8050b4;color:#8050b4;font-size:20px">${stem}</td><td style="white-space:normal;font:20px/1.8 monospace;letter-spacing:5px;color:#078477">${S.sorted.filter(v=>Math.floor(v/10)===stem).map(v=>v%10).join(' ')}</td></tr>`).join('')}</tbody></table></div>`;legend([])}
 formula(reveal?st.s:'Predict the averages, then reveal.');results([['Mean',fmt(S.mean)],['Median',S.median],['Mode',S.modes.length?S.modes.join(', '):'None'],['Range',S.range],...$('fOutlier').checked?[['Original mean',fmt(B.mean)],['Original median',B.median]]:[]]);work('Add an extra value to investigate how mean, median and range respond. The extra value is not automatically classified as an outlier.');table(['Ordered position','Value'],S.sorted.map((v,i)=>[i+1,v]));
 };
});
$('activity').innerHTML=Object.entries(activityGroups).map(([topic,ids])=>`<optgroup label="${topic}">${ids.map(id=>`<option value="${id}">${labs[id].title}</option>`).join('')}</optgroup>`).join('');
launch(location.hash.slice(1));
})();
