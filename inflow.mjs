// Inflow CEX Binance spot — aliran uang taker buy/sell
// Net inflow = 2*takerBuyQuoteVolume - quoteVolume (candle harian UTC)
// Skor gabungan: 40% net hari ini + 40% net 5 hari + 20% volume 24h
// Inflow besar/kecil: sampel 1000 aggTrades terakhir, besar = trade >= $5.000
const API='https://data-api.binance.vision/api/v3';
const STABLES=new Set(['USDC','FDUSD','TUSD','DAI','USDP','EUR','GBP','TRY','BRL','ARS','JPY','AUD','UAH','PLN','RON','ZAR','MXN','COP','VND','PHP','THB','MYR','SGD','HKD','NZD','CHF','SEK','NOK','DKK','CZK','HUF','AED','SAR','KRW','CNY','INR','SOXLB','SPCXB','NVDLB','TSLLB','MSTLB','AAPLB','AMZNB','GOOGLB','METAB','MSFTB']);
const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(r.status+' '+u);return r.json()};
const f$=v=>{const a=Math.abs(v),s=v<0?'-':'+';return a>=1e6?`${s}$${(a/1e6).toFixed(2)}jt`:a>=1e3?`${s}$${(a/1e3).toFixed(0)}rb`:`${s}$${a.toFixed(0)}`};
const fPx=p=>p>=1?`$${p.toLocaleString('en-US',{maximumFractionDigits:2})}`:`$${p.toPrecision(3)}`;
async function main(){
  const tick=await get(`${API}/ticker/24hr`);
  let cand=tick.filter(t=>t.symbol.endsWith('USDT'))
    .map(t=>({base:t.symbol.slice(0,-4),px:+t.lastPrice,chg:+t.priceChangePercent,vol:+t.quoteVolume}))
    .filter(a=>/^[A-Z0-9]+$/.test(a.base)&&!STABLES.has(a.base)&&!/(UP|DOWN|BULL|BEAR)$/.test(a.base)&&a.vol>=500_000&&a.px>0)
    .sort((a,b)=>b.vol-a.vol).slice(0,80);
  const rows=[];
  for(let i=0;i<cand.length;i+=10){
    const batch=await Promise.all(cand.slice(i,i+10).map(async a=>{
      try{
        const [k,agg]=await Promise.all([
          get(`${API}/klines?symbol=${a.base}USDT&interval=1d&limit=5`),
          get(`${API}/aggTrades?symbol=${a.base}USDT&limit=1000`)]);
        const nets=k.map(c=>2*+c[10]-+c[7]);
        let big=0,small=0;
        for(const t of agg){const v=+t.p*+t.q*(t.m?-1:1); if(Math.abs(+t.p*+t.q)>=5000)big+=v;else small+=v;}
        return {...a,netToday:nets.at(-1),net5:nets.reduce((s,v)=>s+v,0),big,small};
      }catch{return null}
    }));
    rows.push(...batch.filter(Boolean));
  }
  const norm=(vals,v)=>{const t=x=>Math.sign(x)*Math.log10(1+Math.abs(x));const mn=Math.min(...vals.map(t)),mx=Math.max(...vals.map(t));return mx===mn?0.5:(t(v)-mn)/(mx-mn)};
  for(const r of rows) r.score=0.4*norm(rows.map(x=>x.netToday),r.netToday)+0.4*norm(rows.map(x=>x.net5),r.net5)+0.2*norm(rows.map(x=>x.vol),r.vol);
  rows.sort((a,b)=>b.score-a.score);
  const status=r=>{
    if(r.netToday<0)return 'SKIP';
    const avg5=r.net5/5;
    if(avg5>0&&r.netToday>3*avg5)return 'PUMP SESAT';
    if(r.net5<0)return 'MANTUL DOANG';
    return 'AKUMULASI SEHAT';
  };
  const top=rows.slice(0,20);
  const lines=[`| Rank | Koin | Harga | % 24h | Net Inflow Hari Ini | Net Inflow 5 Hari | Volume 24h | Inflow Besar | Inflow Kecil | Status |`,
  `|---:|---|---:|---:|---:|---:|---:|---:|---:|---|`];
  top.forEach((r,i)=>{const st=status(r);
    lines.push(`| ${i+1} | ${r.base} | ${fPx(r.px)} | ${r.chg>=0?'+':''}${r.chg.toFixed(2)}% | ${f$(r.netToday)} | ${f$(r.net5)} | $${(r.vol/1e6).toFixed(1)}jt | ${f$(r.big)} | ${f$(r.small)} | ${st}${st==='PUMP SESAT'?' ⚠️ udah telat, tunggu koreksi':''} |`)});
  const safe=top.filter(r=>status(r)==='AKUMULASI SEHAT'&&r.chg<=8).slice(0,3);
  lines.push('',`Top 3 buy paling aman: ${safe.map(r=>r.base).join(', ')||'-'}`);
  console.log(lines.join('\n'));
  console.error(JSON.stringify({generated:new Date().toISOString(),safe:safe.map(r=>r.base),rows:top.map(r=>({...r,status:status(r)}))},null,2));
}
main();
