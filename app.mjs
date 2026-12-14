import {compare, endpoint, quotePrice, researchCard} from './model.mjs';

const $ = id => document.getElementById(id);
const number = value => value.toLocaleString('en-US');
const money = value => (value < 0 ? '−' : '') + '$' + Math.abs(value).toLocaleString('en-US', {maximumFractionDigits:0});
const shortDate = date => new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', {timeZone:'UTC',day:'2-digit',month:'short',year:'numeric'});
const percent = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(1) + '%';
const cell = text => Object.assign(document.createElement('td'), {textContent:text});
const data = async path => {
  const response = await fetch(path);
  if (!response.ok) throw Error('Data file unavailable.');
  return response.json();
};

async function start() {
  const [records, saved] = await Promise.all([data('data/filings.json'), data('data/quote.json')]);
  const last = records.at(-1);
  let price = quotePrice(saved.data);
  records.slice(0,-1).forEach((r,i) => $('period').add(new Option(shortDate(r.published),i)));
  $('period').selectedIndex = records.length-2;
  for (const r of records) {
    const row = document.createElement('tr');
    row.dataset.date = r.published;
    row.append(cell(shortDate(r.published)), cell(number(r.units)));
    const link = Object.assign(document.createElement('a'),{href:r.url,textContent:'SEC ↗'});
    link.setAttribute('aria-label','SEC filing published ' + shortDate(r.published));
    const source = cell(''); source.append(link); row.append(source); $('ledger').append(row);
  }
  function render() {
    const earlier = records[Number($('period').value)];
    const move = Number($('shock').value);
    const v = compare(earlier.units,last.units,price,move);
    $('cushion').textContent = v.cushion.toFixed(3) + '%';
    $('finding').textContent = 'Since its ' + shortDate(earlier.published) + ' update, DFDV reported ' + number(last.units-earlier.units) + ' additional SOL and equivalents. A ' + v.cushion.toFixed(3) + '% price drop would absorb that increase in dollar terms.';
    $('shockOut').textContent = percent(move);
    $('effects').replaceChildren();
    const maxEffect = Math.max(Math.abs(v.unitsEffect),Math.abs(v.priceEffect),1);
    for (const [label, amount] of [['More units at the reference price', v.unitsEffect],['Price move on the new balance',v.priceEffect]]) {
      const line = document.createElement('div'); line.className='effect';
      line.append(Object.assign(document.createElement('span'),{textContent:label}),Object.assign(document.createElement('b'),{textContent:money(amount)}));
      const track=document.createElement('div'); track.className='track';
      const bar=document.createElement('i'); bar.className=amount < 0 ? 'down' : 'up';
      bar.style.width=(Math.abs(amount)/maxEffect*49).toFixed(4)+'%';
      track.append(bar); line.append(track); $('effects').append(line);
    }
    $('delta').textContent=money(v.delta);
    $('outcome').textContent='Gross value moves from ' + money(v.baseline) + ' to ' + money(v.ending) + ' in this scenario.';
    $('mark').textContent = '$' + price.toFixed(4) + ' / SOL';
    const content = researchCard(earlier,last,price,move,$('stamp').textContent.replace('Pool read at ','').replace('Saved pool observation · ','').replace('. Provider caching applies.',''));
    $('card').href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(content);
    $('card-preview').src=$('card').href;
    for (const row of $('ledger').rows) row.classList.toggle('selected',row.dataset.date===earlier.published || row.dataset.date===last.published);
  }
  const timeLabel = value => new Date(value).toISOString().replace('T',' ').slice(0,19)+' UTC';
  $('stamp').textContent='Saved pool observation · ' + timeLabel(saved.captured);
  $('period').addEventListener('change',render); $('shock').addEventListener('input',render);
  $('refresh').addEventListener('click',async () => {
    $('refresh').disabled = true; $('status').textContent='Contacting GeckoTerminal…';
    try {
      const response = await fetch(endpoint,{signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw Error('HTTP '+response.status);
      price = quotePrice((await response.json()).data);
      $('stamp').textContent = 'Pool read at ' + timeLabel(Date.now()) + '. Provider caching applies.';
      $('status').textContent='Pool and both token identities checked.';
      render();
    } catch {
      $('status').textContent='Refresh unavailable. Displaying the last successful observation.';
    } finally { $('refresh').disabled=false; }
  });
  render();
}
start().catch(() => { $('status').textContent='The source files could not be read. Open the bundled edition or start the local web server described in the README.'; });
