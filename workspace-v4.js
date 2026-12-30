const $=id=>document.getElementById(id),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M9 9a3 3 0 1 1 4 3q-1 .6-1 2M12 17h.01',file:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h5',paste:'M9 5H5v16h14V5h-4M9 3h6v4H9z',star:'M10 4Q9 12 2 13q7 1 8 9 1-8 8-9-7-1-8-9M19 2v6M16 5h6',lock:'M6 10h12v10H6zM8 10V7a4 4 0 1 1 8 0v3M12 14v2',plus:'M12 5v14M5 12h14',copy:'M8 8h12v13H8zM16 5V3H4v14h1',check:'M4 13l5 5L20 6',down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'}
function icon(k){return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
function btn(label,action,cls='',ic=''){return '<button class="'+cls+'" onclick="'+action+'">'+(ic?icon(ic):'')+esc(label)+'</button>'}
function art(i){return '<svg width="57" height="57" viewBox="0 0 64 64" fill="none" stroke="#243c39" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><rect width="64" height="64" rx="14" stroke="none" fill="'+['#ffefdc','#e2f1ff','#eee8ff'][i]+'"/>'+[
'<path fill="#ffdec1" d="M14 26h36v25H14z"/><path fill="#fff9e9" d="M19 34h13v12H19zm18 0h8v17h-8z"/><path fill="#ff9e66" d="M16 15h32l6 11q0 8-9 4-4 5-9 0-4 5-8 0-5 5-9 0-9 4-9-4z"/><path fill="#fffbdf" d="M23 15l-4 11v4q4 5 9 0v-4l1-11zm12 0 1 11v4q5 5 9 0v-4l-4-11z"/><path d="M11 51h42m-29-9 4-4"/>',
'<g transform="rotate(9 32 32)"><path fill="#86b9ee" d="M24 14q8 5 16 0l14 9-6 11-6-4v21H22V30l-6 4-6-11z"/><path d="M24 14c0 12 16 12 16 0M22 47h20M13 22l6 10m32-10-6 10"/><path fill="white" d="M32 29h7v6l-4 2-3-2z"/></g>',
'<g transform="rotate(-8 32 32)"><rect x="13" y="15" width="38" height="36" rx="5" fill="#fff"/><path fill="#b49bee" d="M13 26v-6q0-5 5-5h28q5 0 5 5v6z"/><path d="M22 11v9m20-9v9"/><path fill="#ba9ff8" d="m32 29 2.8 5.6 6.2 1-4.5 4.4 1 6-5.5-3-5.5 3 1-6-4.5-4.4 6.2-1z"/></g>'
][i]+'</svg>'}
let raw='',items=[],changes=[],historyLog=[],title='',step=0,filter='All',timer,marked=new Set(),newMsg='',approved=false
function notify(s){$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2900)}
function popup(h){$('modal').innerHTML=h;if(!$('modal').open)$('modal').showModal()}
function closePop(){$('modal').close()}
async function copy(s){try{await navigator.clipboard.writeText(s);notify('Copied to clipboard')}catch{popup('<h3>Copy this text</h3><textarea id=manual>'+esc(s)+'</textarea>'+btn('Close','closePop()'));$('manual').select()}}
function help(){popup('<h2>How BriefReady works</h2><p>1. Paste a short project request in English or choose a sample.</p><p>2. Check each finding against the original. Local rules recognise common features, dates and budgets, but can miss context. Add or edit details as needed.</p><p>3. Copy questions for your client, then record their answers. Use Scope changes for a later message.</p><p>4. Review the brief and choose Save as PDF in the print window.</p><small>Refreshing clears the brief. OpenAI receives project context only if you opt into cloud chat.</small><p>'+btn('Got it','closePop()','primary')+'</p>')}
function header(){ $('head').innerHTML='<div class=logo onclick="resetAsk()"><svg width="35" height="35" viewBox="0 0 36 36"><rect width="36" height="36" rx="10" fill="#006951"/><path d="M10 9h15m-15 6h9m-9 6h5" stroke="white" stroke-width="2.5" stroke-linecap="round"/><path d="m17 24 4 4 8-10" stroke="#a0f3bd" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>BriefReady</div><div class=row>'+btn('How it works','help()','ghost','help')+(raw?btn('New brief','resetAsk()','','plus'):'')+'</div>'}
function resetAsk(){if(raw)popup('<h2>Start a new brief?</h2><p>This clears the request, answers and changes in this tab.</p><div class=row>'+btn('Cancel','closePop()')+btn('Start fresh','closePop();home()','primary')+'</div>')}
function home(){
 if(typeof resetAssistant==='function')resetAssistant()
 raw='';header();document.body.className='home'
 $('app').innerHTML=`<div class=hero><svg class=plane width=142 height=108 viewBox="0 0 142 108" fill="none" stroke="#1c7461" stroke-width="1.6"><path stroke-dasharray="4 5" stroke-linecap="round" d="M2 87q50 12 62-12c14-30-25-22-10-4q14 17 42-22"/><path fill="#a8edd3" d="M65 28 130 8l-25 52-12-17-13 8 1-15z"/><path fill="white" d="M65 28 130 8 81 36Z"/><path d="M80 51 130 8 93 43"/></svg><h1>Turn vague requests into <span>clear briefs<svg height=13 viewBox="0 0 255 13" preserveAspectRatio="none"><path d="M2 10Q103 -5 253 8Q122 4 3 13Z" fill="#6bd5a6"/></svg></span></h1><p>Paste your client’s message to get an editable brief, a deliverables checklist and questions to send back.</p></div>
<div class=composer><div class=tools>${icon('file')}<label for=request class=wide>Client request</label>${btn('Clear','fillText("")'.replace('""',"''"),'ghost')}${btn('Paste','pasteText()','','paste')}</div>
<textarea id=request maxlength=6000 placeholder="Paste a client message, email or project request here…" oninput="count()"></textarea>
<div class="row between base"><small id=count>0 / 6,000</small>${btn('Analyse request','start()','primary','star')}</div></div>
<div class=sampleTitle>Try a sample project</div><div class=samples>${['Bakery website','Online clothing store','College event site'].map((s,i)=>'<button class=sample onclick="fillText(samples['+i+']);start()">'+art(i)+'<div><strong>'+s+'</strong><small>'+['Small business','E-commerce','Event registration'][i]+'</small></div></button>').join('')}</div><div class=privacy>${icon('lock')} Local analysis · Chat sharing is optional. Copy your work before refreshing.</div>`
}
function count(){if(typeof updateContext==='function')updateContext();$('count').textContent=$('request').value.length.toLocaleString('en-US')+' / 6,000'}
function fillText(s){$('request').value=s.slice(0,6000);count();$('request').focus()}
async function pasteText(){try{fillText(await navigator.clipboard.readText())}catch{$('request').focus();notify('Paste with Ctrl+V or your device’s paste menu.')}}
function start(){
 let s=$('request').value.trim();if(!s||!/[a-z]/i.test(s)){notify('Enter a project request or choose a sample.');$('request').focus();return}
 if(typeof syncAssistant==='function')syncAssistant(s);raw=s;delta='';previousMessage='';items=extract(s);changes=[];newMsg='';marked.clear();historyLog=[];approved=false;filter='All'
 title=['Bakery website','Online clothing store','College event site'][samples.indexOf(s)]||'Project brief'
 document.body.className='';header();go(0)}
