const fs=require('fs'),assert=require('node:assert/strict')
const nodes={}
global.document={body:{},getElementById(k){return nodes[k]??={value:'',focus(){},close(){this.open=false},showModal(){this.open=true}}}}
global.window={scrollTo(){}}
eval(fs.readFileSync('dist/review-v3.js','utf8')+'\n'+fs.readFileSync('dist/workspace-v4.js','utf8')+'\n'+`
let checks=[
 [samples[0],'Payments','Excluded'],[samples[0],'Images','Confirmed'],[samples[1],'Budget','Confirmed'],[samples[1],'Login','Unclear'],[samples[2],'Launch','Conflict'],[samples[2],'Payments','Conflict'],['Add booking','Booking','Confirmed'],['No booking','Booking','Excluded'],['Maybe add booking','Booking','Unclear'],['Need a website ASAP','Launch','Unclear'],['No login but add a gallery','Gallery','Confirmed'],['No login but add a gallery','Login','Excluded'],['A website with a blog','Budget','Missing'],['Store with a cart','Launch','Missing']]
for(let [s,k,v] of checks){let l=extract(s);assert.equal(l.concat(gaps(l)).find(a=>a.key===k)?.status,v,k);for(let a of l)assert.equal(s.slice(a.start,a.start+a.quote.length),a.quote)}
for(let s of samples){fillText(s);start();for(let n=0;n<4;n++)go(n);assert(brief().includes('Save as PDF'));assert(questions().includes('Hi!'))}
fillText(samples[0]);start();go(1);let before=score()
$('decision').value='Confirmed';$('answer').value='Launch 13 May 2027';save(items.findIndex(a=>a.key==='Launch'));assert(score()>before);assert(brief().includes('Launch 13 May 2027'))
go(2);$('msg').value='Add login and a payment gateway';compare();assert.equal(changes.length,2);assert(changes.some(a=>a.label==='Previously excluded'));decide(changes.findIndex(a=>a.key==='Login'),'Confirmed');assert(brief().includes('Login'))
edit(-1);$('key').value='SMS';$('manswer').value='Test';$('mdecision').value='Suggested';save(-1);assert(pending().some(a=>a.key==='SMS'))
console.log('14 classification cases passed + sample screens, clarification, score, scope comparison and suggestion checks')
`)
eval(fs.readFileSync('dist/review-v3.js','utf8')+'\n'+fs.readFileSync('dist/workspace-v4.js','utf8')+'\n'+`
fillText("Build a modern website quickly."); start()
assert(items.some(a=>a.key==='Style'&&a.status==='Unclear'))
assert(items.some(a=>a.key==='Launch'&&a.status==='Unclear'))
assert(!checkText().includes('quickly'))
assert(checkText().includes('Build the website'))
assert(!checkText().includes('modern'))
assert(draftText().includes('To be confirmed'))
fillText(samples[0]);start()
assert(!/payment|photos|asap/i.test(checkText()))
assert.equal(tasks().length,3)
assert(pending().length>5)
assert.equal(questions().split('\\n').filter(s=>/^[1-5]\\./.test(s)).length,5)
$('decision').value='Confirmed';$('answer').value='Home and Menu';save(items.findIndex(a=>a.key==='Page names'))
assert(!questions().includes('Which pages should we include'))
assert(draftText().includes('Home and Menu'))
assert(historyLog[0].includes('Which pages'))
fillText(samples[2]);start()
assert(!checkText().includes('payments'))
assert.equal(pending()[0].status,'Conflict')
assert(extract("We need a simple website. I'll provide all content.")[1].status==='Unclear')
console.log('Developer workflow assertions passed')
`)
const vm=require('node:vm')
document.addEventListener=()=>{}
const env=vm.createContext({document,window,location:{protocol:'file:'},assert,console,setTimeout,clearTimeout})
for(const f of ['review-v3','workspace-v4','assistant'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8'),env)
vm.runInContext(`
fillText(samples[0])
assert(localReply('Are payments included?',contextNow()).includes('Excluded'))
assert(localReply('What is missing?',contextNow()).includes('?'))
showChat(true)
start();go(2);delete document.getElementById('request').value
$('request').value="Cancelled edit";assert.equal(contextNow().original,samples[0]);delete $('request').value
let initial=score()
$('msg').value='Can we also add login and a payment gateway?';compare()
let during=score();assert(during<initial)
assert(localReply('what changed?',contextNow()).includes('Pending'))
decide(changes.findIndex(a=>a.key==='Login'),'Confirmed')
let middle=score();assert(middle>during)
decide(changes.findIndex(a=>a.key==='Payments'),'Confirmed')
let after=score();assert(after>middle)
assert(localReply('Are payments included?',contextNow()).includes('Confirmed'))
compare();assert.equal(after,score())
console.log('Bakery readiness',initial,during,middle,after)
$('msg').value='Add booking';compare();assert(score()<after);decide(0,'Rejected');assert.equal(score(),after)
assert(!checkText().includes('Booking'))
$('question').value='What is the deadline?';answerChat();assert(turns[1].text.includes('Launch'))
home();assert.equal(turns.length,0)
`,env)
