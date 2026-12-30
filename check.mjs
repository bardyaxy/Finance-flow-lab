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
runInNewContext(model+';globalThis.simulate=(props)=>{data.accounts=[Object.assign(makeAccount("Test",""),props,{uid:data.active})];parse();return {people,parents,reports,warnings,routes,related:routes.map(r=>connection(r)?.other?.key)}};globalThis.extract=(pages)=>snippets(pages,"Test.pdf");globalThis.htmlText=stripHtml;globalThis.examplesData=examples',context);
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
console.log('Passed account, workflow, role, disqualification and source tests.');

