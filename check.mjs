// Test the same local matching rules that ship in index.html. No network calls.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
const page = readFileSync(new URL('./index.html',import.meta.url),'utf8');
const src=page.split('<script>')[1].split('</script>')[0];
const take=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const model=take('const profiles =','const replies =')+
 take('const roles={};',' // Build a compact reporting tree')+
 take('const bridges=[','function hint(r)')+
 take('function stripHtml(html)','async function pdfPages')+
 take('const conditional=','function editFacts(');
const context={};
runInNewContext(model+';globalThis.count=headcount;globalThis.simulate=(props)=>{data.accounts=[Object.assign(makeAccount("Test",""),props,{uid:data.active})];parse();return {people,parents,reports,warnings,routes,related:routes.map(r=>connection(r)?.other?.key)}};globalThis.fits=(props)=>{simulate(props);return Object.fromEntries(allFits().map(x=>[x.id,x]))};globalThis.seen=mentions;globalThis.split=split;globalThis.decide=decide;globalThis.catalog={products,topics,roles};globalThis.sample=makeAccount;globalThis.extract=(pages)=>snippets(pages,"Test.pdf");globalThis.htmlText=stripHtml;globalThis.examplesData=examples',context);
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
const saved=(body,key,v,state='ruled')=>seen(body,{answers:{[key]:{state,note:'They told us so.',signature:JSON.stringify([[body,'Account note',v]])}}});
assert.deepEqual(saved(hand,'recon','clue'),{recon:'ruled'});
assert.deepEqual(saved('Coding is a mess, but reconciliation is fine.','recon','ask','yes'),{recon:'yes',coding:'ask'});
assert.deepEqual(saved('Marketing is waiting to book an event.','travel','ask'),{budget:'ask',travel:'ruled'});
// A note mapped by hand stays in one piece.
const mixed='Coding is a mess, but reconciliation is fine.';
assert.deepEqual(seen(mixed,{assign:{[mixed]:{topic:'review'}}}),{review:'ask'});

// Words that only look like a topic.
for(const t of ['We make travel accessories for students.','We issued common stock.','We are a software company.','Net bookings were $12 million.','We pay a flat fee for card processing.','Dana Lee is Head of Supply Chain.','We ship to U.S. schools and to partners in two countries.','We sent it to Marketing.'])reads(t,{unplaced:'unknown'});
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

// Company size, industry and team. An account without them keeps all 27 roles, as before.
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
for(const [t,n] of [['The company has 11 employees.',11],['We had 1,250 full-time employees in May.',1250],['A 40-person company.',40],['We hired 30 employees last year.',0],['We have 12 employees in Finance.',0],['We serve 300 people.',0]])assert.equal(context.count(t),n,t);

console.log('Passed account, workflow, role, disqualification, source, product and customer answer tests.');

