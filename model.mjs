export const pool = 'Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE';
const wsol = 'So11111111111111111111111111111111111111112';
const usdc = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
export const endpoint = 'https://api.geckoterminal.com/api/v2/networks/solana/pools/' + pool;

export function quotePrice(record) {
  if (record?.id !== 'solana_' + pool ||
      record?.attributes?.address !== pool ||
      record?.relationships?.base_token?.data?.id !== 'solana_' + wsol ||
      record?.relationships?.quote_token?.data?.id !== 'solana_' + usdc)
    throw Error('Unexpected chain, pool or token pair.');
  const price = Number(record.attributes.base_token_price_usd);
  if (!Number.isFinite(price) || price <= 0) throw Error('Invalid SOL price.');
  return price;
}

export function compare(before, after, price, move) {
  if (![before,after,price,move].every(Number.isFinite) ||
      Math.min(before,after,price) <= 0 || move < -100)
    throw Error('Invalid holdings, price or shock.');
  const baseline = before * price;
  const unitsEffect = (after - before) * price;
  const priceEffect = after * price * move / 100;
  return {baseline, unitsEffect, priceEffect, ending: after * price * (1 + move / 100),
    cushion: (1 - before / after) * 100, delta: unitsEffect + priceEffect};
}

export function researchCard(earlier, later, price, move, quoteStamp) {
  const v=compare(earlier.units,later.units,price,move);
  const integer=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(n);
  const dollars=n=>(n<0?'−':'')+'$'+integer(Math.abs(n));
  const labelDate=d=>new Date(d+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const text=(x,y,size,body,fill='#182d23',serif=false,bold=false)=>
    '<text x="'+x+'" y="'+y+'" font-family="'+(serif?'Georgia, DejaVu Serif, serif':'DejaVu Sans, sans-serif')+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+(bold?'bold':'normal')+'">'+escape(body)+'</text>';
  const scale=240/Math.max(Math.abs(v.unitsEffect),Math.abs(v.priceEffect),1);
  const row=(y,label,value)=>{
    const length=Math.abs(value)*scale;
    return text(56,y,19,label)+text(925,y,20,dollars(value))+
      '<rect x="'+(value<0?780-length:780)+'" y="'+(y-14)+'" width="'+length+'" height="10" fill="'+(value<0?'#c17759':'#658844')+'"/>';
  };
  return '<svg width="1200" height="690" viewBox="0 0 1200 690" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="690" fill="#f4f5ed"/>'+
    text(56,52,25,'Treasury Lens','#172d22',true,true)+text(834,51,16,'DFDV  /  SOLANA  /  EXPOSURE')+
    '<path d="M56 72H1144" stroke="#233a2a" stroke-width="2"/>'+
    text(56,123,19,labelDate(earlier.published)+' → '+labelDate(later.published)+'   ·   DeFi Development Corp.')+
    text(54,200,58,'What a larger treasury absorbs','#172d22',true)+
    '<rect x="0" y="229" width="1200" height="185" fill="#162d23"/>'+
    text(52,353,100,v.cushion.toFixed(3)+'%','#d6ff9f',true)+text(500,294,22,'Break-even SOL price decline','#edf3e8',true,true)+
    text(500,334,21,integer(later.units-earlier.units)+' additional reported SOL and equivalents.','#edf3e8')+
    text(500,366,19,'Earlier balance '+integer(earlier.units)+'   →   '+integer(later.units),'#cbdac9')+
    text(56,456,22,'Scenario   '+(move>0?'+':'')+move.toFixed(1).replace('-','−')+'% SOL price move','#172d22',true,true)+
    '<path d="M780 472V531" stroke="#94a188" stroke-width="2"/>'+
    row(495,'Effect of the additional units',v.unitsEffect)+row(534,'Effect of price on the new balance',v.priceEffect)+
    '<path d="M56 550H1144" stroke="#b1bca8"/>'+text(56,582,26,'Gross change from baseline','#172d22',true)+text(914,582,25,dollars(v.delta),'#172d22',true,true)+
    text(56,630,16,'Source: issuer SEC exhibits 99.1 · selected filing dates · gross SOL exposure, before liabilities.')+
    text(56,657,15,'Orca SOL/USDC  ·  $'+price.toFixed(4)+'/SOL  ·  '+quoteStamp+'  ·  Data provided by CoinGecko.')+
    '</svg>';
}
