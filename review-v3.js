const samples=[
"We need a modern two-page website for our bakery. Please add a contact form. I’ll send the photos. No online payments. Can we go live ASAP?",
"I want an online clothing store with product listings, a shopping cart and online payments. Maybe add customer login later. My budget is ₹25,000. I need it by 15 February 2027.",
"We need a college event website with registrations. Launch on 10 January 2027. We don’t need online payments. Please include a payment gateway for registration fees. Launch on 20 January 2027."
]
const fields={
'Project':['What are we building and what should it achieve?','The goal guides the whole estimate.'],
'Audience':['Who will use it most?','The audience affects content and accessibility.'],
'Pages':['How many pages or screens do you need?','Each distinct layout takes time to design.'],
'Page names':['Which pages should we include?','Page names help the developer plan navigation.'],
'Features':['What must users be able to do at launch?','The answer sets the minimum build.'],
'Budget':['What budget range and currency should we plan for?','A budget helps prioritise the essentials.'],
'Launch':['What exact date do you need this live?','A specific date helps us check feasibility.'],
'Style':['Can you share a design reference and say what you like?','A reference makes a visual preference easier to check.'],
'Content':['Who will provide the written content?','Missing copy can delay launch.'],
'Approval':['Who will review the final work and what will they check?','This tells us when the work is complete.'],
'Form details':['Which fields do you need, and who receives enquiries?','The form needs a destination and a clear purpose.'],
'Payments':['How should customers pay, if at all?','Payment integration changes the estimate.'],
'Provider':['Which payment provider should we use?','Setup depends on the provider.'],
'Delivery':['How will you fulfil orders?','Pickup and shipping have different requirements.'],
'Platform':['Which platforms or devices should we support?','The answer changes development and testing.'],
'Products':['Who will supply product descriptions and prices?','A store needs accurate catalogue data.'],
'Registration details':['What should attendees provide to register?','Collect only the information needed.']}
const features={
 'Newsletter':/newsletter/i,'Menu':/view (?:the |our )?menu|browse (?:the |our )?menu/i,'File upload':/file uploads?|upload (?:a |their )?(?:file|document)/i,'Order tracking':/order tracking/i,'Shopping wishlist':/wishlist/i,'Donation form':/donation form/i,'Social links':/social (?:media )?links/i,'SEO':/\bseo\b/i,
'Contact form':/contact forms?|enquiry forms?/i,'Payments':/\b(?:online |accept |card |digital )?payments?\b(?: gateway)?|\b(?:stripe|razorpay|paypal|upi)\b/i,'Login':/\b(?:log[ -]?in|sign[ -]?in|authentication|user accounts?)\b/i,'Registration':/registrations?|sign[ -]?up/i,'Shopping cart':/shopping cart|\bcart\b/i,'Product listings':/product (?:listings?|catalogue?|pages?)|\bcatalogue?\b/i,'Online ordering':/online order(?:ing|s)?|place orders?|order online/i,'Booking':/booking|reservations?|appointments?/i,'Admin dashboard':/admin|dashboard/i,'Search':/\bsearch\b/i,'Notifications':/notifications?|alerts?/i,'Chat':/\bchat(?:bot)?\b|messaging/i,'WhatsApp':/whatsapp/i,'Delivery tracking':/delivery tracking/i,'Maps':/\bmaps?\b/i,'Blog':/blog/i,'Gallery':/gallery/i,'Reviews':/reviews?|ratings?/i,'Analytics':/analytics/i,'Checkout':/checkout/i,'Hosting':/hosting|domain/i,'Export':/export|download/i,'Inventory':/inventory/i,'Dark mode':/dark mode/i,'Subscriptions':/subscriptions?/i,'Multilingual':/multilingual|multiple languages/i}
const money=/(?:₹|rs\.?|inr|usd|\$|€|£)\s*[\d,.]+|\d[\d,.]*\s*(?:k\b|lakh|rupees|dollars|inr|usd)/i
const date=/\b(?:\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}|\d{1,2}(?:st|th|nd|rd)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2})\b/i
function extract(raw){
 let list=[]
 for(const part of raw.replace(/\bbut (?=(?:we |i )?(?:don|no |exclude|without|need|include|add))/gi,';   ').matchAll(/[^!?;\n.]+(?:\.(?=\d)[^!?;\n.]+)*/g)){
 let q=part[0].trim();if(!q)continue
 let start=part.index+part[0].indexOf(q)
 function put(key,status='Confirmed',value=q,task=false){
 let existing=list.find(a=>a.key===key)
 if(existing){
 if(existing.quote!==q&&((existing.status==='Excluded')!==(status==='Excluded')||(['Budget','Launch','Pages'].includes(key)&&existing.value!==value&&status==='Confirmed'&&existing.status==='Confirmed'))){existing.status='Conflict';existing.more={q,start};existing.value=existing.quote+' / '+q}
 return}
 list.push({key,status,value,quote:q,start,task,source:'Original message'})
 }
 const unsure=/\b(maybe|might|later|possibly|optional|unsure|if possible|would be nice|not sure|perhaps|thinking about|not decided|not yet|considering|could add)\b/i
 const neg=/\b(no|without|exclude|remove|avoid|skip|never|don['’]?t|do not|not needed|not required|not include|not want|not necessary|not planning|isn['’]?t required)\b/i
 function state(match){
 let pre=q.slice(0,match.index).split(/\b(?:but|however|also)\b|,|\band (?=we|i|add|include|need|maybe|please)/i).pop()
 let post=q.slice(match.index+match[0].length).split(/,|\b(?:and|but|or)\b/i)[0]
 if(unsure.test(pre+' '+post)||/^(?:can|could|should|would) (?:you|we|i) /i.test(q))return 'Unclear'
 return neg.test(pre)||neg.test(post)?'Excluded':'Confirmed'}
 let project=q.match(/\b(website|web site|site|landing page|app|application|platform|store|shop|saas|software|portal|e-commerce|ecommerce|tool|portfolio|system|chatbot)\b/i)
 if(project&&!list.some(a=>a.key==='Project')){
 let purpose=q.slice(project.index+project[0].length).match(/^ for (?:our |my |a |the )?[a-z ]{1,45}/i)?.[0]?.split(/\b(?:and|with|by|before|including|without|that|asap)\b/i)[0].trim()
 let prefix=q.slice(0,project.index).match(/(?:online clothing |online |bakery |gym |restaurant |portfolio |college event |event |e-commerce |mobile |web |business )$/i)?.[0]||''
 let label=(prefix+project[0]+(purpose?' '+purpose:'')).trim()
 put('Project',state(project),label,true)
 }
 let pg=q.match(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|single)[ -](page|screen)s?\b/i)
 if(pg)put('Pages',state(pg),pg[0],true)
 let names=q.match(/\b(?:home|menu|services|contact(?! form)|about(?: us)?|pricing|portfolio|shop|faq|team|products|testimonials|blog)\b/gi)
 if(names?.length>1&&names.some(x=>/^home$/i.test(x)))put('Page names',unsure.test(q)?'Unclear':'Confirmed',names.join(', '))
 let aud=q.match(/(?:target audience(?: is|:)? |for )((?:students|users|customers|parents|children|teachers|freelancers|businesses|developers|seniors|tourists)\b)/i)
 if(aud)put('Audience',state(aud),aud[1])
 let platform=q.match(/android|ios|iphone/ig)
 if(platform)put('Platform',unsure.test(q)?'Unclear':'Confirmed',platform.join(', '))
 let amt=q.match(money),day=q.match(date)
 if(amt||/budget|affordable|cheap|low.cost/i.test(q))put('Budget',amt&&!unsure.test(q)&&!/around|flexible|roughly|about |between |up to|approx|under |below |less than|maximum|minimum|\d\s*[-–]|\d\s+to /i.test(q)?'Confirmed':'Unclear',amt?.[0].replace(/[,.]$/,'')||q)
 if(day||/deadline|asap|quickly|soon|urgent|next (?:week|month)|launch|go live|within \d+ (?:days|weeks)/i.test(q)){
 let when=day?day[0]+(q.slice(day.index+day[0].length).match(/^[, ]+\d{4}\b/)?.[0]||''):q
 let kind=/\bstart (?:date|on|by)/i.test(q)?'Start date':'Launch'
 put(kind,day&&!unsure.test(q)&&!/prefer|flexible|tentative|around|ideally|hopefully/i.test(q)?'Confirmed':'Unclear',when)
 }
 if(/modern|simple|beautiful|clean design|professional|stylish|minimalist|cool|user.friendly|design|theme|attractive|sleek/i.test(q))put('Style','Unclear',q.match(/modern|simple|beautiful|clean design|professional|stylish|minimalist|cool|user.friendly|attractive|sleek/ig)?.join(', ')||q)
 let owner=q.match(/\b(?:I|we|you|the client|our team|the developer)(?:['’]ll| will| can| should)?\s+(?:send|provide|supply|write|prepare|share|handle|deliver)\b/i)
 if(owner){
 let role=/^(?:i|we|the client|our team)\b/i.test(owner[0])?'Client':'Developer'
 let st=unsure.test(q)||/\bcan\b|\bshould\b/i.test(owner[0])?'Unclear':'Confirmed'
 let media=q.match(/photos?|images?|logo|videos?/gi)
 if(media)put('Images',st,role+' to supply '+media.join(', '),role==='Developer')
 if(/content|copy|written text|the text|descriptions/i.test(q))put('Content',st,role+' to supply written content',role==='Developer')}
 if(/approve|sign.off|acceptance criteria/i.test(q))put('Approval','Unclear')
 let technology=q.match(/(?:must use|built (?:in|with|using)|use) (?:wordpress|react|shopify|flask|python|wix|webflow)|mobile.friendly|responsive|no plugins|without plugins/ig)
 if(technology)put('Constraints',unsure.test(q)||neg.test(q)?'Unclear':'Confirmed',technology.join(', '))
 for(let [k,re] of Object.entries(features)){
 let m=q.match(re);if(!m)continue
 let st=state(m);if(/^(?:can|could|should|would) (?:we|you|i) /i.test(q)&&st==='Confirmed')st='Unclear'
 put(k,st,k,true)
 if(k==='Payments'&&st==='Confirmed'&&/stripe|razorpay|paypal|upi/i.test(q))put('Provider')
 }
 }
 return list
}
function gaps(list){
 let has=k=>list.some(a=>a.key===k&&a.status==='Confirmed')
 let needs=['Project','Audience','Budget','Launch','Style','Content','Approval']
 let project=list.find(a=>a.key==='Project')?.value||''
 if(/website|site|page|portal/i.test(project)||has('Pages')){if(!has('Page names'))needs.push('Pages','Page names')}
 if(/app\b|application/i.test(project))needs.push('Platform')
 if(!list.some(a=>a.task&&a.status==='Confirmed'&&!['Project','Pages'].includes(a.key)))needs.push('Features')
 if(has('Contact form'))needs.push('Form details')
 if(has('Registration'))needs.push('Registration details')
 if(has('Payments'))needs.push('Provider')
 if(/shop|store|commerce/i.test(project)||has('Online ordering')||has('Checkout'))needs.push('Payments','Delivery','Products')
 return needs.filter(k=>!list.some(a=>a.key===k)).map(key=>({key,status:'Missing',value:'',task:key==='Features'||key==='Pages'||key==='Project',source:'No source supplied'}))
}
const openItem=a=>!['Confirmed','Excluded','N/A'].includes(a.status)
const weight=a=>a.status==='Conflict'?5:['Project','Features','Page names','Payments'].includes(a.key)||a.task&&a.status==='Unclear'?4:['Budget','Launch','Pages','Form details','Provider'].includes(a.key)?3:a.status==='Unclear'?2:1
function ask(a){
 if(a.status==='Conflict')return 'You mentioned “'+a.quote+'” and “'+a.more.q+'”. Which should we use for '+a.key.toLowerCase()+'?'
 if(a.status==='Suggested')return 'Can you confirm this suggestion: '+a.value+'?'
 if(a.key==='Images')return 'Who will supply the images, and when?'
 if(a.key==='Start date')return 'When should the project start?'
 if(a.status==='Unclear'&&a.task&&features[a.key])return 'Should we include '+a.key.toLowerCase()+' at launch?'
 return fields[a.key]?.[0]||'Can you confirm the details for '+a.key.toLowerCase()+'?'
}