function refresh(){items=items.filter(a=>a.status!=='Missing');items.push(...gaps(items))}
function pending(){return items.filter(openItem).sort((a,b)=>weight(b)-weight(a))}
function readiness(){
 const unresolved=changes.filter(c=>!c.done)
 const replaced=new Set(unresolved.map(c=>c.key))
 const base=items.filter(a=>!replaced.has(a.key))
 const points=base.reduce((v,a)=>v+weight(a),0)+unresolved.reduce((v,c)=>v+Math.max(4,weight(c)),0)
 const earned=base.reduce((v,a)=>v+(openItem(a)?0:weight(a)),0)
 const count=base.filter(openItem).length+unresolved.length
 return {earned,points,count,percent:count?Math.min(99,Math.round(100*earned/Math.max(1,points))):100}
}
function score(){return readiness().percent}
let delta='',previousMessage=''

function go(n){step=n;render();window.scrollTo(0,0)}
function render(){
 refresh();let sc=score();if(typeof updateContext==='function')updateContext()
 $('app').innerHTML=`<div class="row between noPrint"><div><h2>${esc(title)} ${btn('Rename','renameBrief()','ghost small')}</h2><small>Local rule analysis · Check each finding before sharing</small></div><div class=row><div class=ring style="background:conic-gradient(#008465 ${sc}%,#e0eae5 0)"><b>${sc}%</b></div><div><strong>Brief readiness</strong><br>${btn(readiness().count+' open · Why?','explain()','ghost small')}</div></div></div>
 <nav>${['Review','Client questions','Editable brief','Scope changes'].map((s,j)=>btn(s,'go('+[0,1,3,2][j]+')',step===[0,1,3,2][j]?'active':'ghost')).join('')}</nav>${[analysis,clarify,scope,brief][step]()}`
}
function renameBrief(){popup('<h3>Project title</h3><p><input id=projectTitle maxlength=100 value="'+esc(title)+'"></p>'+btn('Save','title=$(\'projectTitle\').value.trim()||title;approved=false;closePop();render()','primary'))}
function explain(){
 let r=readiness(),waiting=changes.filter(c=>!c.done)
 let rows=items.filter(a=>!waiting.some(c=>a.key===c.key)).map(a=>[a.key,openItem(a)?0:weight(a),weight(a)])
 for(let c of waiting)rows.unshift([c.key+' · scope decision',0,Math.max(4,weight(c))])
 popup('<h2>Brief readiness · '+r.percent+'%</h2><p>'+r.earned+' resolved points out of '+r.points+'. A pending change temporarily replaces the related decision. Resolving it restores the item’s usual weight. New dependencies may open more questions.</p><p>Suggestions earn no points. Exclusions count as decisions, never as tasks.</p>'+rows.map(([k,n,t])=>'<div class="row between">'+esc(k)+'<small>'+n+' / '+t+'</small></div>').join('')+btn('Close','closePop()'))
}
function badge(a){return '<span class="tag '+a.status+'">'+a.status+'</span>'}
function focusQuote(i){
 const a=items[i];if(!a)return
 const segments=[{pos:a.start,q:a.quote},...(a.more?[{pos:a.more.start,q:a.more.q}]:[])]
 let out='',last=0
 for(const m of segments){if(!m.q||m.pos==null)continue;out+=esc(raw.slice(last,m.pos))+'<mark class="'+a.status+'">'+esc(m.q)+'</mark>';last=m.pos+m.q.length}
 $('original').innerHTML=out+esc(raw.slice(last))
 $('traceinfo').textContent='Source for '+a.key
 if(innerWidth<=800)$('original').scrollIntoView({block:'center'})
 else $('original').querySelector('mark')?.scrollIntoView({block:'nearest'})
}
function tasks(){return items.filter(a=>a.task&&a.status==='Confirmed')}
function line(a){return a.key==='Project'?'Build '+(/^(website|app|store|mobile|site|landing page|project)\b/i.test(a.value)?'the ':'')+a.value:a.key==='Pages'?'Create '+a.value.replace(/^(one|single|1)-(page|screen)$/i,'one $2').replace(/^(?!one |1 |single )(.+)[- ](page|screen)$/i,'$1 $2s'):a.value===a.key?'Add '+a.value.toLowerCase():a.key+' · '+a.value}
function checklistView(){return tasks().map(a=>'<div class="row check"><label class=wide><input type=checkbox '+(marked.has(a.key)?'checked':'')+' onchange="toggleTask('+items.indexOf(a)+',this.checked)"> '+esc(line(a))+'</label>'+btn('Edit','edit('+items.indexOf(a)+')','small ghost noPrint')+'</div>').join('')||'<p class=muted>No confirmed deliverables yet.</p>'}
function analysis(){
 const labels=['All',...new Set(items.map(a=>a.status))]
 const visible=items.filter(a=>filter==='All'||a.status===filter)
 return `<div class=layout><div class="stack pin">
 <section class="box"><div class="row between"><h3>Original client request</h3>${btn('Edit request','editRequest()','small ghost')}</div><p class=source id=original>${esc(raw)}</p><small id=traceinfo>Choose a quote on a finding to highlight it here.</small></section>
 <section class="box hint"><div class="row between"><h3>Deliverables checklist</h3>${btn('Copy checklist','copy(checkText())','small','copy')}</div>${checklistView()}<div class="row actions">${btn('View editable brief','go(3)','primary')}${btn('Copy brief','copyBrief()','','copy')}</div></section>
 ${pending().length?`<section class=box><h3>Questions for the client</h3><ol>${pending().slice(0,5).map(a=>'<li>'+esc(ask(a))+'</li>').join('')}</ol><div class=row>${btn('Copy up to 5 questions','copy(questions())','','copy')}${btn('Record answers','go(1)','soft')}</div></section>`:''}
 </div>
 <section class=box><div class="row between"><h3>Requirement review</h3>${btn('Add detail','edit(-1)','small','plus')}</div><div class="row chips">${labels.map(l=>btn(l+' '+items.filter(a=>l==='All'||a.status===l).length,"filter='"+l+"';render()",filter===l?'active small':'small')).join('')}</div>
 ${visible.map(a=>{let i=items.indexOf(a);return `<article class=entry><div class="row between"><strong>${esc(a.key)}</strong>${badge(a)}</div>
 ${a.value&&a.value!==a.key?'<p>'+esc(a.value)+'</p>':''}
 ${a.quote&&a.source==='Original message'?'<button class=quote onclick="focusQuote('+i+')">“'+esc(a.quote)+'”'+(a.more?'<br>“'+esc(a.more.q)+'”':'')+'</button>':'<small>'+esc(a.source)+'</small>'}
 ${openItem(a)&&a.status!=='Conflict'?'<p class=muted>'+esc(ask(a))+'</p>':''}
 ${a.status==='Missing'?'<small>To be confirmed</small>':''}
 <div class=row>${btn(openItem(a)?'Record answer':'Edit detail','edit('+i+')','soft')}</div></article>`}).join('')}</section></div>`
}
function editRequest(){popup('<h2>Edit client request</h2><p>Reanalysing replaces this draft and its recorded replies.</p><textarea maxlength=6000 rows=8 id=request>'+esc(raw)+'</textarea><div class=row>'+btn('Cancel','closePop()')+btn('Reanalyse','if($(\'request\').value.trim()){start();closePop()}','primary')+'</div>')}
function form(i,modal=false){
 let a=items[i]||{key:'',value:'',status:'Suggested',task:true}
 return `<div class=stack>${i<0?'<input id=key maxlength=70 placeholder="Requirement name">':''}<textarea maxlength=1500 id=${modal?"m":""}answer aria-label="Answer" placeholder="Enter the client’s reply or your suggestion…">${esc(openItem(a)&&a.status!=='Suggested'?'':a.value)}</textarea>
 <label>Source or decision<select id=${modal?"m":""}decision>${Object.entries({Suggested:'My suggestion · unconfirmed',Unclear:'Still unclear',Confirmed:'Confirmed by client',Excluded:'Excluded by client','N/A':'Not applicable'}).map(([s,l])=>'<option value="'+s+'">'+l+'</option>').join('')}</select></label>
 <label><input type=checkbox id=${modal?"m":""}task ${a.task?'checked':''}> Include as a task if confirmed</label>
 <div class=row>${btn('Save detail','save('+i+')','primary','check')}${$('modal').open?'': ''}</div><small id=${modal?"m":""}error role=alert></small></div>`
}
function edit(i){let a=items[i];popup('<h2>'+esc(a?.key||'New detail')+'</h2><p>'+esc(a?ask(a):'Enter one detail at a time.')+'</p><p>'+esc(a?.value||a?.quote)+'</p>'+form(i,true)+btn('Cancel','closePop()','ghost'));if(a&&!openItem(a))$('mdecision').value=a.status}
function save(i){
 if(items[i]&&changes.some(c=>!c.done&&c.key===items[i].key)){closePop();go(2);notify('Resolve the related scope change here first.');return}
 const field=k=>$(($('modal').open?"m":"")+k)
 let old=items[i],key=old?.key||$('key').value.trim(),value=field('answer').value.trim(),status=field('decision').value
 if(!key||(!value&&!['Excluded','N/A'].includes(status))){field('error').textContent='Please fill in the detail.';return}
 if(i<0&&items.some(a=>a.key.toLowerCase()===key.toLowerCase())){field('error').textContent='This detail exists. Edit it in Review.';return}
 if(status==='Confirmed'&&/^(maybe|unsure|not sure|undecided|asap|later|i don[’']t know|not decided|to be confirmed|tbd)\W*$/i.test(value)){field('error').textContent='This is still unclear. Save as a suggestion instead.';return}
 if(status==='Confirmed'&&/^(no|none|no thanks|no .+|without .+)$/i.test(value)&&field('task').checked)status='Excluded'
 if(status==='Confirmed'&&field('task').checked&&/^yes[.!]?$/i.test(value)&&old&&features[key])value=key
 if(status==='Confirmed'&&['Budget','Launch'].includes(key)&&/^(no|none|yes)$/i.test(value)){field('error').textContent='Record a specific answer or mark it as unclear.';return}
 let a={...old,key,value:value||key,status,source:status==='Suggested'?'Developer suggestion':status==='Unclear'?'Unresolved reply':status==='N/A'?'Reviewer decision':'Client reply recorded by reviewer',task:field('task').checked}
 if(old)items[i]=a;else items.push(a)
 historyLog.push((old&&openItem(old)?ask(old)+' · ':'')+key+' · '+status+' · '+a.value);approved=false;marked.delete(key);filter='All';closePop();render();notify('Brief updated')
}
function questions(){return 'Hi! Before I prepare an estimate, could you confirm these details?\n\n'+pending().slice(0,5).map((a,i)=>i+1+'. '+ask(a)).join('\n')+'\n\nThank you!'}
function clarify(){
 let q=pending(),a=q[0],i=items.indexOf(a)
 return `<div class=layout><div class=stack><section class="box hint"><h3>Record a client reply</h3>${a?`<p>${badge(a)} ${esc(a.key)}</p><h2>${esc(ask(a))}</h2><p>${esc(a.value)}</p><p class=muted>${esc(fields[a.key]?.[1]||'This decision can change the work included in your estimate.')}</p>${form(i)}`:'<p>All current questions resolved.</p>'+btn('Review brief','go(3)','primary')}</section>
 <section class=box><h3>Activity history</h3>${historyLog.map(h=>'<p>'+esc(h)+'</p>').join('')||'<p>No replies yet.</p>'}</section></div>
 <div class=stack><section class=box><div class="row between"><h3>Questions to send</h3>${q.length?btn('Copy questions',"copy($('reply').value)",'','copy'):''}</div>${q.length?'<textarea aria-label="Questions to send" id=reply rows=13>'+esc(questions())+'</textarea>':'No remaining questions.'}</section><section class=box><h3>Open decisions</h3>${q.map(b=>'<div class="row between">'+esc(b.key)+btn('Record answer','edit('+items.indexOf(b)+')','small')+'</div>').join('')}</section></div></div>`
}
function compare(){
 const msg=$('msg').value.trim()
 if(!msg)return notify('Paste a follow-up first.')
 if(changes.some(c=>!c.done))return notify('Resolve or defer the current comparison first.')
 if(previousMessage===msg&&changes.length)return notify('This message has already been reviewed.')
 const before=score()
 newMsg=msg;previousMessage=msg
 let next=extract(msg)
 changes=next.filter(a=>a.key!=='Project'||!items.some(b=>b.key==='Project')||next.length===1).map(a=>{
 let old=items.find(b=>a.key===b.key&&b.status!=='Missing')
 let same=old&&old.value===a.value&&old.status===a.status
 let label=same?'Already recorded':a.status==='Conflict'?'Needs review':a.status==='Excluded'?'Removal or exclusion':!old?'New request':old.status==='Excluded'?'Previously excluded':'Possible change'
 return {...a,label,done:same?'Unchanged':'',before:old?old.status+' · '+old.value:'Not in the current scope'}
 })
 if(!changes.length)changes=[{key:'Other request',label:'Needs manual review',quote:msg,value:msg,before:'Check the original brief',task:false,status:'Unclear'}]
 approved=false;delta=before+'% → '+score()+'% after comparison';render()
}
function decide(i,s){
 let c=changes[i];if(!c||c.done)return
 let a=items.find(x=>x.key===c.key),before=score()
 if(s!=='Deferred'&&s!=='Rejected'){
 const obj={key:c.key,status:s,source:'Follow-up · '+c.quote,value:c.value,task:c.task}
 if(a)items[items.indexOf(a)]=obj;else items.push(obj)
 marked.delete(c.key)
 }
 c.done=s;approved=false;historyLog.push(c.key+' · '+c.before+' → '+s+' · '+c.quote);filter='All'
 refresh()
 delta=before+'% → '+score()+'% · '+c.key+' · '+s
 render();notify(delta)
}
function scope(){
 let left=changes.filter(c=>!c.done).length
 return `<div class=layout><section class=box><h2>Review a new message</h2><p>Check a follow-up against the current brief. Proposed work stays outside the checklist until confirmed.</p>
 <textarea id=msg aria-label="Client follow-up" ${left?'readonly':''} oninput="newMsg=this.value;if(typeof updateContext==='function')updateContext()" rows=5 maxlength=3000 placeholder="Can we also add customer login and a payment gateway?">${esc(newMsg)}</textarea>
 <div class=row>${left?btn('Defer remaining','deferAll()'):btn('Compare scope','compare()','primary')+btn('Use example',"$('msg').value=newMsg=$('msg').placeholder;updateContext()")}</div>
 <div class="box hint"><strong aria-live=polite>${esc(delta||'Readiness · '+score()+'%')}</strong><p>${left?left+' pending changes. Confirm only what the client agreed to.':'No scope decisions waiting.'}</p><small>Confirmation can reveal dependencies, such as a payment provider. Review open questions to raise readiness.</small></div>
 ${btn('See calculation','explain()','ghost')}${btn('Review brief','go(3)','ghost')}</section>
 <section class=box><h3>Scope comparison</h3>${changes.length?changes.map((c,i)=>`<div class=entry><b>${esc(c.key)}</b> <span class="tag Unclear">${c.label}</span><p>Before · ${esc(c.before)}</p><p>Now · ${esc(c.quote)}</p>${c.done?'<strong>'+esc(c.done)+'</strong>':'<div class=row>'+(c.status==='Conflict'?btn('Review as suggestion',"decide("+i+",'Suggested')"):btn(c.status==='Excluded'?'Confirm exclusion':'Client confirmed',"decide("+i+",'"+(c.status==='Excluded'?'Excluded':'Confirmed')+"')",'primary'))+btn('Reject change',"decide("+i+",'Rejected')")+btn('Defer',"decide("+i+",'Deferred')")+'</div>'}</div>`).join(''):'<p>Paste a follow-up to check what changed.</p>'}</section></div>`
}
function deferAll(){changes.forEach((c,i)=>{if(!c.done)decide(i,'Deferred')})}
function checkText(){return 'Deliverables checklist\n'+(tasks().map(a=>(marked.has(a.key)?'[x] ':'[ ] ')+line(a)).join('\n')||'No confirmed tasks yet.')}
function draftText(){
 const include=s=>items.filter(a=>a.status===s).map(a=>'- '+a.key+(a.key===a.value?'':': '+a.value)).join('\n')
 return [title, 'Confirmed requirements\n'+(include('Confirmed')||'To be confirmed'),include('Excluded')?'Excluded from scope\n'+include('Excluded'):'',checkText(),pending().length?'To be confirmed\n'+pending().map(a=>'- '+a.key+': '+ask(a)).join('\n'):'',changes.some(c=>!c.done)?'New scope requests awaiting review.':''].filter(Boolean).join('\n\n')
}
function copyBrief(){copy(draftText())}
function brief(){
 const rows=s=>items.filter(a=>a.status===s).map(a=>'<div class="row between briefrow"><div class=wide><b>'+esc(a.key)+'</b>'+(a.value===a.key?'':' · '+esc(a.value))+'<br><small>'+esc(a.source)+'</small></div>'+btn('Edit','edit('+items.indexOf(a)+')','ghost small')+'</div>').join('')
 return `<section class="box paper"><div class="row between noPrint">${btn('Copy brief','copyBrief()','primary','copy')}${btn('Copy checklist','copy(checkText())','','copy')}${btn('Save as PDF','window.print()','','down')}${btn('Add detail','edit(-1)','','plus')}</div>
 <h2>${esc(title)} ${btn('Rename','renameBrief()','small ghost')}</h2><small>BriefReady · Draft · v${historyLog.length+1} · ${new Date().toLocaleDateString('en-IN')}</small>
 <h3>Confirmed requirements</h3>${rows('Confirmed')||'<p>To be confirmed</p>'}
 ${rows('Excluded')?'<h3>Excluded from scope</h3>'+rows('Excluded'):''}
 <h3>Deliverables checklist</h3>${checklistView()}
 ${pending().length?'<h3>To be confirmed</h3>'+pending().map(a=>'<div class="row briefrow"><div class=wide><b>'+esc(a.key)+'</b> · '+esc(ask(a))+'</div>'+btn('Record answer','edit('+items.indexOf(a)+')','small')+'</div>').join(''):''}
 ${changes.some(c=>!c.done)?'<p>New scope requests awaiting review.</p>':''}
 <details class=noPrint><summary>Original message and edit history</summary><p>${esc(raw)}</p>${historyLog.map(h=>'<p>'+esc(h)+'</p>').join('')}${rows('N/A')}</details></section>`
}
function toggleTask(i,on){if(on)marked.add(items[i].key);else marked.delete(items[i].key)}
home()
