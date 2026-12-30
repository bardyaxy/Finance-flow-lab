// Test the same local matching rules that ship in index.html. No network calls.
import { readFileSync } from 'node:fs';
import { runInNewContext, Script } from 'node:vm';
import assert from 'node:assert/strict';
const page = readFileSync(new URL('./index.html',import.meta.url),'utf8');
// Colors are chosen for a light page, so a dark viewer must not restyle windows or form controls.
assert.match(page,/:root\{color-scheme:only light!important\}/);
assert.match(page,/\ndialog\{[^}]*background:#fff/);
const src=page.split('<script>')[1].split('</script>')[0];
new Script(src); // The whole page has to compile. A name used twice would leave it blank.
// Two functions with one name do compile, and the second one silently takes over.
const declared=Array.from(src.matchAll(/^ (?:async )?function (\w+)\(/gm),m=>m[1]);assert.deepEqual(declared.filter((x,i)=>declared.indexOf(x)!==i),[]);
const take=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const model=take('const profiles =','const replies =')+
 take('const roles={};',' // Build a compact reporting tree')+
 take('function tornAsk(r)','function planFor(r)')+
 take('function stripHtml(html)','async function pdfPages')+
 take('const conditional=','function editFacts(')+
 take(' // Practice calls. Claude makes up',' // Practice screens.')+
 take('const esc=','\n')+take('const tag=','const button=')+take('const agree=','function planView(')+take(' // Who is in the meeting and how long',' // In the plan the next question');
const context={};
const practice=';const icon=()=>"";globalThis.practiceCase=(props,ids,key)=>{simulate(props);return casePrompt(ids,routes.find(r=>r.key===key),"guarded","real",ids.length>1?"First meeting.":"")};Object.assign(globalThis,{question,alsoAsk,readCase,talkMessages,splitReply,shares,coachPrompt,readCoach,depths,nextPerson,casePrompt,upgrade,minutes,delivery});';
runInNewContext(model+practice+';globalThis.count=headcount;globalThis.simulate=(props)=>{data.accounts=[Object.assign(makeAccount("Test",""),props,{uid:data.active})];parse();return {people,parents,reports,warnings,offMap,routes,related:routes.map(r=>connection(r)?.other?.key)}};globalThis.fits=(props)=>{simulate(props);return Object.fromEntries(allFits().map(x=>[x.id,x]))};globalThis.seen=mentions;globalThis.who=whoIsWho;globalThis.split=split;globalThis.decide=decide;globalThis.catalog={products,topics,roles};globalThis.sample=makeAccount;globalThis.extract=(pages)=>snippets(pages,"Test.pdf");globalThis.htmlText=stripHtml;globalThis.pdfLines=pageLines;globalThis.examplesData=examples;'+
 // What Claude is asked, what is kept of its answer, and what the map does once that is approved.
 'globalThis.ask=props=>{simulate(props);return readingPrompt(toRead())};globalThis.answer=(props,reply)=>{simulate(props);const list=toRead();company().reading=readAnswer(reply(list.map(x=>x.txt)),list);return {...company().reading,moves:refile(),fresh:company().reading.key===readKey()}};'+
 'globalThis.approve=moves=>{fileNotes(moves);parse();return {routes,reports,moves:refile(),fresh:company().reading.key===readKey(),ideas:ideasFor(),assign:company().assign}};globalThis.keep=txt=>{company().reading.kept.push(txt);return refile()};globalThis.shorter=props=>{simulate(props);return shortPlan(routes.filter(r=>!["ok","ruled"].includes(r.state)))};globalThis.status=status;globalThis.normalized=normalized;globalThis.next={nextAsk,trails,shared,isNew,factsIn,readAs,closest};globalThis.pain={stages,layers,funnels,frames,dealSteps,background,stageAsk,stageWho,noteFor,learned,layerState,nextStage,reachOf,moneyOf,dollars};globalThis.advise={starters,recPeople,recGaps,recAllowed,recLines,recNotes,recTopic,recText,checksFor,recChecks}',context);
const cases=body=>context.simulate({body}), names=r=>r.routes.map(x=>x.key).join(',');
const [goods,software,supply,travel]=context.examplesData.map(x=>cases(x[1]));
assert.equal(Object.keys(goods.people).length,27);
assert.equal(goods.routes.find(x=>x.key==='cards').state,'clue');
assert.equal(goods.routes.find(x=>x.key==='delivery').state,'ask');
assert.equal(goods.routes.find(x=>x.key==='travel').state,'ok');
assert.ok(goods.related.includes('cards'));
assert.equal(software.parents.buyer,'cfo');
assert.equal(supply.routes.find(r=>r.key==='delivery').state,'ask');
assert.equal(travel.routes.find(r=>r.key==='payroll').state,'ok');
assert.equal(names(cases("We chase missing receipts.")),'receipts');
assert.equal(cases("We have no issues with reimbursements.").routes[0].state,'ok');
assert.equal(cases('Financial statements were published in May 2025.').routes.some(r=>r.key==='recon'),false);
assert.equal(cases('No material weaknesses in internal controls were identified.').routes[0].state,'ok');
assert.equal(cases('Accounting spends every Friday matching statements by hand.').routes[0].state,'ask');
assert.equal(cases('We may encounter delays in paying vendors.').routes[0].state,'clue');
assert.equal(context.simulate({assume:'We have late payments.'}).routes[0].state,'clue');
assert.equal(cases("CEO reports to CFO.").warnings.length,1);
assert.equal(cases("The sun is blue.").routes[0].state,'unknown');
assert.equal(cases('We use an outside CPA.').parents.cpa,'');
assert.equal(cases('Procurement reports to CFO.').parents.buyer,'cfo');
assert.equal(cases('Procurement reports to COO.').parents.buyer,'coo');
const body='Late supplier invoices.', f=cases(body).routes[0];
let answers={[f.key]:{signature:f.sig,state:'ruled',note:'handled'}};
assert.equal(context.simulate({body,answers}).routes[0].state,'ruled');
assert.equal(context.simulate({body:body+' Manual invoices.',answers}).routes[0].state,'ask');
const report=context.extract(['We purchased inventory to secure better pricing.','Shipment delays could occur. Our accounts payable team handles invoices manually.']);
assert.ok(report.picks.some(x=>x.source.includes('p. 2')&&x.maybe));
assert.equal(context.simulate({sources:report.picks}).routes[0].state,'ask');
assert.equal(context.htmlText('<script>bad()</script><p>Sales &amp; marketing</p>').trim(),'Sales & marketing');

// A problem the customer raises in an answer is asked about before older notes of the same weight.
{const notes='Supplier invoices arrive late. We chase missing receipts.',first=cases(notes).routes[0];
const told=context.simulate({body:notes,answers:{[first.key]:{signature:first.sig,state:'',note:'Expenses keep landing in the wrong department.'}}});
assert.notEqual(first.key,'coding');assert.equal(told.routes[0].key,'coding')}

// Ramp products. Not having one is never a reason to suggest it.
const {products,topics,roles}=context.catalog;
for(const p of Object.values(products)){
 assert.ok(p.topics.every(k=>topics[k]),p.id+' topics');assert.ok(p.who.every(k=>roles[k]),p.id+' roles');
 assert.ok([...p.needs,...Object.keys(p.pairs)].every(k=>products[k]),p.id+' links');assert.ok(p.url.startsWith('https://')&&p.plan&&p.limits&&p.checks.length>1,p.id);
}
const late='Supplier invoices arrive late.',use=(billpay,extra={})=>context.fits({body:late,products:{billpay},...extra}).billpay;
assert.equal(context.fits({body:'We chase missing receipts.',products:{billpay:{status:'none'}}}).billpay.verdict,'quiet');
assert.equal(context.fits({body:'We have no issues with supplier invoices.',products:{billpay:{status:'none'}}}).billpay.verdict,'clear');
assert.equal(use({}).missing[0][0],'status');
assert.equal(use({status:'none'}).verdict,'ask');
assert.equal(use({status:'using'}).verdict,'fix');
assert.equal(use({status:'idle'}).verdict,'fix');
assert.equal(context.fits({body:'We chase missing receipts.',products:{billpay:{status:'using'}}}).billpay.verdict,'keep');
assert.equal(context.fits({assume:late,products:{billpay:{status:'using'}}}).billpay.verdict,'keep');
// Worth raising needs a confirmed problem, today's process, the impact and a fit decision.
const route=cases(late).routes.find(r=>r.key==='bills'),confirmed={answers:{bills:{state:'yes',note:'Two days a week',signature:route.sig}}};
const full={status:'none',today:'Email and a sheet',impact:'Two days a week',decision:'yes',reason:'Plan checked',sig:use({}).sig};
assert.equal(use(full,confirmed).verdict,'raise');
assert.equal(use(full).verdict,'ask');
for(const gap of ['status','today','impact','decision'])assert.equal(use({...full,[gap]:''},confirmed).verdict,'ask',gap);
assert.equal(use({...full,decision:'no'},confirmed).verdict,'no');
const later=context.fits({body:late+' Manual invoices.',products:{billpay:{...full,decision:'no'}}}).billpay;
assert.equal(later.verdict,'ask');assert.equal(later.changed,true);
assert.ok(context.fits({body:'Customer payments are late.',products:{receivables:{status:'none'}}}).receivables.missing.some(m=>m[0]==='needs'));
// A mention is shown for review and never sets a status.
assert.equal(context.fits({body:'We use Ramp Bill Pay for some vendors.'}).billpay.st,'');
assert.equal(context.seen('billpay').length,1);
assert.equal(context.fits({body:'We use Ramp Travel.'}).travel.verdict,'quiet');
assert.equal(context.fits({body:'We plan to Ramp up travel.'}).travel.st,'');assert.equal(context.seen('travel').length,0);
// Accounts saved before this feature have no product record.
assert.equal(context.fits({body:late,products:undefined}).billpay.verdict,'ask');
assert.equal(Object.keys(context.sample('Harbor Goods','').products).length,0);
// Reading customer answers. Each reported misread uses the app's own fictional lines.
const seen=(body,extra={})=>Object.fromEntries(context.simulate({body,...extra}).routes.map(r=>[r.key.startsWith('note:')?'unplaced':r.key,r.state]));
const reads=(text,want)=>assert.deepEqual(seen(text),want,text);
let read=seen('I was waiting for the purpose of one event charge. The receipt was there, but I couldn’t tell which department to assign.');
assert.equal(read.coding,'ask');assert.equal(read.receipts,'ok');
read=seen('We had to hold a decision about booking the next event. I could see the budget, but I couldn’t tell whether the agency fee was in it yet.');
assert.equal(read.budget,'ask');assert.equal(read.travel,undefined);
read=seen('So far I’m keeping the hire in the plan. Fewer manual hours alone don’t mean payroll will go down.');
assert.deepEqual(read,{staffing:'clue'});
// The same words in their plain sense keep their workflow.
reads('We chase missing receipts.',{receipts:'ask'});
reads('Hotel bookings are made outside the policy.',{travel:'clue'});
reads('Payroll changes arrive late.',{payroll:'ask'});
reads('We are hiring in May.',{growth:'clue'});

// Waving a topic away is not a problem, and wanting something is not having it.
for(const t of ['Reconciliation is fine.','Reconciliation isn’t our problem.','We’re good on reconciliation.','Reconciliation is not really an issue.','No complaints about reconciliation.','Reconciliation doesn’t keep me up at night.'])reads(t,{recon:'ok'});
for(const t of ['We can’t get invoices approved on time.','Invoices are rarely on time.','We are not happy with the invoices.','Invoices are fine until month end.','We were fined for a late invoice.'])assert.equal(seen(t).bills,'ask',t);
assert.equal(seen('We hold $2 million in cash.').cash,'clue');

// One sentence can clear one topic and raise another.
reads('Coding is a mess, but reconciliation is fine.',{coding:'ask',recon:'ok'});
reads('Receipts are late, travel is fine, coding is a mess.',{receipts:'ask',coding:'ask',travel:'ok'});
reads('Receipts aren’t the issue, coding is.',{coding:'ask',receipts:'ok'});
reads('The issue isn’t receipts. It’s approvals.',{requests:'ask',receipts:'ok'});
reads('Travel works well except for reimbursements.',{repay:'ask',travel:'ok'});
reads('Receipts, travel and cards all work fine.',{cards:'ok',receipts:'ok',travel:'ok'});
reads('Receipts were a mess but they’re fine now.',{receipts:'ok'});
assert.equal(context.split('When the invoice arrives, we check it, and it works fine.').length,1);

// A recorded answer is evidence too. Ruling out one concern must not hide a new one.
const hand='Accounting matches card statements by hand.',reply=(note,state='ruled',key='recon',body=hand,answers={})=>{
 return {...answers,[key]:context.decide(context.simulate({body,answers}).routes.find(r=>r.key===key),state,note)};
};
const after=(...a)=>seen(a[3]||hand,{answers:reply(...a)});
assert.deepEqual(after('The matching is fine. What hurts is that Marketing overspends before we see it.'),{budget:'ask',recon:'ruled'});
assert.deepEqual(after('The matching is fine. What hurts is that Marketing overspends before we see it.',''),{budget:'ask',recon:'ok'});
assert.deepEqual(after('It’s not the matching, it’s the coding.'),{coding:'ask',recon:'ruled'});
assert.deepEqual(after('No, the bank feed handles it.'),{recon:'ruled'});
assert.deepEqual(after('It takes two days because receipts are missing.','yes'),{recon:'yes',receipts:'ask'});
// "It" in an answer points back to what the customer named last, not to the lead being answered.
assert.deepEqual(after('Matching is fine. The budget is the real issue. It’s always wrong by the time I see it.',''),{budget:'ask',recon:'ok'});
assert.deepEqual(after('Matching is fine. What worries me is the budget. Marketing spends it before I see the report.'),{budget:'ask',recon:'ruled'});
// A new problem the rules cannot place is still shown.
assert.deepEqual(after('That part works. Department heads keep blowing past their numbers.'),{unplaced:'unknown',recon:'ruled'});
assert.deepEqual(after('It takes two days a week. The team is tired of it.','yes'),{recon:'yes'});
const source=context.simulate({body:hand,answers:reply('Fine. The budget is always late.')}).routes.find(r=>r.key==='budget').facts[0].source;
assert.equal(source,'Customer answer · Reconciliation');
// A later answer reopens a decision only when it disagrees.
const two=hand+'\nMarketing budgets move often.',budgetOut=reply('Budgets are fine.','ruled','budget',two);
assert.equal(seen(two,{answers:reply('Matching is fine. The budget is always wrong.','ruled','recon',two,budgetOut)}).budget,'ask');
assert.equal(seen(two,{answers:reply('Matching and budgets are fine.','ruled','recon',two,budgetOut)}).budget,'ruled');
// A problem that was confirmed stays when the answer that first raised it is reworded.
let chain=reply('Matching is fine. The budget is always late.');chain=reply('Finance waits a week for it.','yes','budget',hand,chain);
assert.equal(seen(hand,{answers:{...chain,recon:{...chain.recon,note:'Matching is fine.'}}}).budget,'yes');
// A new note on the topic still reopens a decision.
assert.equal(seen(hand+'\nWe use a bank feed.',{answers:reply('Fine.')}).recon,'ask');

// Decisions saved before this version survive, even where these rules cut or file the same note differently.
const saved=(body,key,v,state='ruled')=>seen(body,{answers:{[key]:{state,note:'They told us so.',rules:3,signature:JSON.stringify([[body,'Account note',v]])}}});
assert.deepEqual(saved(hand,'recon','clue'),{recon:'ruled'});assert.deepEqual(saved('- '+hand,'recon','clue'),{recon:'ruled'});
assert.deepEqual(saved('Coding is a mess, but reconciliation is fine.','recon','ask','yes'),{recon:'yes',coding:'ask'});
assert.deepEqual(saved('Marketing is waiting to book an event.','travel','ask'),{budget:'ask',travel:'ruled'});
// A note mapped by hand stays in one piece.
const mixed='Coding is a mess, but reconciliation is fine.';
assert.deepEqual(seen(mixed,{assign:{[mixed]:{topic:'review'}}}),{review:'ask'});

// Words that only look like a topic.
for(const t of ['We make travel accessories for students.','We issued common stock.','Net bookings were $12 million.','We pay a flat fee for card processing.','We ship to U.S. schools and to partners in two countries.','We sent it to Marketing.'])reads(t,{unplaced:'unknown'});
reads('We plan to open new stores next spring.',{growth:'clue'});
// Notes that could not be placed come after leads you can use, unless they describe a problem.
assert.equal(cases('Revenue was $4 million.\nWe use Amex and Brex.').routes[0].key,'cards');
// Reporting lines can name a role the example chart lacks.
const org=cases('Dana Lee joined as President last spring and reports to CEO Sam Reed.\nThe Retail Director reports to the President.\nThe Vice President of Finance reports to the CEO.');
assert.equal(org.parents['named:president'],'ceo');assert.equal(org.parents['named:retail director'],'named:president');assert.equal(org.parents.vp,'ceo');assert.equal(org.routes.length,0);
// Several stores or countries do not mean several legal entities.
assert.equal(context.fits({body:'We have stores in three countries.'}).entities.verdict,'quiet');
assert.equal(context.fits({body:'We combine the books of four subsidiaries by hand.'}).entities.verdict,'ask');
assert.equal(context.fits({body:hand,answers:reply('Fine. We already use Ramp Travel.')}).travel.verdict,'quiet');
// Import offers warnings about cash.
const filing=context.extract(['Harbor Goods had $4,000 of available credit in June.','There is doubt about whether Harbor Goods can continue as a going concern.']).picks;
assert.equal(filing.length,2);
// A sentence that leans on the one before it keeps its context. A possible risk never joins a fact.
const passage=text=>Array.from(context.extract([text]).all,x=>x.txt);
assert.equal(passage('The blue card has a balance of $900. There is $4,000 of available credit.\nThe red card has a balance of $20.').length,2);
assert.equal(passage('The company has $2 million in cash. This may decrease.').length,2);
assert.equal(cases('The auditor added interest accruals on debt.').routes.some(r=>r.key==='close'),false);

{// Company size, industry and team. An account without them keeps all 27 roles, as before.
const crew=(team,body='',extra={})=>context.simulate({body,team,...extra}),here=r=>Object.keys(r.people).sort().join(' ');
const rooted=r=>{for(const k of Object.keys(r.people)){let p=k,n=0;while(p){assert.ok(r.people[p]&&n++<30,k+' reports to '+p);p=r.parents[p]}}};
assert.equal(Object.keys(crew({}).people).length,27);
for(const size of ['','tiny','small','mid','large'])for(const industry of ['','goods','software','services','sites','field','nonprofit']){
 const r=crew({size,industry},context.examplesData.map(x=>x[1]).join('\n'));rooted(r);
 for(const x of r.routes){assert.ok(x.ids.every(k=>r.people[k]),size+industry+x.key);assert.ok(x.ids[x.main]);assert.equal(x.at.flat().length,x.source?x.at.flat().length:3)}
}
const tiny=crew({size:'tiny'},'Accounting matches card statements by hand.');
assert.equal(tiny.people.gl.title,'Bookkeeper');assert.equal(tiny.people.ctrl,undefined);assert.equal(tiny.parents.vp,'ceo');assert.equal(tiny.parents.gl,'vp');
// The bookkeeper covers all three steps here, so they become one box with every question.
assert.deepEqual(JSON.parse(JSON.stringify(tiny.routes[0].ids)),['gl','vp']);assert.deepEqual(JSON.parse(JSON.stringify(tiny.routes[0].at)),[[1,0],[2]]);
// Your choices win, then your notes, then the starting point.
assert.ok(crew({size:'tiny'},'Our Controller closes the books in nine days.').people.ctrl);
assert.equal(crew({size:'tiny',roles:{ctrl:false}},'Our Controller closes the books in nine days.').people.ctrl,undefined);
for(const t of ['We do not have a Controller.','We are hiring a Controller.','Accounting is slow.','A Controller may join us.'])assert.equal(crew({size:'tiny'},t).people.ctrl,undefined,t);
const line=crew({size:'tiny'},'Procurement reports to the CFO.');assert.equal(line.parents.buyer,'cfo');rooted(line);
const cut=crew({roles:{buyer:false,cfo:false},cover:{buyer:'store'}},'Procurement reports to the CFO.\nPurchase requests wait for approval.');
assert.equal(cut.people.buyer,undefined);assert.equal(cut.parents.ctrl,'vp');assert.ok(cut.routes[0].ids.includes('store'));rooted(cut);
assert.ok(context.simulate({team:{size:'tiny',names:{gl:'Dana Lee'}},body:'Dana Lee asked Marketing about a missing number.'}).routes[0].ids.includes('gl'));
assert.equal(Object.keys(crew({roles:Object.fromEntries(Object.keys(roles).map(k=>[k,false]))}).people).length,27);
// Changing the team never undoes a recorded answer.
assert.equal(seen(hand,{team:{size:'tiny'},answers:reply('No, the bank feed handles it.')}).recon,'ruled');
for(const [t,n] of [['The company has 11 employees.',11],['We had 1,250 full-time employees in May.',1250],['A 40-person company.',40],['We hired 30 employees last year.',0],['We have 12 employees in Finance.',0],['We serve 300 people.',0]])assert.equal(context.count(t),n,t);}

// Dividing one cost between teams is its own job. A match between an order, a delivery and a bill is another.
reads('Three way splits take ten hours each month, so the CFO gets the report two days late.',{splits:'ask',close:'ask'});
reads('Shared software costs get allocated to five departments by hand.',{splits:'ask'});
reads('Two way splits are easy.',{splits:'ok'});
reads('Our three way match is manual.',{delivery:'ask'});reads('We run a three-way match on every PO.',{delivery:'clue',order:'clue'});
reads('The supplier split the delivery into two trucks.',{delivery:'clue'});
for(const t of ['We had a three way call with the bank.','Our controller splits her week between two companies.'])reads(t,{unplaced:'unknown'});
reads('We allocate budget by department.',{budget:'clue'});reads('Our spend is split between Amex and Ramp.',{cards:'ask'});
assert.ok(context.fits({body:'Four way splits take all day.'}).accounting.rel.some(r=>r.key==='splits'));
// A late report belongs to the close unless it is another team's report.
for(const t of ['The CFO gets the report two days late.','The board deck is always a week late.','We are still waiting on the financials for October.'])reads(t,{close:'ask'});
reads('Accounting and Marketing have different budget numbers.',{budget:'ask'});reads('Late invoices are rare.',{bills:'ok'});
reads('Expense reports come in late.',{receipts:'ask'});reads('Procurement reports to the CFO.',{});

// Two people can tell it differently. Both notes stay in view and the lead stays open, whichever note came last.
const plain=x=>JSON.parse(JSON.stringify(x)),torn=(body,extra={})=>plain(context.simulate({body,...extra}).routes.filter(r=>r.torn).map(r=>[r.key,r.state,...r.torn.map(f=>f.txt)]));
const onTime='Accounting says the close is on time.',isLate='The CFO says the reports are always late.';
assert.deepEqual(torn(onTime+' '+isLate),[['close','ask',onTime,isLate]]);
assert.deepEqual(torn(isLate+'\n'+onTime),[['close','ask',isLate,onTime]]);
assert.deepEqual(torn('Accounting says reconciliation is fine. The CFO says it delays the report.')[0].slice(0,2),['recon','ask']);
assert.deepEqual(torn('Marketing says the budget is fine. Finance disagrees.')[0].slice(0,2),['budget','ask']);
assert.deepEqual(torn('Marketing says they have budget left.\nFinance says the budget is gone.')[0].slice(0,2),['budget','ask']);
assert.deepEqual(torn('Procurement says approvals are quick, but store managers wait two weeks.')[0].slice(0,2),['requests','ask']);
assert.deepEqual(torn('The Controller says the close takes five days. The CFO says it takes ten.')[0].slice(0,2),['close','ask']);
assert.deepEqual(torn('Receipts are missing for most trips. Receipts for software are fine.').map(x=>x[0]),['receipts']);
// So do a wish for something better, a plan that never arrives and a system one of them calls disconnected.
for(const [t,key] of [['Accounting says the close is on time. The CFO wants it sooner.','close'],['Store managers say they never get their budgets. Finance says budgets go out every month.','budget'],
 ['IT says the ERP is integrated. The Controller says the ERP is not connected to anything.','sync'],['The VP of Finance says we close in five days. The Controller says it is closer to twelve.','close']])assert.deepEqual(torn(t).map(x=>x[0]),[key],t);
// Two different numbers for one thing are a disagreement too. The second person rarely repeats what was counted.
for(const [t,key] of [['Finance says we have 12 overdue invoices. Procurement says there are 20.','ar'],['The CFO says software costs $90,000 a year. IT says it is closer to $140,000.','vendors'],
 ['The Controller says month end takes six days, but the VP of Finance says four.','close'],['The bank shows $480,000 in cash. NetSuite shows $430,000.','cash'],['Marketing says its budget is $300,000. The CFO says $250,000.','budget'],
 ['IT says 80% of transactions sync overnight. Accounting says it is more like half.','sync'],['Procurement says the contract renews in March. Finance has it in May.','vendors'],['Employees say reimbursements take 20 days. AP says they are paid in five.','repay'],
 ['AP says 25 invoices are waiting. The CFO was told there are 10.','bills'],['The Controller says the ledger is reconciled. The auditor says it isn’t.','recon'],['The CFO says automation will save a hire. The Controller says it won’t.','staffing']]){
 const all=plain(context.simulate({body:t}).routes);assert.deepEqual(all.map(r=>[r.key,r.state,r.torn?.length]),[[key,'ask',2]],t);
}
// Different things, the same number in other words, and what each team needs for itself are not.
for(const t of ['The CFO says the close takes five days. AP says invoices take two days to approve.','The Controller says 12 invoices are late. AP says seven of them are disputed.','The Controller says the close takes five days. The CFO says it was two days late.',
 'Finance says we have about 20 overdue invoices. Procurement says 19.','AP says 12 invoices are late. The CFO says it takes three days.','The CFO says software costs $90,000 a year. IT says $7,500 a month.','The Controller says month end takes 30 days. The CFO says it takes a month.','Marketing says it has a budget of $50,000. Sales says it has a budget of $20,000.','Marketing spends $20,000 a month on software. Sales spends $35,000 a month on software.',
 'The CFO says approvals take two days. The CFO says approvals above $10,000 take ten days.','The CFO says the close takes five days. The Controller says ten. The Controller now says five.'])assert.deepEqual(torn(t),[],t);
// When I cannot place the first sentence, the second stays with it, and mapping the first by hand moves both.
const people210='HR says we have 210 employees.',counted=people210+' Payroll says 198.';
assert.deepEqual(plain(context.simulate({body:counted}).routes.map(r=>[r.state,r.facts.map(f=>f.txt)])),[['unknown',[people210,'Payroll says 198.']]]);
assert.deepEqual(plain(context.simulate({body:counted,assign:{[people210]:{topic:'growth'}}}).routes.map(r=>[r.key,r.state,r.torn?.length])),[['growth','ask',2]]);
// Once a headcount has set the company size there is nothing to place, until somebody gives another one. It never joins the note before it.
const owed='Finance says we have 12 overdue invoices.\n';
assert.deepEqual(plain(context.simulate({body:owed+people210,team:{size:'mid'}}).routes.map(r=>[r.key,r.facts.length])),[['ar',1]]);
assert.deepEqual(plain(context.simulate({body:owed+counted,team:{size:'mid'}}).routes.map(r=>[r.topic.id,r.facts.length])),[['ar',1],['other',2]]);
assert.deepEqual(plain(context.simulate({body:'The CFO says cash is tight.\nProcurement reports to the CFO.\nFinance disagrees.'}).routes.map(r=>[r.topic.id,r.facts.length])),[['cash',1],['other',1]]);
// The first question settles the difference without telling one side what the other said. The usual one follows.
for(const [t,q] of [['Finance says we have 12 overdue invoices. Procurement says there are 20.',/^When you look at customer collections, what number/],['The CFO says the close takes five days. The Controller says ten.',/^With the monthly close, when does the clock start/],['The bank shows $480,000 in cash. NetSuite shows $430,000.',/^When you look at cash, what number/],['The warehouse says deliveries take six days. The buyer says ten.',/^With deliveries, when/],['Accounting says the close is on time. The CFO disagrees.',/last time/]]){
 const r=context.simulate({body:t}).routes[0];assert.match(context.question(r,r.main),q,t);assert.equal(context.alsoAsk(r,r.main)[0],r.topic.questions[r.at[r.main][0]]);
}
assert.equal(context.simulate({body:'The contract renews in May.'}).routes[0].facts[0].source,'Account note');
// Saying what changed, waving it off or agreeing settles it. So does the same length of time in other words.
for(const [t,want] of [['Receipts were a mess last year. Receipts are fine now.','ok'],['Receipts are fine. Last year they were a mess.','ok'],['The close takes five days. That’s fine with us.','ok'],['The close takes five days, but that’s fine.','ok'],
 ['Accounting says the close is on time. The Controller agrees.','ok'],['The Controller says the close takes five days. The CFO says it takes a week.','ask'],['Accounting says the close takes five days. The CFO says the reports arrive two days late.','ask'],
 ['The close takes five days. In December the close takes ten days.','ask']]){
 const r=context.simulate({body:t}).routes;assert.equal(r[0].state,want,t);assert.equal(r.some(x=>x.torn),false,t);
}
// An answer from the call settles a note that names nobody. It does not speak for the person a note names.
const closing=(body,note,state='')=>context.simulate({body,answers:{close:context.decide(context.simulate({body}).routes.find(r=>r.key==='close'),state,note)}}).routes.find(r=>r.key==='close');
assert.equal(closing('The close is always late.','The close is on time.').state,'ok');
assert.equal(closing(isLate,'The close is on time.').state,'ask');assert.equal(closing(isLate,'The close is on time.').torn.length,2);
assert.equal(closing(isLate,'The close is on time.','ruled').state,'ruled');assert.equal(closing(onTime+' '+isLate,'They checked the dates.','ruled').torn,null);
assert.equal(closing('The CFO says the close takes five days.','It takes ten days.').torn.length,2);assert.equal(closing('The close takes five days.','It takes ten days.').torn,null);
assert.deepEqual(plain(closing('The CFO says the close is on time.','The Controller says it isn’t.').torn.map(f=>f.source)),['Account note','Customer answer · Monthly close']);
// The speaker is not the topic. A team's name counts only when nothing else is named.
reads('The warehouse says the invoices are wrong.',{bills:'ask'});reads('The payroll manager says changes arrive late.',{payroll:'ask'});
reads('Accounting runs the monthly close. The CFO says it happens in the second week.',{close:'clue'});
reads('Approvals are slow. We needed photos, so I can’t promise I’d have said no.',{requests:'ask',unplaced:'unknown'});
reads('IT tells Procurement about unused software seats after renewal deadlines.',{vendors:'ask'});
// One line can lead two topics. The short plan shows it once, unless somebody told the second one differently.
for(const [more,want] of [['',['Shared costs','Receipts','Supplier invoices']],['Accounting says the close finishes on time.',['Shared costs','Monthly close','Receipts']]])
 assert.deepEqual(Array.from(context.shorter({body:'Three way splits take ten hours each month, so the CFO gets the report two days late.\n'+more+'\nWe chase missing receipts.\nSupplier invoices arrive late.'}).text.matchAll(/^\d\. (.+) · /gm),m=>m[1]),want);
// No practice account starts with a disagreement.
for(const x of context.examplesData)assert.equal(torn(x[1]).length,0,x[0]);

// A pasted brief. Headings, facts about the company and tasks for the reader stay in the notes and off the map.
const laid=(body,extra={})=>{const r=context.simulate({name:'Juniper Lane',body,...extra});return plain({on:r.routes.flatMap(x=>x.facts.map(f=>[x.topic.id,f.v,f.txt])),off:r.offMap})};
const brief=`## Company overview
**Juniper Lane** is a candle maker based in Tulsa. It sells through its own site and 40 gift shops.
Founded in 2016
Headcount: 85

### Your task
- Prepare for a 30 minute call with the Controller.
- You do not need to know every product.

Current state
1. Bills are typed in by hand.
2. The Controller approves every bill above five thousand dollars before
anyone can pay it.
● Store managers lose receipts.
Page 1 of 2`;
const spread=laid(brief);
assert.deepEqual(spread.off,['Company overview','Juniper Lane is a candle maker based in Tulsa.','It sells through its own site and 40 gift shops.','Founded in 2016','Headcount: 85','Your task','Prepare for a 30 minute call with the Controller.','You do not need to know every product.','Current state','Page 1 of 2']);
assert.deepEqual([...new Set(spread.on.map(x=>x[2]))],['Bills are typed in by hand.','The Controller approves every bill above five thousand dollars before anyone can pay it.','Store managers lose receipts.']);
for(const t of ['We are a software company.','A home cleaning service based in Tulsa.','The company is mid-sized and family owned.','It now covers eight markets in five states.','The company runs a home search site.','Next steps:','What we heard','Ramp so far','Who’s who','Who will be on the call:','dana@juniperlane.com','linkedin.com/in/dana-lee','Juniper Lane','You’re a Ramp Account Manager.','The finance team is four people.','Dana joined two years ago from a larger retailer.',
 'Customer Case Study','Meeting brief: Account Manager','Part 1: Discovery call','Section 2','Customer Call (25 minutes)','Call length: 25 minutes','Hi Dana,','Good luck!','We look forward to meeting you.','Your goal is to uncover pain and secure a next step.','Uncover their priorities and agree on a next step.','Please prepare any questions in advance.','What we are looking for','How we will evaluate you','Thank you for taking the time.','Below you will find the background for this call.','There is no need to prepare slides.'])assert.deepEqual(laid(t),{on:[],off:[t]},t);
assert.deepEqual(laid('Receipts are missing.\nBest,\nThe Partnerships Team\nTulsa Office').off,['Best,','The Partnerships Team','Tulsa Office']);assert.deepEqual(laid('Best,\nReceipts are missing.').off,['Best,']);
reads('You are frustrated with the close.',{close:'ask'});reads('Your task is to find out why adoption is slow.',{ramp:'ask'});reads('Goals (close in 5 days)',{close:'clue'});
// Anything that hints at a change or a problem stays on the map, and so does a line somebody put back or gave a number of their own.
for(const t of ['An agency runs their paid ads.','The company is losing money on shipping.','They plan to sell the business.','It was a scramble.','Our CFO is new.','Juniper Lane is a candle maker with constant delays.','Juniper Lane is a candle maker looking for a buyer.'])assert.deepEqual(laid(t).off,[],t);
reads('The company pays vendors late.',{pay:'ask'});reads('The finance team is still two people.',{staffing:'clue'});
for(const t of ['We are a software company.','Current state'])assert.deepEqual(laid(t,{assign:{[t]:{topic:'other'}}}).off,[]);
assert.deepEqual(laid('The company has 85 employees. Payroll says 98.').off,[]);
// Claude still gets every line.
assert.match(context.ask({name:'Juniper Lane',body:brief}),/\[Account note\] Founded in 2016/);
// A table keeps its headings, from a document or from Markdown.
for(const t of ['Metric\tPlan\tActual\nActive cards\t70\t45\nReceipts on time\t90%\t95%','| Metric | Plan | Actual |\n|---|---|---|\n| Active cards | 70 | 45 |\n| Receipts on time | 90% | 95% |'])
 assert.deepEqual(laid(t).on,[['ramp','ask','Active cards: Plan 70, Actual 45'],['receipts','ok','Receipts on time: Plan 90%, Actual 95%']]);
// How Ramp itself is going is a topic. "Ramp up" is a plan, and a Ramp product belongs to its own work.
for(const [t,want] of [['They moved to Ramp in March.','clue'],['Ramp is going well.','ok'],['Ramp isn’t going well.','ask'],['Adoption of Ramp is lower than they hoped.','ask'],['The CFO asked whether Ramp is worth it.','ask'],['People love Ramp.','ok'],['Employees are happy with the Ramp mobile app.','ok'],['Spend on Ramp is $40,000 a month against an expected $90,000.','ask']])reads(t,{ramp:want});
reads('They plan to ramp up hiring.',{growth:'clue'});reads('We need to ramp up production.',{unplaced:'unknown'});reads('Ramp Bill Pay is not set up yet.',{bills:'clue'});reads('Finance is happy with Ramp Bill Pay.',{bills:'ok'});
for(const t of ['She wants a clearer view of spending.','The CFO wants to see spend by department.','Finance wants to know where the money goes.'])reads(t,{budget:'clue'});
// Praise for one part of it and a problem with another are both true, unless two people see it differently.
assert.deepEqual(torn('Ramp is going well. Adoption of Ramp is lower than they hoped.'),[]);assert.deepEqual(torn('The CFO says Ramp is going well. The Controller says Ramp is hard to use.').map(x=>x[0]),['ramp']);
// A share or a goal says how it is going.
reads('Only 60 percent of transactions have a category.',{coding:'ask'});reads('Only 2 percent of bills are late.',{bills:'ok'});reads('Close = 12 days, goal 6',{close:'ask'});
// "It still takes nine" means little alone, so it is quoted with the note before it.
assert.match(context.shorter({body:'The Controller wants the close done in five days. It still takes nine.'}).text,/“The Controller wants the close done in five days\. It still takes nine\.”/);
// So does "Some wait a week", which is about the bills before it. "He types each one in, then emails it for approval" is about two topics.
const counts=t=>context.simulate({body:t}).routes.map(r=>r.key+' '+r.state+' '+r.facts.length).join(', ');
assert.equal(counts('AP receives 200 bills a month. Some wait more than a week.'),'bills ask 2');
assert.equal(counts('AP gets 200 bills a month. He types each one in, then emails the buyer for approval.'),'bills ask 2, requests ask 1');
// A promise that did not come true, the old way of working and a tool only some people use are all worth asking about.
assert.equal(counts('She told the CEO that Ramp is worth it. She has not seen that yet.'),'ramp ask 2');
assert.equal(counts('They chose Ramp in May. The Controller was not involved in the decision.'),'ramp ask 2');assert.equal(counts('The Controller was not involved in the decision.').startsWith('note:'),true);
for(const [t,want] of [['The team still exports transactions into Excel.',{sync:'ask'}],['AP keys invoices into NetSuite.',{bills:'ask',sync:'ask'}],['AP no longer keys invoices into NetSuite.',{bills:'clue',sync:'clue'}],['The marketing team still puts ad spend on an old Amex.',{cards:'ask'}],['The books closed on the 14th.',{close:'clue'}],['The CFO is getting a lot of questions about receipts.',{receipts:'ask'}],
 ['About 60% of employees have activated their cards.',{ramp:'ask'}],['About 95% of employees have activated their cards.',{ramp:'clue'}],['Half the team uses Ramp.',{ramp:'ask'}],['Adoption is at 40 percent.',{ramp:'ask'}],['Their contract includes Ramp cards.',{ramp:'clue'}]])reads(t,want);
// More plain ways to say it. A card of your own can be the company's, and "fixed" is no good news when somebody does it by hand each time.
for(const [t,want] of [['Transactions are categorized automatically.',{coding:'clue'}],['Rules put each charge in the right account.',{coding:'clue'}],['The money landed in the right account.',{unplaced:'unknown'}],['Closing a month took 17 days.',{close:'clue'}],['The old Amex account was closed last month.',{cards:'clue'}],
 ['Two vendors give a discount for paying early.',{pay:'clue'}],['They think they need one more hire.',{staffing:'clue'}],['Each store manager has their own card.',{cards:'clue'}],['Employees buy supplies with their own cards.',{repay:'clue'}],
 ['There is no written expense policy.',{requests:'ask'}],['The expense policy asks for a receipt.',{receipts:'clue'}],['The sync broke twice in March.',{sync:'ask'}],['The entries from the sync were fixed one by one.',{sync:'ask'}],['The sync was fixed last month.',{sync:'ok'}],
 ['The close still has mistakes.',{close:'ask'}],['The close runs without mistakes.',{close:'ok'}],['The accountants go after people for receipts.',{receipts:'ask'}],['The app reminds people to add a receipt.',{receipts:'clue'}],['We reminded them about the invoice.',{bills:'clue'}],['AP goes after them for approvals.',{bills:'ask',requests:'ask'}],['Matching takes most of the last week of the month.',{recon:'ask'}]])reads(t,want);
// The topic a sentence names first comes first. "Day to day" is not a handoff.
assert.equal(context.simulate({body:'Bills are still typed into QuickBooks by hand.'}).routes[0].key,'bills');
assert.equal(!!context.simulate({body:'The Controller runs the day to day work with one Staff Accountant.'}).routes[0].source,false);
// A short file can go into the notes whole. A PDF page keeps its headings, joins wrapped lines and separates table cells.
const row=(y,size,...cells)=>cells.map(([x,str,width],i)=>({str,width,height:size,transform:[size,0,0,size,x,y],hasEOL:i===cells.length-1}));
assert.equal(context.pdfLines([...row(700,16,[72,'Company overview',130]),...row(670,12,[72,'Juniper Lane makes candles and sells them in 40 gift',400]),...row(655,12,[72,'shops. The same two people type in every bill by hand.',395]),...row(640,12,[72,'- Receipts go missing for most of the trips that people take.',398]),...row(610,12,[72,'Active cards',70],[250,'70',14],[330,'45',14])]),
 'Company overview\nJuniper Lane makes candles and sells them in 40 gift shops. The same two people type in every bill by hand.\n- Receipts go missing for most of the trips that people take.\nActive cards\t70\t45');
assert.equal(context.pdfLines([]),'');
assert.deepEqual(context.htmlText('<table><tr><td><p>Active cards</p></td><td>70</td></tr></table>').split('\n')[0].split('\t').map(x=>x.trim()),['Active cards','70','']);

// Asking Claude. Only the private copy can, so the replies here are written by hand and test what the app does with them.
const notes=(...rows)=>rows.join('\n');
const quill=notes(hand,'Department heads keep blowing past their numbers.','Marketing is waiting to book an event.','Procurement reports to the CFO.','Our travel process runs smoothly.');
const asked=context.ask({name:'Quillback Outfitters',body:quill,assume:'Approvals may be slow.',answers:reply('Fine. The team hates month end.','ruled','recon',quill)});
assert.match(asked,/\n1\. \[Your assumption\] Approvals may be slow\.\n2\. \[Account note\] Accounting matches card statements by hand\.\n/);
assert.match(asked,/REPORTING LINES\nProcurement reports to the CFO\.\n/);assert.doesNotMatch(asked,/\d\. \[Account note\] Procurement reports/);
assert.match(asked,/ALREADY DECIDED\nReconciliation\. The customer ruled this out\./);assert.match(asked,/\[Customer answer · Reconciliation\] The team hates month end\./);
assert.doesNotMatch(asked,/Quillback/);
for(const t of Object.values(topics))assert.equal(asked.includes('\n'+t.id+': '),t.id!=='other',t.id);
// Says what each note is about. Notes that are left out keep their place.
const says=(props,about,ideas=[])=>context.answer(props,list=>({notes:list.flatMap((txt,i)=>about[txt]?[{n:i+1,about:about[txt][0],tone:about[txt][1]}]:[]),ideas}));
const moved=x=>x.moves.map(m=>[m.txt,m.was,m.will]),spots=x=>Object.fromEntries(x.routes.map(r=>[r.key.startsWith('note:')?'unplaced':r.key,r.state]));
const over='Department heads keep blowing past their numbers.';
let got=says({body:quill},{[over]:[['budget'],'problem'],[hand]:[['recon'],'problem'],'Our travel process runs smoothly.':[['travel'],'working']});
assert.deepEqual(plain(moved(got)),[[over,'Check this note','Budgets and forecasts · Ask here']]);
let map=context.approve(got.moves);
assert.deepEqual(spots(map),{recon:'ask',budget:'ask',travel:'ok'});assert.equal(map.moves.length,0);assert.ok(map.fresh);
assert.equal(map.routes.find(r=>r.key==='budget').facts.find(f=>f.txt===over).by,'claude');
// Nothing is invented. Unknown workflows and note numbers are dropped, and so is an idea without a note behind it.
const idea=(numbers,extra={})=>({title:'Spending is seen too late',why:'Both notes point to late reports.',notes:numbers,who:'the Controller',ask:'What happened last month?',unless:'Reports arrive on time.',...extra});
const raw=ideas=>context.answer({body:quill,assume:'Approvals may be slow.'},()=>({notes:[{n:1,about:['requests','magic','other']},{n:99,about:['budget']},{n:2,about:'recon'}],ideas}));
got=raw([idea([2,3]),idea([99]),idea([1]),idea([2],{ask:''}),idea([3],{why:'They lost $4,000 in 3 days.'}),idea([4]),idea([5])]);
assert.deepEqual(plain(got.notes),[['Approvals may be slow.',['requests'],'']]);
assert.deepEqual(plain(got.ideas.map(x=>x.facts)),[[hand,over],[over],['Marketing is waiting to book an event.']]);
assert.equal(got.ideas[0].who,'Controller');assert.deepEqual(plain(got.ideas.map(x=>x.odd)),[[],['4,000','3'],[]]);
for(const bad of [null,{},[],{notes:'x',ideas:[null,{}]}])assert.throws(()=>context.answer({body:quill},()=>bad),e=>e.code==='invalid_json');
// A mapping made by hand stays. So does a note that the user chose to leave where it is.
assert.equal(says({body:quill,assign:{[over]:{topic:'close'}}},{[over]:[['budget'],'problem']}).moves.length,0);
assert.equal(says({body:quill},{[over]:[['budget'],'problem']}).moves.length,1);assert.equal(context.keep(over).length,0);
// Two workflows, a change of tone only, and a note that fits nowhere.
got=says({body:quill},{[over]:[['budget','close'],'problem'],[hand]:[['recon'],'working'],'Our travel process runs smoothly.':[[],'unclear']});
assert.deepEqual(plain(moved(got)),[[hand,'Reconciliation · Ask here','Reconciliation · Working well'],[over,'Check this note','Budgets and forecasts and Monthly close · Ask here'],['Our travel process runs smoothly.','Business travel','No workflow fits']]);
assert.deepEqual(spots(context.approve(got.moves)),{budget:'ask',close:'ask',unplaced:'unknown',recon:'ok'});
// A possible risk or an assumption never becomes a reported problem.
const risk='Teams may ask for things in a new way next year.';
got=says({body:risk},{[risk]:[['requests'],'problem']});
assert.equal(got.moves[0].will,'Purchase approvals');assert.equal(context.approve(got.moves).routes[0].state,'clue');
// A new problem inside an answer gets its own lead and the decision stands. The rest of the answer is not repeated.
const part='That part works.';
got=says({body:hand,answers:reply(part+' '+over)},{[hand]:[['recon'],'problem'],[part]:[['recon'],'working'],[over]:[['budget'],'problem']});
assert.deepEqual(plain(moved(got)),[[over,'Check this note','Budgets and forecasts · Ask here']]);
assert.deepEqual(spots(context.approve(got.moves)),{budget:'ask',recon:'ruled'});
// An answer that contradicts the decision reopens it, and a note never leaves a lead that has a recorded answer.
const still='It still eats two days a month.';
got=says({body:hand,answers:reply(still)},{[still]:[['recon'],'problem'],[hand]:[['cards'],'problem']});
assert.deepEqual(plain(moved(got)),[[hand,'Reconciliation','Reconciliation and Card providers'],[still,'Not on the map','Reconciliation · Ask here']]);
assert.equal(spots(context.approve(got.moves.filter(m=>m.txt===still))).recon,'ask');
// A note that also names the outside accountant keeps that reporting line wherever it is filed.
const cpa='Our outside CPA waits weeks for missing receipts.';
got=says({body:cpa},{[cpa]:[['review'],'problem']});assert.equal(got.moves.length,1);
map=context.approve(got.moves);assert.deepEqual(spots(map),{review:'ask'});assert.deepEqual(plain(map.reports),[{who:'cpa',boss:'',txt:cpa}]);
// An idea goes away with its notes.
got=says({body:quill},{[hand]:[['recon'],'problem']},[idea([1,2])]);assert.equal(context.approve([]).ideas.length,1);
got=says({body:quill},{[hand]:[['recon'],'problem']},[idea([1,2])]);context.simulate({body:hand,reading:got});assert.equal(context.approve([]).ideas.length,0);assert.equal(context.approve([]).fresh,false);
// Practice calls. The replies here are written by hand and test what the app does with them.
const staff={body:quill,assume:'Approvals may be slow.'},{am,vp}=context.catalog.roles;
const caseAsk=context.practiceCase(staff,['am'],'recon');
assert.match(caseAsk,/PERSON 1\nSenior Accounting Manager/);assert.match(caseAsk,/\nReconciliation\. /);assert.match(caseAsk,/\[Your assumption\] Approvals may be slow\./);assert.doesNotMatch(caseAsk,/PERSON 2/);
assert.doesNotMatch(caseAsk.split('OTHER PEOPLE THERE')[1].split('\n')[1],/Senior Accounting Manager/);
const pairAsk=context.practiceCase(staff,['am','vp'],'recon');
assert.match(pairAsk,/PERSON 2\nVP of Finance/);assert.match(pairAsk,/THE CALL\nFirst meeting\./);assert.doesNotMatch(pairAsk.split('OTHER PEOPLE THERE')[1].split('\n')[1],/VP of Finance/);
const desk=[{kind:'consequence',text:'The close waited two days.',earn:'what waits?'},{kind:'process',text:'We match four statements.',earn:'what happens on Friday'},{kind:'magic',text:'We use a shared sheet.'},{kind:'size',text:'It takes six hours.',earn:'how long'},{text:''}];
const made={opening:[{who:1,say:'Hi there.'}],people:[{surface:'All fine.',remark:'Fridays, you know.',pushback:'We have no spare time.',facts:desk}],fit:true,why:'The cards arrive in different formats.',unknown:[{what:'Which budgets moved.',who:'VP of Finance'},{what:'x'}]};
const kase=context.readCase(made,1);
assert.deepEqual(plain(kase.facts.map(f=>[f.kind,f.earn])),[['process','what happens on Friday'],['process',''],['size','how long'],['consequence','what waits']]);
assert.equal(kase.unknown.length,1);
for(const bad of [null,{},{...made,opening:[]},{...made,people:[{facts:[{text:'One.'}]}]}])assert.throws(()=>context.readCase(bad,1),e=>e.code==='invalid_json');
assert.throws(()=>context.readCase(made,2),e=>e.code==='invalid_json');
const turn=(me,t,who=0)=>me?{me,t}:{me,who,t};
const call={team:[{id:'am',...am}],limit:25,about:'',topic:'Reconciliation',style:'guarded',case:kase,turns:[turn(false,'Hi there.'),turn(true,'What happens on Friday?'),turn(false,'We match four statements.'),turn(true,'So that delays the close?'),turn(false,'Sometimes.')]};
const sent=context.talkMessages(call);
assert.deepEqual(plain(sent.map(m=>m.role)),['user','assistant','user','assistant','user','assistant']);assert.match(sent[0].content,/It takes six hours\. Comes out when asked: how long\./);assert.doesNotMatch(sent[0].content,/time is up|three minutes/);
const spent=n=>context.talkMessages({...call,turns:Array.from({length:n},(_,i)=>i%2?turn(true,'word '.repeat(70)):turn(false,'word '.repeat(70)))})[0].content;
assert.match(spent(41),/about three minutes left/);assert.match(spent(46),/time is up/);
assert.match(context.coachPrompt(call),/\n4\. \[Account manager\] So that delays the close\?\n/);assert.doesNotMatch(context.coachPrompt(call),/both means/);
// A comment that points at a missing line, or at the wrong speaker, is dropped. Nothing counts as learned without the customer's own line.
const coach=(x,s=call)=>context.readCoach({focus:'Follow up.',next:'What happened last Friday?',facts:[{n:1,heard:'full',line:3},{n:2,heard:'full',line:2},{n:3,heard:'full',line:9},{n:4,heard:'hint',line:5}],checks:[{id:'step',result:'yes',line:3},{id:'depth',result:'yes',line:4,why:'You went on.'},{id:'worry',result:'skip'},{id:'both',result:'yes',line:2},{id:'magic',result:'yes',line:2}],moments:[{line:5,kind:'shallow',why:'You accepted it.',better:'What did it hold up?'},{line:4,kind:'leading',why:'It held the answer.',better:'What happens next?'},{line:4,kind:'signal',why:'Wrong side.'},{line:40,kind:'good',why:'No such line.'},{line:2,kind:'good',why:'Open.',better:'x'},{line:3,kind:'magic',why:'x'}],person:{who:'the Controller',why:'They own the close.'},fit:{answer:'maybe'},...x},s);
const coached=coach();
assert.deepEqual(plain(coached.facts.map(f=>f.heard)),['full','no','no','hint']);assert.deepEqual(plain(coached.moments.map(m=>[m.line,m.kind,m.better])),[[2,'good',''],[4,'leading','What happens next?'],[5,'shallow','What did it hold up?']]);
assert.deepEqual(plain(coached.checks.map(x=>[x.id,x.result])),[['depth','yes'],['step','partly']]);
assert.equal(coached.person.who,'Controller');assert.equal(coached.fit.answer,'unclear');assert.equal(coach({person:null}).person,null);assert.equal(coach({person:{who:'Senior Accounting Manager'}}).person,null);
for(const bad of [{focus:''},{next:4},{facts:'x'}])assert.throws(()=>coach(bad),e=>e.code==='invalid_json');
// Two people on one call. Each line keeps its speaker, on the way in and on the way out.
const duo={...call,team:[{id:'am',...am},{id:'vp',...vp}],about:'First meeting.',case:context.readCase({...made,opening:[{who:2,say:'Hello.'},{who:1,say:'Hi.'}],people:[made.people[0],{surface:'Growing.',remark:'I like to know by day five.',pushback:'Not before launch.',facts:[{kind:'impact',text:'I held back an order.',earn:'what you had to decide'}]}]},2)};
duo.turns=[...duo.case.opening,turn(true,'Accounting, what happens on Friday? And VP, what waits?'),...context.splitReply('**Senior Accounting Manager:** We match.\nIt is slow.\n\nVP of Finance: I wait.',duo.team)];
assert.deepEqual(plain(duo.turns.map(t=>[t.me?'me':t.who,t.t])),[[1,'Hello.'],[0,'Hi.'],['me','Accounting, what happens on Friday? And VP, what waits?'],[0,'We match. It is slow.'],[1,'I wait.']]);
assert.deepEqual(plain(context.splitReply('Fine.',duo.team)),[{me:false,who:0,t:'Fine.'}]);assert.equal(context.splitReply('VP of Finance:\nYes.',duo.team)[0].t,'Yes.');assert.equal(context.splitReply(' ',duo.team).length,0);
const duoSent=context.talkMessages(duo);
assert.deepEqual(plain(duoSent.map(m=>m.role)),['user','assistant','user','assistant']);assert.equal(duoSent[1].content,'VP of Finance: Hello.\nSenior Accounting Manager: Hi.');
assert.match(context.coachPrompt(duo),/\n5\. \[VP of Finance\] I wait\.\n/);assert.match(context.coachPrompt(duo),/both means they/);
assert.ok(context.shares(duo).every(x=>x.part>0));assert.equal(context.nextPerson(duo),undefined);
assert.equal(coach({facts:[{n:1,heard:'no'}],checks:[{id:'both',result:'yes',line:3}]},duo).checks[0].id,'both');
// One problem followed to a second person. Both calls count toward the layers, and the layers nobody there would know say so.
const first={...call,coach:coached},second={...call,team:[{id:'vp',...vp}],before:first,case:context.readCase({...made,people:[{facts:[{kind:'process',text:'I read the pack.'},{kind:'consequence',text:'I paused a hire.'},{kind:'outcome',text:'Numbers by day three.'}]}]},1)};
second.coach=context.readCoach({focus:'x',next:'y',facts:[{n:2,heard:'full',line:3},{n:3,heard:'no'}]},second);
const depth=s=>Object.fromEntries(context.depths(s).map(x=>[x.id,x.state])),blank={problem:'none',cause:'none',impact:'none',urgency:'none'};
assert.deepEqual(depth(first),{...blank,size:'no',consequence:'hint',outcome:'none'});assert.deepEqual(depth(second),{...blank,size:'no',consequence:'full',outcome:'no'});
context.simulate(staff);assert.equal(context.nextPerson(first),'vp');assert.equal(context.nextPerson(second),'am');
assert.match(context.casePrompt(['vp'],null,'open','real','',first),/WHAT THE SENIOR ACCOUNTING MANAGER KNOWS\nWe match four statements\./);
assert.match(context.coachPrompt(second),/THE CALL BEFORE THIS ONE, WITH THE SENIOR ACCOUNTING MANAGER/);
// A call saved by the first version still opens.
const old=context.upgrade({id:'o',who:{id:'am',...am},topic:'',style:'open',case:{opening:'Hi.',surface:'Fine.',remark:'x',facts:[{kind:'size',text:'A day.',earn:''}],unknown:[],fit:false,why:''},turns:[{me:false,t:'Hi.'},{me:true,t:'Hello?'}],coach:null});
assert.equal(old.team[0].id,'am');assert.equal(context.talkMessages(old).length,3);assert.match(context.coachPrompt(old),/\[Senior Accounting Manager\] Hi\./);
// Spoken lines count their real time, typed ones their words, and only spoken ones say how someone sounded.
const loud={...duo,turns:[...duo.turns,{me:true,t:'Um, you know, what happened the last time you matched the four statements by hand?',ms:9000,lead:3000,heard:true},{me:true,t:'And who had to wait for the number while you were working on it?',ms:6000,lead:1000,heard:true}]};
assert.ok(Math.abs(context.minutes(loud)-context.minutes(duo)-.25)<.001);assert.equal(context.delivery(duo),null);
assert.deepEqual(plain(context.delivery(loud)),{pace:160,longest:9,fillers:2,which:['um','you know']});
assert.match(context.coachPrompt(loud),/Never comment on spelling/);assert.doesNotMatch(context.coachPrompt(duo),/out loud and a computer/);assert.match(context.talkMessages(loud)[0].content,/a word may be wrong/);
// A practice call never reaches the notes, the map or what Ask Claude reads.
assert.deepEqual(spots(context.simulate({...staff,practice:[{...duo,id:'a'}]})),spots(context.simulate(staff)));
assert.doesNotMatch(context.ask({...staff,practice:[{...call,id:'a',coach:coached}]}),/four statements/);

{// The pain funnel. Every topic has its own question for the background, each layer and what they tried.
const {stages,layers,funnels,frames,dealSteps,background,stageAsk,stageWho,noteFor,learned,layerState,nextStage,reachOf,moneyOf,dollars}=context.pain;
for(const k of Object.keys(topics)){assert.equal(funnels[k]?.length,layers.length+2,k);assert.equal(new Set(funnels[k]).size,layers.length+2,k)}
// Every framework reads the same answers.
for(const f of Object.values(frames))for(const k of f.groups.flatMap(g=>g[1]))assert.ok(stages[k]||dealSteps[k]||background[k],k);
const deep=(pain,extra={},body=hand)=>context.simulate({body,answers:{recon:{state:'',note:'',signature:'',pain,...extra}}}).routes;
const dug=(...x)=>deep(...x).find(r=>r.key==='recon');
const top=dug({size:'Six hours every Friday.'});
assert.equal(learned(top).join(),'size');assert.equal(stageWho(top,'problem'),'am');assert.equal(stageWho(top,'consequence'),'am');assert.equal(stageWho(top,'impact'),'vp');
// A thin answer is partly answered and comes first. You can overrule that.
assert.equal(layerState(dug({size:'A lot.'}),'size'),'part');assert.equal(nextStage(dug({size:'A lot.'})),'size');
assert.equal(layerState(dug({size:'A lot.'},{dig:{size:false}}),'size'),'got');
assert.equal(layerState(dug({impact:'It is annoying.'}),'impact'),'part');assert.equal(layerState(dug({impact:'We paused a campaign.'}),'impact'),'got');
// Impact rises only with what the customer said, and "nothing" does not raise it.
assert.equal(reachOf({}),0);assert.equal(reachOf({size:'Six hours.'}),0);assert.equal(reachOf({problem:'Charges go missing.'}),1);
assert.equal(reachOf({problem:'Charges go missing.',consequence:'Nothing really waits.'}),1);
assert.equal(reachOf({problem:'Charges go missing.',impact:'We delayed a hire.'}),3);assert.equal(reachOf({impact:'We delayed a hire.',urgency:'The board meets in May.'}),3);assert.equal(reachOf({impact:'We delayed a hire.',urgency:'We need the plan before the board meets in May.'}),4);
// Money needs every part. A number is a guess until the customer gave it.
const sum=moneyOf({people:'2',hours:'3',times:'1',unit:'week',rate:'50',said:['people','hours']});
assert.equal(sum.total,15600);assert.equal(sum.guesses.join(),'times,rate');assert.equal(dollars(sum.total),'$16,000');
assert.equal(moneyOf({people:'2',hours:'3'}).total,0);assert.equal(moneyOf({people:'2',hours:'3'}).missing.join(),'times,rate');
assert.equal(moneyOf({other:'500',said:['other']}).total,500);assert.equal(moneyOf(undefined).total,0);
// A note is offered as an answer, never counted as one. An assumption is not offered.
const weekly=cases('Accounting matches statements by hand every Friday.').routes[0];
assert.equal(learned(weekly).length,0);assert.ok(noteFor(weekly,'size')&&noteFor(weekly,'problem'));assert.equal(noteFor(weekly,'impact'),'');
assert.equal(noteFor(context.simulate({assume:'We match statements by hand every Friday.'}).routes[0],'size'),'');
// A new problem inside a funnel answer gets its own topic. A passing mention does not.
assert.equal(deep({cause:'Receipts are always missing.'}).find(r=>r.key==='receipts')?.state,'ask');
assert.equal(deep({process:'We download the file from the Amex card site.'}).some(r=>r.key==='cards'),false);
// Recording an outcome keeps the funnel.
assert.equal(context.decide(top,'yes','Confirmed').pain.size,'Six hours every Friday.');
// Funnel answers count toward product fit. They never replace the confirmation.
const known={bills:{state:'yes',note:'Slow',signature:route.sig,pain:{process:'Email and a sheet',impact:'Late fees'}}};
const gaps=answers=>context.fits({body:late,products:{billpay:{status:'none'}},answers}).billpay.missing.map(m=>m[0]).join();
assert.equal(gaps(known),'decision');assert.equal(gaps({bills:{...known.bills,state:''}}),'problem,decision');}
// Where the parts meet. Claude hears about the company only what you set, never the example roles.
{const staffed={body:quill,team:{size:'small',industry:'goods',names:{vp:'Dana Lee'}}},told=context.ask(staffed);
assert.match(told,/\nABOUT THE COMPANY\nSize\. 20 to 99 people\nIndustry\. Physical products\nLikely roles, not all confirmed\. .*Dana Lee, VP of Finance/);assert.match(told,/Use a title from the company’s roles/);
assert.doesNotMatch(told,/Treasury/);assert.doesNotMatch(context.ask({body:quill}),/ABOUT THE COMPANY/);
assert.match(context.ask({body:quill,team:{names:{vp:'Dana Lee'}}}),/\nPeople\. Dana Lee, VP of Finance\n/);
const pairUp=context.practiceCase(staffed,['ctrl','vp'],'recon');
assert.match(pairUp,/PERSON 2\nVP of Finance, .*\nName: Dana Lee\n/);assert.match(pairUp,/Size\. 20 to 99 people/);assert.match(pairUp,/Give no one else a name/);
assert.doesNotMatch(pairUp.split('OTHER PEOPLE THERE')[1].split('\n')[1],/Dana Lee|Senior Accounting Manager/);
// Without a Senior Accounting Manager, the call after Finance goes to whoever does that work.
context.simulate({body:hand,team:{size:'tiny'}});assert.equal(context.nextPerson({team:[{id:'vp'}],case:{facts:[]}}),'gl');
// Funnel answers reach Claude, and stay with their topic unless they name a problem in another one.
const deeper={body:hand,answers:{recon:{state:'',note:'',signature:'',pain:{size:'Six hours every Friday.',process:'We download the file from the Amex card site.',consequence:'The board pack goes out without the numbers.'}}}};
assert.match(context.ask(deeper),/\[Customer answer · Reconciliation\] Six hours every Friday\./);
got=says(deeper,{[hand]:[['recon'],'problem'],'Six hours every Friday.':[['recon'],'problem'],'We download the file from the Amex card site.':[['cards'],'unclear'],'The board pack goes out without the numbers.':[['strategy'],'problem']});
assert.deepEqual(plain(moved(got)),[['The board pack goes out without the numbers.','Not on the map',topics.strategy.name+' · Ask here']]);
// A topic the customer has talked about stays ahead of one that its own answers raised.
assert.deepEqual(Array.from(context.simulate({body:hand,answers:{recon:{state:'',note:'',signature:'',pain:{cause:'Receipts are always missing.'}}}}).routes,r=>r.key),['recon','receipts']);
// Each funnel answer is read as its own sentence.
assert.deepEqual(Array.from(context.seen('billpay',context.simulate({body:late,answers:{bills:{state:'',note:'Slow',signature:'',pain:{process:'We tried Ramp Bill Pay',size:'Two days a week'}}}})),x=>x.txt),['We tried Ramp Bill Pay']);
// The short plan. Three things to ask, and it picks up where the funnel stopped.
const lines=x=>x.text.split('\n'),many=notes(hand,'We chase missing receipts.','Supplier invoices arrive late.','Marketing is waiting to book an event.');
let short=context.shorter({body:many});assert.equal(lines(short).filter(x=>/^\d\. /.test(x)).length,3);assert.equal(lines(short).filter(x=>/^Then /.test(x)).length,1);assert.ok(lines(short).some(x=>/^If “Caught an error”/.test(x)));assert.doesNotMatch(short.html,/layers answered/);
short=context.shorter({body:hand,answers:deeper.answers});assert.ok(/^Ask the Senior Accounting Manager  When you matched the last statement, what did you catch, if anything\?$/m.test(short.text));assert.match(short.html,/2 of 7 layers answered/);
// Claude's idea leads and leaves room for two topics. One with a number that is not in the notes waits in the full plan.
got=says({body:many},{[hand]:[['recon'],'problem']},[idea([1,2])]);short=context.shorter({body:many,reading:got});
assert.match(short.html,/Claude’s idea\./);assert.equal(lines(short).filter(x=>/^\d\. /.test(x)).length,2);assert.match(short.text,/Claude’s idea, not confirmed\. Spending is seen too late\nAsk the Controller/);
// It leads only when the person it is for is in the meeting, and the others still get a question.
short=context.shorter({body:many,reading:got,meeting:{who:['ctrl','vp'],minutes:15}});assert.match(short.text,/Claude’s idea, not confirmed\. .* \(11 min\)\nAsk the Controller.*\nThen bring in the VP of Finance/);
assert.doesNotMatch(context.shorter({body:many,reading:got,meeting:{who:['am'],minutes:15}}).text,/Claude’s idea/);
got=says({body:many},{[hand]:[['recon'],'problem']},[idea([1,2],{why:'They lost $4,000.'})]);assert.doesNotMatch(context.shorter({body:many,reading:got}).html,/Claude’s idea\./)}
// Who is in the meeting and for how long. Fewer topics when time is short, everyone gets a question, and only people who are there are asked.
{const wrong='Expenses keep landing in the wrong department.',body=['Accounting spends every Friday matching statements by hand.','Supplier invoices arrive late.',wrong,'We use four different card providers.'].join('\n');
const plan=(who,minutes,more={})=>context.shorter({body,meeting:{who,minutes},...more}).text,heads=t=>t.split('\n').filter(x=>/^\d\. /.test(x)),asked=t=>t.split('\n').filter(x=>/^(?:Ask|Then bring in) the /.test(x));
const usual=context.shorter({body}).text;
for(const odd of [undefined,null,{},{who:'am',minutes:'soon'},{who:['nobody',7],minutes:-5}])assert.equal(context.shorter({body,meeting:odd}).text,usual);
let t=plan(['vp','am'],25);assert.equal(heads(t).length,1);assert.match(t,/^Backup if that one is fine\. /m);assert.match(heads(t)[0],/Cost categories/);assert.match(t,/^25 minutes with the VP of Finance and the Senior Accounting Manager$/m);
assert.match(t,/^Ask the Senior Accounting Manager/m);assert.match(t,/^Then bring in the VP of Finance/m);assert.ok(asked(t).every(x=>/VP of Finance|Senior Accounting Manager/.test(x)));
for(const n of [10,15,25,30,45,60]){const x=plan(['vp','am'],n);assert.equal([...x.matchAll(/\((\d+) min\)/g)].reduce((a,m)=>a+ +m[1],0),n);assert.equal(heads(x).length,n>30?3:1)}
// The one who does the work is missing. Someone else is asked, and the plan says so.
assert.match(plan(['ap'],15),/Supplier invoices/);t=plan(['treas'],15);assert.match(t,/Ask the Treasury Manager/);assert.match(t,/Not in the meeting: the Accounts Payable Specialist/);
assert.match(plan(['hr'],15),/priorities for the next six months/);
// Confirmed comes first, and a possible problem never passes one from the notes.
const bills=context.simulate({body}).routes.find(r=>r.key==='bills');
assert.match(heads(plan(['vp','am'],25,{answers:{bills:{state:'yes',note:'Slow',signature:bills.sig}}}))[0],/Supplier invoices/);
t=plan(['vp','am'],60);assert.doesNotMatch(t,/Card providers/);
// Once they have talked, it picks up at the first open layer that someone there can answer.
const pain={problem:'Marketing charges land in Sales every week.',cause:'Nobody asks the buyer which team it is for.',size:'It happens 12 times every month.',consequence:'The team redid the report before it went out.'};
t=plan(['vp','am'],15,{answers:{coding:{state:'',note:'',signature:'',pain}}});assert.match(t,/Ask the VP of Finance  What did that team’s budget/);assert.match(t,/Then bring in the Senior Accounting Manager/)}
// Recommending one change. It is the account manager's plan, so it never counts as something the customer said.
{const {starters,recPeople,recGaps,recAllowed,recLines,recNotes,recTopic,recText,checksFor,recChecks}=context.advise;
for(const k of Object.keys(topics))assert.ok(starters[k]?.change&&starters[k].start&&starters[k].team,k+' example');
const rec={change:'Name one approver for each bill.',start:'The supplier whose bills sit longest',keep:'your check on new suppliers',team:'fewer than five bills wait on Friday',finance:'you know what is owed by day three',when:'in two weeks',at:1};
const at=(state,extra={},more={})=>context.simulate({body:late,products:{billpay:{status:'none'}},answers:{bills:{state,note:'Slow',signature:route.sig,pain:{process:'Email and a sheet',problem:'Bills sit in an inbox.',impact:'We paid late fees.'},rec:{...rec,...extra}}},...more});
let r=at('').routes.find(x=>x.key==='bills');
assert.equal(context.simulate({body:late,answers:{bills:{rec:{...rec,change:'Chase missing receipts sooner'}}}}).routes.map(x=>x.key+x.state).join(),context.simulate({body:late}).routes.map(x=>x.key+x.state).join());
// The words finish the sentence they were typed into, and quote only what was recorded.
const all=recText(r).join('\n');
assert.match(all,/Only if they confirm the problem/);assert.match(all,/I’d suggest we name one approver for each bill\./);assert.match(all,/start with the supplier whose/);assert.match(all,/You said “Bills sit in an inbox” and “We paid late fees”/);
assert.match(all,/We’d know it worked if you know what is owed by day three, and if fewer than five/);
const who=recPeople(r);assert.notEqual(who.team,who.finance);assert.equal(recNotes(r).length,0);
// A product waits for a confirmed problem and every product check, even when one was chosen earlier.
assert.deepEqual(Array.from(recGaps(r),g=>g.id).slice(0,2),['confirmed','cause']);
r=at('',{product:'billpay'}).routes.find(x=>x.key==='bills');assert.equal(recAllowed(r).length,0);assert.doesNotMatch(recText(r).join(),/Bill Pay/);
r=at('yes',{product:'billpay'}).routes.find(x=>x.key==='bills');assert.equal(recAllowed(r).some(x=>x.id==='billpay'),false);assert.equal(recGaps(r).some(g=>g.id==='confirmed'),false);
at('yes');const sig=context.fits({body:late,products:{billpay:{status:'none'}},answers:{bills:{state:'yes',note:'Slow',signature:route.sig,pain:{process:'Email and a sheet',problem:'Bills sit in an inbox.',impact:'We paid late fees.'}}}}).billpay.sig;
r=at('yes',{product:'billpay'},{products:{billpay:{status:'none',decision:'yes',reason:'Checked',sig}}}).routes.find(x=>x.key==='bills');
assert.ok(recAllowed(r).some(x=>x.id==='billpay'));assert.match(recText(r).join(),/Bill Pay could help with that\. I’d check your plan/);
// Advice on a thin plan, two at a time.
assert.match(recNotes(r,{change:'Move to Ramp Bill Pay'})[0],/names a product/);assert.equal(recNotes(r,{change:'Do it'}).length,2);assert.match(recNotes(r,{...rec,team:'it is faster',finance:'it is clearer'})[0],/number or a day/);
// The plan shows it before the close. An empty plan offers it, and a ruled out topic drops it.
let plan=context.shorter({body:late,answers:{bills:{rec}}});assert.match(plan.html,/Then suggest one change/);assert.ok(plan.text.indexOf('I’d suggest we')<plan.text.indexOf('Close.')&&plan.text.includes('I’d suggest we'));
plan=context.shorter({body:late});assert.match(plan.html,/Plan one change to suggest/);assert.doesNotMatch(plan.text,/suggest we/);
assert.equal(recTopic([]),undefined);
// Practicing it. The customer knows what was said and does not know the plan. The coach knows both and uses its own list.
const saying={...duo,rec:{said:['Problem. Bills sit in an inbox.'],plan:['Suggest. Name one approver.']}},heardBy=context.talkMessages(saying)[0].content;
assert.match(heardBy,/Bills sit in an inbox/);assert.doesNotMatch(heardBy,/Name one approver/);
assert.match(context.coachPrompt(saying),/Name one approver/);assert.match(context.coachPrompt(saying),/"id":"recap"/);assert.equal(checksFor(saying).join(),Object.keys(recChecks).join());assert.ok(!checksFor(duo).includes('voices'));
assert.equal(coach({facts:[{n:1,heard:'no'}],checks:[{id:'voices',result:'yes',line:3},{id:'depth',result:'yes',line:3}]},saying).checks.map(c=>c.id).join(),'voices');
context.simulate({body:hand});const made2=context.casePrompt(['am','vp'],r,'open','real','',null,saying.rec);assert.match(made2,/Name one approver/);assert.doesNotMatch(made2,/undefined/)}
// Backup and restore. One file moves every company whole, and nothing is replaced without a choice.
{const start=()=>{
 const kept=new Map(),box={localStorage:{get length(){return kept.size},key:i=>[...kept.keys()][i],getItem:k=>kept.get(k)??null,setItem(k,v){if(box.full&&v.length>200)throw Error('full');kept.set(k,String(v))},removeItem:k=>kept.delete(k)},kept};
 runInNewContext(model+';Object.assign(globalThis,{save,makeBackup,readBackup,restore,notBackedUp,setBackedUp,makeAccount,all:()=>data,use:a=>{data.accounts.push(a);data.active=a.uid;save();return a}})',box);return box
};
const names=b=>Array.from(b.all().accounts,a=>a.name),one=start();
assert.equal(one.notBackedUp().length,0);assert.equal(one.makeBackup().count,0);
const rich=one.use(Object.assign(one.makeAccount('Quill Goods',hand),{later:{any:'field'},practice:[{team:[{id:'am'}],turns:[]}],deal:{x:'y'},answers:{recon:{state:'',note:'',signature:'',pain:{size:'Six hours.'}}}}));
one.localStorage.setItem('flowLab.map2.'+rich.uid+'.5.206','[{"x":1,"y":2}]');
assert.equal(one.notBackedUp().length,1);assert.ok(rich.edited);
const file=one.makeBackup(new Date(2026,11,30));assert.equal(file.filename,'Finance_Flow_Lab_backup_2026-12-30.json');assert.equal(file.count,1);
one.setBackedUp(1,file.marks);assert.equal(one.notBackedUp().length,0);
rich.body+='\nMore.';one.save();assert.equal(one.notBackedUp().length,1);rich.body=hand;one.save();assert.equal(one.notBackedUp().length,0);
// Another browser gets the same account, fields the app does not know included, and opens on it.
const two=start();let read=two.readBackup(file.text);assert.equal(read.items[0].state,'new');two.restore(read,{});
const there=two.all().accounts.find(a=>a.uid===rich.uid),bare=a=>{const {edited,...x}=JSON.parse(JSON.stringify(a));return x};
assert.deepEqual(bare(there),bare(rich));assert.equal(two.all().active,rich.uid);assert.equal(two.kept.get('flowLab.map2.'+rich.uid+'.5.206'),'[{"x":1,"y":2}]');assert.equal(two.notBackedUp().length,0);
assert.equal(two.readBackup(file.text).items[0].state,'same');
// Different versions wait for a choice.
there.body+='\nThe CFO wants a faster close.';two.save();
const again=pick=>{read=two.readBackup(file.text);assert.equal(read.items[0].state,'differs');two.restore(read,pick?{[rich.uid]:pick}:{})};
again('');again('here');assert.match(two.all().accounts.find(a=>a.uid===rich.uid).body,/faster close/);
again('both');assert.deepEqual(names(two),['Harbor Goods','Quill Goods','Quill Goods (backup)']);assert.equal(two.kept.has('flowLab.map2.'+two.all().active+'.5.206'),true);
again('backup');assert.equal(two.all().accounts.find(a=>a.uid===rich.uid).body,hand);assert.equal(names(two).length,3);
// A company added separately under the same name also waits for a choice.
const three=start();three.use(three.makeAccount('quill goods','Late invoices.'));assert.equal(three.readBackup(file.text).items[0].state,'differs');
// No room means no change.
const four=start();four.save();four.full=true;assert.throws(()=>four.restore(four.readBackup(file.text),{}),/not enough room/);assert.deepEqual(names(four),['Harbor Goods']);
// Wrong and damaged files.
const bad=(x,why)=>assert.throws(()=>start().readBackup(typeof x==='string'?x:JSON.stringify(x)),why);
bad('hello',/not a Finance Flow Lab backup/);bad('null',/not a Finance/);bad({...JSON.parse(file.text),format:2},/newer version/);bad({app:'Finance Flow Lab',format:1,accounts:[]},/no companies/);
bad({app:'Finance Flow Lab',format:1,accounts:[{name:'A',body:'',answers:{recon:5,bills:null},sources:[null]}]},/could not be read/);
// Notes used to keep their list marks. A topic or an answer somebody gave one follows its text.
const listed='- Something about the parking garage.',without=listed.slice(2),moved=start().readBackup(JSON.stringify({app:'Finance Flow Lab',format:1,accounts:[{name:'Old list',body:listed,assign:{[listed]:{topic:'cash'}},answers:{['note:'+listed]:{state:'yes',note:'Kept'}}}]})).items[0].a;
assert.deepEqual(JSON.parse(JSON.stringify([moved.assign,moved.answers])),[{[without]:{topic:'cash'}},{['note:'+without]:{state:'yes',note:'Kept'}}]);
read=start().readBackup(JSON.stringify({app:'Finance Flow Lab',format:1,accounts:[{name:'Old one',body:hand,uid:'"><b>'},7]}));assert.equal(read.damaged,1);assert.match(read.items[0].a.uid,/^\w+$/)}
// Names in the notes. Each line is something people write, and what follows is who it names.
{const who=txt=>context.who(txt,[],'fernway goods'),said=txt=>who(txt).people.map(p=>p.name+' = '+(p.id||p.title)).join(', '),lee='Dana Lee = vp',both=lee+', Priya Shah = am';
for(const t of ['Dana Lee is VP of Finance.','Dana Lee is our new VP Finance.','Dana Lee, VP of Finance','Dana Lee (VP of Finance)','Dana Lee – Vice President of Finance','Dana Lee: VP of Finance','| Dana Lee | VP of Finance |','Dana Lee\tVP of Finance','Dana Lee VP of Finance','DANA LEE, VP OF FINANCE','dana lee is vp of finance','- Dana Lee (she/her), V.P. of Finance','**Dana Lee**, Head of Finance','Dana Lee, MBA, Finance Director at Fernway Goods',
 'VP of Finance: Dana Lee','**VP of Finance:** Dana Lee','vp of finance: dana lee','The VP of Finance is Dana Lee.','VP of Finance (Dana Lee)','Name: Dana Lee, Title: VP of Finance','Meet Dana Lee, the VP of Finance.','Contact: Dana Lee, VP of Finance, dana@fernway.example','Dana Lee was promoted to VP of Finance in March.','Dana Lee has been VP of Finance for two years.','Fernway’s VP of Finance, Dana Lee, joined in 2024.'])assert.ok(said(t)===lee&&who(t).only,t);
for(const t of ['Dana Lee, VP of Finance, and Priya Shah, Senior Accounting Manager, will join the call.','Dana Lee, VP of Finance, Priya Shah, Sr. Accounting Manager','VP of Finance, Dana Lee, Senior Accounting Manager, Priya Shah','You will meet Dana Lee and Priya Shah, the VP of Finance and Senior Accounting Manager.','Dana Lee is VP of Finance and Priya Shah is Senior Accounting Mgr.'])assert.ok(said(t)===both&&who(t).only,t);
// A line that says something else as well stays a note.
for(const [t,want] of [['Our controller, Sam Cho, closes the books in ten days.','Sam Cho = ctrl'],['VP of Finance Dana Lee approves every budget by hand.',lee],['The VP of Finance (Dana Lee) approves every purchase.',lee],['Dana Lee, VP of Finance, previously ran planning at a retailer.',lee],['Tom Hill, who is the AP Specialist, enters each bill twice.','Tom Hill = ap'],['Kim, our bookkeeper, chases receipts.','Kim = gl'],['Maya Ortiz, Director of Retail Operations, wants faster approvals.','Maya Ortiz = Director of Retail Operations'],['Jo Fox joined as President last spring and reports to CEO Sam Reed.','Jo Fox = President, Sam Reed = ceo'],['“We find out too late,” says Dana Lee, VP of Finance.',lee]])assert.ok(said(t)===want&&!who(t).only,t);
for(const [t,want] of [['Nina Patel, Founder & CEO','Nina Patel = ceo'],['Nina Patel is Co-founder and COO.','Nina Patel = coo'],['J. P. Reyes is Treasurer.','J. P. Reyes = treas'],['Siobhán O’Brien is Accounts Payable Manager.','Siobhán O’Brien = ap'],['Jean-Luc van der Berg, CFO','Jean-Luc van der Berg = cfo'],['Иван Петров, CFO','Иван Петров = cfo'],['Ms. Lee is the CFO.','Ms. Lee = cfo'],['Bill Price is our Controller.','Bill Price = ctrl'],['Our controller is Sam.','Sam = ctrl'],['Lena Park, Assistant Controller','Lena Park = Assistant Controller'],['Lena Park is our outside CPA.','Lena Park = cpa'],['Wei Chen – IT Manager','Wei Chen = it']])assert.equal(said(t),want,t);
// None of these gives anybody a job here.
for(const t of ['You are meeting the VP of Finance and the Senior Accounting Manager.','She is the VP of Finance.','Is Dana Lee the VP of Finance?','We need to find out whether Dana Lee is the VP of Finance.','Dana Lee was VP of Finance until May.','Dana Lee, VP of Finance, left in May.','Former VP of Finance Dana Lee left in May.','Dana Lee is not the Controller.','Dana Lee may become VP of Finance.','Dana Lee is interviewing for Controller.','Dana Lee is hiring a Controller.','Dana Lee is the VP of Finance’s assistant.','Dana Lee is the owner of the month end close.','Dana Lee is our decision maker.','Dana Lee manages accounts payable.','Dana Lee, CPA',
 'Budget owner: Dana Lee','Economic buyer: Dana Lee','Economic Buyer: CFO','Month End Close: Controller','Travel Bookings – Executive Assistant','Controller: Month End Close','VP of Finance: Wants Visibility','VP of Finance: Cost Control','CFO: IPO Readiness','VP of Finance: Skeptical','Controller: Vacant','CFO Dashboard','CFO Board Deck','CFO Approval Required','Our VP of Finance is Overloaded','New York, Controller','Amex Platinum, CFO','Fernway Goods, Controller','Harbor Goods, Controller approval is required over $5,000.','Chase, Amex and Brex cards go to the Controller.','NetSuite is the Controller’s main tool.','On Monday, Controller reviews the close.','Finance Lead, Controller and AP Specialist share one login.','Store Manager buys supplies on a personal card.','The Retail Director reports to the COO.',
 'Sarah Kim, Account Executive at Ramp','Sarah Kim is the CEO of Ramp.','You are the Account Manager for Fernway Goods.','month end is controller work','controller is out sick','ap specialist is always behind','card spend - controller','our cfo hates spreadsheets'])assert.equal(said(t),'',t);

const team=(props,x=context.simulate({name:'Fernway Goods',...props}))=>({...x,names:Object.fromEntries(Object.values(x.people).filter(p=>p.name).map(p=>[p.id,p.name])),topics:x.routes.map(r=>r.key.startsWith('note:')?'unplaced':r.key).join()});
let crew=team({body:'You are meeting with Dana Lee, VP of Finance, and Priya Shah, Senior Accounting Manager.\nDana says the close takes ten days.\nPriya says it takes four days.\nPriya Shah reports to Dana Lee.'});
assert.deepEqual(crew.names,{vp:'Dana Lee',am:'Priya Shah'});assert.equal(crew.topics,'close');assert.equal(crew.parents.am,'vp');
assert.deepEqual(Array.from(crew.routes[0].facts,f=>f.who),['vp','am']);assert.equal(crew.routes[0].torn?.length,2);
// Lists, tables and signatures, with the job on the same line or the next one.
for(const body of ['Attendees:\n1. Dana Lee, VP of Finance\n2. Priya Shah - Senior Accounting Manager\n\nReceipts are missing.','Dana Lee\nVP of Finance\ndana@fernway.example\n(555) 010-2000\n\nPriya Shah\nSenior Accounting Manager\nFernway Goods\n\nReceipts are missing.','VP of Finance\nDana Lee\nSenior Accounting Manager\nPriya Shah\nReceipts are missing.']){
 crew=team({body});assert.deepEqual(crew.names,{vp:'Dana Lee',am:'Priya Shah'},body);assert.equal(crew.topics,'receipts',body)}
for(const [body,want] of [['VPF = Dana\nSAM = Priya',{vp:'Dana',am:'Priya'}],['Maya Chen: Role VP of Finance, Email maya@fernway.example, Notes New to the role\nTom Hill: Title AP Specialist, Tenure Four years, Location Austin',{vp:'Maya Chen',ap:'Tom Hill'}]]){crew=team({body});assert.deepEqual(crew.names,want,body);assert.equal(crew.topics,'',body)}
// Someone from Ramp is not on this chart, and saying who they are asks for nothing.
for(const body of ['Jordan Fields, Account Executive, Ramp','Your Ramp Account Executive is Jordan Fields.']){crew=team({body});assert.deepEqual(crew.names,{},body);assert.equal(crew.topics,'',body)}
// What a brief says about somebody belongs to the person named just before, with or without a pronoun. The rest of it stays a topic.
crew=team({body:'Priya Raman, the VP of Finance, joined eight months ago from a larger retailer.\nShe reports to the CEO and presents results to the board every quarter.'});
assert.equal(crew.topics,'');assert.equal(crew.parents.vp,'ceo');
for(const top of ['Dana Lee, VP of Finance','VP of Finance']){
 crew=team({body:top+'\n- Joined 8 months ago from a larger retailer\n- Wants a better forecast\n- Skeptical of new tools\n- Reports to the CEO\nPriya Shah, Senior Accounting Manager\n- At the company for four years\n- Closes the books in ten days\n- Reports directly to the VP of Finance'});
 assert.equal(crew.topics,'budget,close,unplaced',top);assert.equal(crew.parents.vp,'ceo');assert.equal(crew.parents.am,'vp');assert.ok(crew.people.vp.said.includes('Joined 8 months ago from a larger retailer'));assert.equal(crew.people.am.said.length,2)}
crew=team({body:'Priya Shah is Senior Accounting Manager. She reports to the CFO and spends every Friday matching statements by hand.'});assert.equal(crew.topics,'recon');assert.equal(crew.parents.am,'cfo');
assert.equal(cases('Procurement reports to the CFO and approves every purchase by email.').routes[0].key,'requests');
// It takes one person to know who "she" is, and late reports are not a reporting line.
for(const body of ['Dana Lee is VP of Finance and Priya Shah is Senior Accounting Manager.\nShe reports to the CEO.','Dana Lee is VP of Finance.\nReports to the CEO are late every month.','Dana Lee is VP of Finance.\nThe warehouse counts every delivery.\nReports to the CEO.']){crew=team({body});assert.deepEqual([crew.parents.vp,crew.parents.am],['cfo','ctrl'],body)}
// A heading ends what is said about a person, also once list marks and tables are cleaned up.
crew=team({body:'- Dana Lee, VP of Finance\n- Joined last spring\nCompany overview\n- Based in Reno'});assert.deepEqual(Array.from(crew.people.vp.said),['Dana Lee, VP of Finance','Joined last spring']);assert.deepEqual(Array.from(crew.offMap),['Company overview','Based in Reno']);
crew=team({body:'Dana Lee, VP of Finance\n- Big fan of dashboards\n- Reports to the CEO'});assert.equal(crew.parents.vp,'ceo');
crew=team({body:'Name\tTitle\tNotes\nDana Lee\tVP of Finance\tNew to the role\nPriya Shah\tSenior Accounting Manager\tFour years here'});assert.deepEqual(crew.names,{vp:'Dana Lee',am:'Priya Shah'});assert.equal(crew.topics,'');
// The title stays as the notes put it. A short form of the same title changes nothing.
crew=team({body:'Dana Lee, Head of Finance. Rosa Diaz is our bookkeeper. Nina Patel, Vice President of Sales. Priya Shah, Accounting Manager. The Senior Accounting Manager signs off.'});
assert.deepEqual(['vp','gl','cro','am'].map(k=>crew.people[k].title),['Head of Finance','Bookkeeper','Vice President of Sales','Senior Accounting Manager']);
assert.equal(team({body:'Dana Lee is VP Finance.'}).people.vp.title,'VP of Finance');
// Someone else with a different title gets a box. Two people with one title share it.
crew=team({body:'Sam Cho is Finance Manager. Dana Lee is VP of Finance. Tom Hill is AP Specialist. Ana Ruiz is AP Specialist. Maya Ortiz is Director of Retail.'});
assert.deepEqual(crew.names,{vp:'Dana Lee',ap:'Tom Hill and Ana Ruiz','named:finance manager':'Sam Cho','named:director of retail':'Maya Ortiz'});assert.equal(crew.topics,'');
// What you typed wins. A name you cleared stays away, and its line counts as a note again.
const line='Dana Lee is VP of Finance.';
assert.deepEqual(team({body:line,team:{names:{vp:'Sam Cho'}}}).names,{vp:'Sam Cho'});
crew=team({body:line,team:{names:{vp:' '}}});assert.deepEqual(crew.names,{});assert.equal(crew.topics,'unplaced');
assert.equal(team({body:line,assign:{[line]:{topic:'close'}}}).topics,'close');
assert.equal(team({assume:line}).names.vp,undefined);
// An answer recorded while such a line was still a note stays on the map.
assert.equal(team({body:line,answers:{['note:'+line]:{state:'yes',note:'She started in May.',rules:3,signature:JSON.stringify([[line,'Account note','clue']])}}}).topics,'unplaced');
// A first name counts when it can mean only one person and is not an everyday word.
const speaker=body=>team({body}).routes[0].facts[0].who;
assert.equal(speaker('José Ruiz is Controller. José says receipts are missing.'),'ctrl');
assert.equal(speaker('Dana Lee is CFO. Dana Cruz is Controller. Dana says receipts are missing.'),'dana');
assert.equal(team({body:'Will Tan is CFO. Will receipts be late?'}).people.cfo.aliases.split('|').includes('Will'),false);
// Someone named in a recorded answer joins the team too.
crew=team({body:'Accounting matches statements by hand.',answers:{recon:{state:'',signature:'[]',note:'Tom Hill, our AP Specialist, does it every Friday.'}}});assert.equal(crew.names.ap,'Tom Hill');
// Claude hears who they are once. Names found in the notes never mark an older reading as out of date.
const named={name:'Fernway Goods',body:line+'\nAccounting matches statements by hand.'},heard=context.ask(named);
assert.match(heard,/\nPeople\. Dana Lee, VP of Finance\n/);assert.doesNotMatch(heard,/\] Dana Lee is VP of Finance/);
const key=props=>context.answer(props,()=>({notes:[{n:1,about:['recon'],tone:'problem'}],ideas:[]})).key;
assert.equal(key(named),key({...named,team:{names:{vp:' '}}}));
// Import offers the lines that say who is who.
assert.equal(context.extract(['We chase receipts every month. Our card is Amex.','Dana Lee is VP of Finance at Fernway Goods.']).picks[0].people,true);}
// What to ask next. One place decides it, from what the customer said last. All examples are made up.
{const {nextAsk,trails,shared,factsIn,readAs,isNew}=context.next,{funnels,layers,stages,reachOf,layerState}=context.pain;
const at=(body,key,note='',pain={},x={})=>{const r=context.simulate({body,answers:note||Object.keys(pain).length?{[key]:{state:'',note,signature:'',pain}}:{},...x}).routes.find(r=>r.key===key);assert.ok(r,key+' in '+body);return {r,n:nextAsk(r)}};
// Every answer leads somewhere, every step can be reached, and each topic can end with nothing to fix.
for(const k of Object.keys(topics)){
 const t=trails[k];assert.ok(t?.start,k);const seen=new Set(),go=id=>{if(seen.has(id))return;seen.add(id);const s=t[id]||shared[id];assert.ok(s,k+' '+id);assert.match(s.q,/\?$/);assert.ok(s.why&&s.to.length&&s.to.length<6,k+' '+id);for(const [label,,to] of s.to){assert.ok(label);if(to[0]==='>')assert.ok(topics[to.slice(1)]&&to.slice(1)!==k,k+to);else if(to!=='dig')go(to)}};
 go('start');for(const id of Object.keys(t))assert.ok(seen.has(id),k+' '+id);assert.ok(['works','none','account'].some(x=>seen.has(x)),k);
}
// No question that opens a topic, or stands ready for any answer, assumes that something went wrong.
const loaded=/\b(?:late|chas\w*|missed|wrong|slow|stuck|held up|overdue|too much|did not|would not|could not|didn’t)\b/i;
for(const [k,t] of Object.entries(trails))assert.doesNotMatch(t.start.q,loaded,k);for(const [k,list] of Object.entries(funnels))for(const q of list)assert.doesNotMatch(q,loaded,k);for(const t of Object.values(topics))for(const q of t.questions)assert.doesNotMatch(q,loaded,t.id);
// Praise never leads to a question about late bills. A question about waiting needs a note about waiting.
for(const t of ['Our bill tool works well.','The bill process works well for us.','We use a bill tool.']){const {n}=at(t,'bills');assert.doesNotMatch(n.q,/late|chas|miss|wait/i,t)}
assert.match(at('Supplier invoices arrive late.','bills').n.q,/waiting for/);assert.match(at('We use a bill tool.','bills','Approvals go smoothly.').n.q,/how did the team know/);
// The same notes with opposite answers ask different things on every screen.
{const body='Accounting runs a second check on some invoices.',see=note=>{const {r,n}=at(body,'bills',note),s=context.shorter({body,answers:{bills:{state:'',note,signature:''}}});return [n.q,context.question(r,r.main),s.text.match(/^Ask .*?  (.*)$/m)[1]]};
const base=at(body,'bills').n;assert.equal(base.at,'check');const kept=see('That is a required approval.'),twice=see('The same data is entered twice.');
for(const list of [kept,twice])assert.equal(new Set(list).size,1);assert.notEqual(kept[0],twice[0]);assert.match(kept[0],/has to stay/);assert.match(twice[0],/enter again/);
assert.equal(at(body,'bills','That is a required approval.').n.relies.txt,'That is a required approval.')}
// A tap in a live call moves the other screens too, until the call is deleted.
{const body='Accounting runs a second check on some invoices.',live=[{id:'c',at:5,minutes:25,who:[],moves:[{do:'topic',key:'bills'},{t:1,do:'pick',key:'bills',step:'check',to:'control',layer:'cause'}]}];
assert.equal(at(body,'bills','',{},{live}).n.at,'control');assert.equal(at(body,'bills','',{},{live:[]}).n.at,'check');
// A step or an answer that no longer exists is skipped.
for(const m of [{step:'gone',to:'dig'},{step:'check',to:'gone'},{step:'constructor',to:'constructor'}])assert.equal(at(body,'bills','',{},{live:[{...live[0],moves:[{do:'pick',key:'bills',...m}]}]}).n.at,'check')}
// The last thing they said leads, one sentence answers one question, and older praise does not close what they raise now.
for(const [note,q] of [['They want fewer tools.',/^What would fewer tools make easier/],['We need a plan to present.',/what do you want them to decide/],['We are happy with the tools. I want better control.',/purchase you’d want Finance to see earlier/]])assert.match(at('Our priority is a simpler operation.','strategy',note).n.q,q,note);
for(const [note,q] of [['We worked late.',/^Which task/],['It was inventory that held it up.',/about inventory/],['The department report went out later.',/use that report for/]])assert.match(at('Our close takes six days.','close',note).n.q,q,note);
assert.match(at('Some people still use personal cards.','repay','They prefer the rewards.').n.q,/^How does Accounting get those expenses/);
// Counts, hours and dates mean only what they say.
assert.equal(factsIn('We checked 47 invoices.').checked,'47 invoices');assert.equal(factsIn('We checked 47 invoices and 6 needed a fix.').checked,undefined);
assert.equal(layerState(at('We use a bill tool.','bills','',{size:'We checked 47 invoices last month.'}).r,'size'),'part');assert.equal(layerState(at('We use a bill tool.','bills','',{size:'Nine invoices needed a fix last month.'}).r,'size'),'got');
assert.match(readAs('size','We checked 47 invoices.'),/how many needed extra work, and over what period/);
for(const t of ['We have three departments.','We have 3 departments.']){assert.equal(reachOf({problem:'Totals move around.',impact:t}),1);assert.equal(layerState(at('We use a bill tool.','bills','',{impact:t}).r,'impact'),'part')}
assert.equal(layerState(at('We use a bill tool.','bills','',{outcome:'I am not sure.'}).r,'outcome'),'open');
assert.deepEqual([factsIn('The lenders meet in nine weeks.')].map(f=>[!!f.event,f.deadline||''])[0].join(),'true,');assert.equal(factsIn('We need an approved plan before the lenders meet.').deadline,'the plan');
assert.match(readAs('urgency','The lenders meet in nine weeks.'),/not a deadline/);assert.match(readAs('urgency','We need an approved plan before the lenders meet.'),/for the plan, not for a purchase/);
const spent=factsIn('Ten hours of work over two days.');assert.equal(spent.effort+' / '+spent.elapsed,'10 hours / 2 days');assert.match(readAs('size','Ten hours of work over two days.'),/capacity, not cash/);
// A late report that changed nothing can be closed. What waited has a value, and that value is not a loss.
{const {n}=at('The monthly report went out late.','close','',{impact:'Nothing changed. The estimates held up.'});assert.equal(n.stage,'stop');assert.equal(n.at,'none');assert.doesNotMatch(n.q+n.why,/lost|revenue|\$/i)}
assert.match(readAs('impact','A $40,000 purchase was held for a week.'),/only if they say so/);assert.equal(readAs('impact','We lost $4,000 in fees while it was held.'),'');
// Somebody new is not asked about a time before they came.
{const body='Dana Lee is VP of Finance.\nJoined three weeks ago.\nThe monthly report went out late.',who=['vp'];context.simulate({body});assert.ok(isNew('vp'));
for(const k of Object.keys(topics)){const r=context.simulate({body,assign:{'The monthly report went out late.':{topic:k}}}).routes.find(r=>r.key===k);if(!r)continue;const n=nextAsk(r,{who});assert.doesNotMatch(n.q,/\blast (?!day)|did you/i,k)}
context.simulate({body:'Dana Lee is VP of Finance.\nJoined four years ago.'});assert.ok(!isNew('vp'));context.simulate({body:'The VP of Finance wants new cards.'});assert.ok(!isNew('vp'))}
// They rule out the first idea and raise another. The next question follows it, and the first stays closed until something new comes up.
{const body='We chase missing receipts.',r=context.simulate({body}).routes[0],answers={receipts:{state:'ruled',note:'Receipts are fine now. Expenses keep landing in the wrong department.',signature:r.sig}},s=context.simulate({body,answers}).routes;
assert.equal(s.find(x=>x.key==='receipts').state,'ruled');assert.equal(s[0].key,'coding');assert.match(context.shorter({body,answers}).text,/^1\. Cost categories/m);
assert.equal(nextAsk(s.find(x=>x.key==='receipts')).stage,'stop');assert.notEqual(context.simulate({body:body+' Four receipts were late again.',answers}).routes.find(x=>x.key==='receipts').state,'ruled')}
// Nobody who does the work is there. Someone else is asked only what they have seen.
{const {r}=at('Supplier invoices arrive late.','bills');assert.match(nextAsk(r,{who:['hr']}).q,/what reaches you, if anything/);assert.equal(nextAsk(r,{who:['hr']}).to.length,0)}}
// Live call. Taps choose the next question and never become the customer's words.
{const body='Accounting matches card statements by hand every Friday. We chase missing receipts. Supplier invoices arrive late.',who=['vp','am'];
runInNewContext(model+take('function saveAnswers(',' // One set of answers, seen three ways.')+';const icon=()=>"";globalThis.live=(props,moves,seconds=0,extra={})=>{data.accounts=[Object.assign(makeAccount("Test",""),props,{uid:data.active})];parse();const c={id:"c",at:1,minutes:25,who:props.meeting.who,moves,...extra},n=liveNext(c);return {n,typed:txt=>typedMove(c,undefined,n,{key:n.r.key,layer:n.layer,who:n.who,txt}),nudge:liveNudge(c,n,seconds),idea:who=>liveNext(c,{keys:livePlan().keys,idea:{key:moves[0].key,ask:"What would you change first?",who}}),plan:livePlan(),touched:liveTouched(c),routes}};globalThis.record=live=>{company().live=live;return liveCalls()};globalThis.asks=stageAsk;globalThis.write=(props,key,x)=>{data.accounts=[Object.assign(makeAccount("Test",""),props,{uid:data.active})];parse();saveAnswers(routes.find(r=>r.key===key),x);parse();return routes.find(r=>r.key===key)}',context.liveBox={});
const box=context.liveBox,props={body,meeting:{who,minutes:25}},go=(moves,s,e)=>box.live(props,moves,s,e),keys=go([]).plan.keys,key=keys[0],start={do:'topic',key};
assert.equal(go([]).n.phase,'open');assert.equal(keys.length,3);
// The note already says somebody matches by hand, so the call starts one step in. With nothing in the notes it starts at the beginning.
let x=go([start]).n;assert.equal(x.at,'hand');assert.equal(x.who,'am');const first=x.q;
const tap=(did,x)=>({do:did,key,layer:x.layer,who:x.who,...(x.at?{step:x.at}:{})}),pick=(x,label)=>{const {to,more}=x.to.find(b=>b.label===label);return {...tap('pick',x),to,more}};
// Unsure gets one clearer question. After that the call moves on instead of asking a third time.
let moves=[start,tap('vague',x)];x=go(moves).n;assert.equal(x.at,'hand');assert.ok(x.again&&x.q!==first);x=go([...moves,tap('vague',x)]).n;assert.equal(x.phase,'stuck');assert.match(x.q,/^Who could show us/);assert.equal(x.s.tapped[key].cause,'part');
// "Another answer" covers the layer and goes on. A layer they covered unasked is skipped, and a second tap goes back to it.
moves=[start,tap('got',go([start]).n)];assert.equal(go(moves).n.layer,'size');
assert.equal(go([start,{do:'mark',key,layer:'cause',on:true}]).n.layer,'size');assert.equal(go([...moves,{do:'mark',key,layer:'cause',on:false}]).n.layer,'cause');
moves.push(tap('vague',go(moves).n));x=go(moves).n;assert.equal(x.layer,'size');assert.ok(x.again);assert.equal(go([...moves,tap('vague',x)]).n.layer,'impact');
// Two answers from one person bring up the other, who gets a question of their own.
moves=[start,pick(go([start]).n,'Repeated work')];moves.push(pick(go(moves).n,'The same details'));x=go(moves);const busy=moves;assert.equal(x.nudge.who,'vp');x=go([...moves,{do:'ask',key,who:'vp'}]).n;assert.equal(x.who,'vp');
assert.equal(go([...moves,{do:'ask',key,who:'vp'},tap('got',x)]).nudge,null);
// A short call checks whether it matters after a number and an effect. It never needs all seven layers.
let all=[start];while(go(all).n.phase==='ask')all.push(tap('got',go(all).n));assert.equal(go(all).n.phase,'check');assert.equal(all.length,4);
assert.equal(go([...all,{do:'worth',key,yes:true}]).n.phase,'close');assert.equal(go([...all,{do:'worth',key,yes:false,to:keys[1]}]).n.r.key,keys[1]);
let slow=[start];while(go(slow,0,{minutes:60}).n.phase==='ask')slow.push(tap('got',go(slow,0,{minutes:60}).n));assert.equal(slow.length,7);
// Opposite answers lead to different questions, and Undo is just one move fewer.
const after=label=>go([start,pick(go([start]).n,label)]).n.q;assert.equal(new Set(['Caught an error','Required control','Repeated work','Nothing'].map(after)).size,4);
// Nothing changed closes the topic without inventing a loss. They can still ask for the time back.
moves=[start,tap('got',go([start]).n),tap('got',go([start,tap('got',go([start]).n)]).n)];x=go(moves).n;assert.equal(x.layer,'impact');moves.push(tap('none',x));x=go(moves).n;assert.equal(x.phase,'stop');assert.equal(x.at,'none');
assert.equal(go([...moves,{do:'pick',key,step:'none',to:'dig'}]).n.phase,'check');assert.ok(go(moves).touched[0].layers.includes('impact'));
// Words typed in the call steer it at once and still never reach the account by themselves.
x=go([start,{do:'words',key,layer:'cause',who:'am',txt:'It is a required control.'}]);assert.equal(x.n.at,'control');assert.ok(!Object.keys(x.routes.find(r=>r.key===key).memo).length);
assert.equal(go([start,{do:'words',key,layer:'cause',txt:'It is a required control.'},{do:'again',key}]).n.q,first);
// Claude's idea opens its topic, and gives way once they have answered.
assert.equal(go([start]).idea('vp').q,'What would you change first?');assert.equal(go([start]).idea('vp').who,'vp');assert.notEqual(go([start,pick(go([start]).n,'Repeated work')]).idea('vp').q,'What would you change first?');
// Closing asks for the result they want, in their words, before the next step.
assert.match(go([...all,{do:'worth',key,yes:true}]).n.q,/call this fixed/);
// Not a problem moves on, and does not come back to it.
x=go([start,{do:'no',key,to:keys[1]}]);assert.equal(x.n.r.key,keys[1]);assert.notEqual(x.n.later,key);assert.ok(x.touched[0].out);
// The clock wins over the other nudge, and is quiet when no length was set.
assert.equal(go(busy,22*60).nudge.do,'close');assert.match(go(busy,26*60).nudge.text,/^Time is up/);assert.equal(go(busy,26*60,{minutes:0}).nudge.do,'ask');
// Nothing tapped changes the account. A topic outside the notes works too.
assert.ok(go(all).routes.every(r=>r.state!=='yes'&&!Object.keys(r.memo).length));
for(const k of ['cash','new','gone'])assert.ok(go([{do:'topic',key:k}]).n.q);
assert.ok(box.live({body:'',meeting:{who:[]}},[],0).n.q);assert.equal(box.live({body,meeting:{who:['vp']}},[start]).n.who,'vp');
// Two people who see it differently. A new finance lead is asked to simplify, and the person who does the work likes what they have.
{const plan={body:'The VP of Finance joined two months ago.\nOur priority is a simpler operation with fewer tools.\nThe reason for buying Ramp was faster reports.\nOne team still spends outside Ramp.',meeting:{who,minutes:30}},see=moves=>box.live(plan,moves).n,talk=(k,...labels)=>{const m=[{do:'topic',key:k}];for(const l of labels){const n=see(m),b=n.to.find(b=>b.label===l);assert.ok(b,l+' after '+n.q);m.push({do:'pick',key:k,layer:n.layer,who:n.who,step:n.at,to:b.to,...(b.more?{more:true}:{})})}return m},last=(k,...l)=>see(talk(k,...l));
assert.match(see([]).recap,/^The VP of Finance is new\. Offer a one-minute recap/);assert.equal(box.live({body,meeting:{who,minutes:25}},[]).n.recap,'');
// The first question goes past what the notes already say, and the team is asked what to keep before what to change.
let n=last('strategy');assert.equal(n.who,'vp');assert.match(n.q,/fewer tools make easier/);n=last('strategy','Someone asked for it','Approve a plan','A plan');assert.equal(n.who,'am');assert.match(n.q,/want to keep\?$/);
// "It works" from one person is checked with the other. Then nobody has to win.
n=last('strategy','Someone asked for it','Approve a plan','A plan','Most of it');assert.equal(n.who,'vp');assert.match(n.q,/^If that stayed exactly as it is, .* for your plan\?$/);
assert.match(last('strategy','Someone asked for it','It’s only an update','Most of it').q,/don’t get today/);
assert.equal(last('strategy','Someone asked for it','It’s only an update','Most of it','Nothing').at,'works');
n=last('strategy','Someone asked for it','It’s only an update','Most of it','One tool instead of two','They’d rather not move it','Money or time');assert.equal(n.phase,'stop');assert.equal(n.at,'compare');assert.ok(n.offer);
assert.equal(last('ramp','The old work is gone').who,'vp');assert.equal(box.live({...plan,meeting:{who:['am'],minutes:30}},talk('ramp','The old work is gone')).n.phase,'stop');
// Doubts about Ramp get a question, not a defense.
assert.match(last('strategy','Ramp could be one of them').q,/for you to keep it\?$/);
// A change of topic is put to whoever raised it, in those words.
n=last('strategy','What the tools cost','A few with dates');assert.equal(n.phase,'turn');assert.equal(n.who,'vp');assert.match(n.q,/^It sounds like this is about software renewals/);
// Why they bought Ramp comes before what still happens outside it. The new person is asked about this year, not the past.
assert.match(last('ramp').q,/^Of what you bought Ramp to fix/);n=last('ramp','Not much has changed');assert.equal(n.who,'vp');assert.match(n.q,/this year\?$/);assert.ok(n.to.length);
// When Finance is unsure twice, the person who does the work is next.
const unsure={do:'vague',key:'strategy',layer:'cause',who:'vp',step:'prompted'},open=[{do:'topic',key:'strategy'}];assert.match(see([...open,unsure]).q,/cost, or about the work/);assert.equal(see([...open,unsure,unsure]).who,'am');
// Asking the team early does not use up the question for Finance.
n=see([...open,{do:'ask',key:'strategy',who:'am'}]);assert.match(n.q,/want to keep/);assert.match(see([...open,{do:'ask',key:'strategy',who:'am'},{do:'got',key:'strategy',layer:n.layer,who:'am'}]).q,/make easier/);
// Praise typed under a later question does not answer an earlier one, and typing counts as hearing from them.
const typed=[...talk('strategy','Someone asked for it','It’s only an update'),{do:'words',key:'strategy',layer:'cause',who:'am',on:'keep',txt:'The tool works great.'}];n=see(typed);assert.equal(n.at,'both');assert.equal(n.s.heard.am,1)}
// Typed answers do what a tap does, and later answers do not wipe them out.
{const plan={body:'The VP of Finance joined two months ago.\nWe want fewer tools before the board meeting.\nAP uses Tipalti for supplier invoices.',meeting:{who,minutes:30}},run=(moves,key,...lines)=>{moves=[...moves,{do:'topic',key}];for(const txt of lines){moves.push({t:moves.length,...box.live(plan,moves).typed(txt)});}return moves},see=moves=>box.live(plan,moves).n;
let n;for(const [lines,at,by] of [[['It works well.'],'both','vp'],[['It works well.','I want fewer tools.'],'merge','am'],[['It works well.','I want fewer tools.','I would prefer to keep it.'],'two','vp'],[['It works well.','I want fewer tools.','I would prefer to keep it.','Very little.'],'works','vp'],[['It works well.','It works well.'],'works','vp']]){n=see(run([],'bills',...lines));assert.equal(n.at,at,lines.join(' '));assert.equal(n.s.tapped.bills.problem,'got');assert.equal(n.who,by)}
n=see([...run([],'bills','It works well.'),{t:9,do:'pick',key:'bills',step:'both',to:'merge',layer:'cause',who:'vp',more:true}]);assert.equal(n.at,'merge');
// An answer the rules cannot place stays on the question and says so.
n=see(run([],'bills','It is blue.'));assert.equal(n.at,'start');assert.ok(n.unread);
// Under a layer, a number moves on, a vague answer is asked about once more, and "nothing" means no effect.
const dig=run([],'bills','We enter them twice.','The same details.','Into a spreadsheet.');n=see(dig);assert.equal(n.layer,'size');assert.equal(see(run(dig,'bills','About forty last month.')).layer,'impact');n=see(run(dig,'bills','Quite a few.'));assert.ok(n.again);assert.equal(n.who,'am');n=see(run(dig,'bills','Quite a few.','Lots.'));assert.equal(n.who,'vp');assert.equal(n.layer,'impact');assert.equal(see(run(dig,'bills','About forty last month.','Nothing changed.')).at,'none');
// Hearing one person's side leaves the other person's question open.
const side=[{do:'topic',key:'bills'},{do:'ask',key:'bills',who:'vp'}],y=box.live(plan,side).n;assert.ok(y.side);assert.equal(see([...side,{do:'words',key:'bills',layer:y.layer,who:'vp',as:'got',side:true,txt:'It goes out weekly.'}]).at,'start');
// The joined question needs the goal, the plan and someone who likes what they have. It names a tool only when there is one.
const pick=(step,to,x)=>({do:'pick',key:'strategy',step,to,layer:'cause',who:'vp',more:true,...x}),goal=[{do:'topic',key:'strategy'},pick('prompted','decision'),pick('decision','ready'),pick('ready','keep')];
assert.equal(see(run(goal,'bills','It works well.')).q,'If Tipalti stayed exactly as it is, what else would you need to simplify before the board meeting?');
assert.match(see(run(run([{do:'topic',key:'strategy'},pick('prompted','decision')],'strategy','They approve a plan.','We need a plan for the board.'),'bills','It works well.')).q,/for the plan you’re taking to the board\?$/);
assert.match(see(run(goal.slice(0,3),'bills','It works well.')).q,/don’t get today/);assert.match(see(run([...goal.slice(0,3),pick('ready','keep',{other:true})],'bills','It works well.')).q,/don’t get today/);
assert.doesNotMatch(box.live({...plan,body:'AP uses Tipalti for supplier invoices.\nThe VP of Finance joined two months ago.'},run(goal,'bills','It works well.')).n.q,/simplify/)}
// Saying that a problem does not happen is not the problem. Saying nobody deals with it is.
for(const t of ['We’ve never had a late invoice.','We have never had an invoice that was late.','Nothing gets stuck.','None of our bills are overdue.','We never pay a bill late.','No invoices are waiting.']){assert.equal(context.status(context.normalized(t)),'ok',t);assert.equal(context.next.closest(context.next.trails.bills.start,{n:context.normalized(t),at:1},true,true),'works',t)}
for(const t of ['I don’t know why they are late.','Nobody tells us, so bills sit for weeks.','Not every bill is on time, some are late.','We can’t stop the late ones.','There is no process for late invoices.','Nobody owns late invoices.','It is not unusual for bills to be late.','Without fail something is late.','We never fixed the late invoices.']){assert.equal(context.status(context.normalized(t)),'ask',t);assert.notEqual(context.next.closest(context.next.trails.bills.start,{n:context.normalized(t),at:1},true,true),'works',t)}
assert.equal(context.next.closest(context.next.trails.sync.start,{n:'it is not automatic.',at:1},true,true),'');
// Written answers count, and a note that ruled a topic out needs its own tick.
assert.equal(box.write(props,key,{pain:{problem:'It takes all Friday.'},dig:{},yes:false}).state,'ask');assert.equal(box.write(props,key,{pain:{problem:'It takes all Friday.'},dig:{},yes:true}).state,'yes');
assert.equal(box.write(props,key,{pain:{},dig:{},yes:false,ruled:true,note:'It takes ten minutes.'}).state,'ruled');
// A damaged record is skipped.
assert.equal(box.record([null,7,{id:'a'},{id:'b',at:1,moves:[null,{do:'x'},{do:'got',key:'recon',layer:'__proto__'},{do:'pick',key:'recon',step:7,to:'dig'},{do:'pick',key:'recon'},{do:'topic',key:'recon'}]}])[0].moves.length,1);
}
// Practice calls and live calls are kept in different places, and a practice call saved in the wrong one is put back.
assert.equal(src.match(/function keepCall\(/g).length,1);assert.equal(src.match(/function keepLive\(/g).length,1);
// The practice window has its own #live, so the full window styles must not reach it.
assert.doesNotMatch(page,/#live(?![A-Za-z])/);
{const box={};runInNewContext(model+take('function keepLive(','function liveView(')+';const icon=()=>"";globalThis.go=()=>{const s={id:"p",at:1,team:[],case:{},turns:[{me:true,t:"Hi"}]};keepCall(s);keepLive({id:"l",at:2,minutes:25,who:[],moves:[]});const a=company(),kept=[a.practice.map(x=>x.id).join(),a.live.map(x=>x.id).join()];a.practice=[];a.live.push(s);const moved=rescueCalls(a);return [...kept,moved,a.practice[0].id,a.live.length,rescueCalls(a)].join(" ")}',box);
assert.equal(box.go(),'p l true p 1 false')}
console.log('Passed next question, live call, account, name, workflow, role, disqualification, source, product, customer answer, pain funnel, Ask Claude, practice call, backup, recommendation and meeting tests.');

