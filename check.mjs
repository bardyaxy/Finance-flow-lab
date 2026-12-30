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
runInNewContext(model+';globalThis.simulate=(props)=>{data.accounts=[Object.assign(makeAccount("Test",""),props,{uid:data.active})];parse();return {people,parents,reports,warnings,routes,related:routes.map(r=>connection(r)?.other?.key)}};globalThis.fits=(props)=>{simulate(props);return Object.fromEntries(allFits().map(x=>[x.id,x]))};globalThis.seen=mentions;globalThis.catalog={products,topics,roles};globalThis.sample=makeAccount;globalThis.extract=(pages)=>snippets(pages,"Test.pdf");globalThis.htmlText=stripHtml;globalThis.examplesData=examples',context);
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
console.log('Passed account, workflow, role, disqualification, source and product tests.');

