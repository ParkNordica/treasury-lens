import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {researchCard,quotePrice} from './model.mjs';
const read = async path=>JSON.parse(await readFile(new URL(path,import.meta.url)));
const r=await read('data/filings.json'), q=await read('data/quote.json');
await mkdir(new URL('demo/',import.meta.url),{recursive:true});
for(const [name,baseline,move] of [['week',2,-1],['shock',2,-5],['october',0,-5]]){
  const svg=researchCard(r[baseline],r.at(-1),quotePrice(q.data),move,q.captured.slice(0,19).replace('T',' ')+' UTC');
  await writeFile(new URL('demo/'+name+'.svg',import.meta.url),svg);
}
