import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {compare,quotePrice} from './model.mjs';
const records=JSON.parse(await readFile(new URL('data/filings.json',import.meta.url)));
const saved=JSON.parse(await readFile(new URL('data/quote.json',import.meta.url)));
const near=(a,b) => assert.ok(Math.abs(a-b) < 0.000001);

test('four dated disclosures tied to issuer filings, latest change 5,249 SOL',()=>{
  assert.equal(records.length,4);
  assert.equal(records[3].units-records[2].units,5249);
  for(let i=0;i<records.length;i++) {
    assert.match(records[i].url,/^https:\/\/www\.sec\.gov\/Archives\/edgar\/data\/1805526\//);
    if(i) assert.ok(records[i].published>records[i-1].published);
  }
});
test('confirmed Solana labels and recorded USD quote',()=>{
  assert.equal(quotePrice(saved.data),57.1492123818);
  const copy = structuredClone(saved.data);
  copy.relationships.quote_token.data.id='solana_wrong_token';
  assert.throws(()=>quotePrice(copy));
});
test('break-even shock offsets every disclosed increase',()=>{
  const after=records.at(-1).units;
  for (const {units} of records.slice(0,-1)) {
    const base=compare(units,after,57,0);
    const result=compare(units,after,57,-base.cushion);
    near(result.ending,result.baseline); near(result.delta,0);
  }
});
test('waterfall reconciles at a gain, a loss and total loss',()=>{
  for(const move of [-100,-10,0,5,10]){
    const v=compare(100,115,10,move);
    near(v.ending-v.baseline,v.delta); near(v.unitsEffect+v.priceEffect,v.delta);
  }
});
test('bad inputs cannot be used as a quote or balance',()=>{
  for(const value of [0,-1,Infinity,NaN]){
    assert.throws(()=>compare(100,150,value,0));
    const record=structuredClone(saved.data);record.attributes.base_token_price_usd=value;
    assert.throws(()=>quotePrice(record));
  }
  assert.throws(()=>compare(100,130,20,-101));
});

test('the published card reflects the selected dates, source time and rounded weekly effect',async()=>{
  const {researchCard}=await import('./model.mjs');
  const svg=researchCard(records[2],records[3],quotePrice(saved.data),-1,'2026-12-14 12:39:30 UTC');
  for(const required of ['7 Dec 2026','14 Dec 2026','0.199%','5,249','$299,976','−$1,208,172','2026-12-14 12:39:30 UTC','Data provided by CoinGecko']) assert.ok(svg.includes(required),required);
});
