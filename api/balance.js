// api/balance.js - FINAL - Try 3 Balance URLs
import https from 'https';
import { HttpsProxyAgent } from 'https-proxy-agent';

async function getUrl(url, agent){
  return new Promise((resolve)=>{
    https.get(url, { agent }, (r)=>{
      let t=""; r.on('data',c=>t+=c); r.on('end',()=>resolve(t));
    }).on('error',()=>resolve(""));
  });
}

function parseBal(data){
  if(!data) return 0;
  // 1. JSON hele
  try{
    const j = JSON.parse(data);
    let v = j.balance ?? j.amount ?? j.data?.balance ?? j.data?.amount ?? j.wallet ?? 0;
    if(typeof v === 'string') v = parseFloat(v.replace(/[^0-9.]/g,'')) || 0;
    if(v > 0) return v;
    // JSON re balance 0 thile, raw re number khoja
  }catch(e){}
  // 2. "Balance: 1234.56" / "1234.56" jemiti
  const nums = data.match(/([0-9]+\.[0-9]{1,2}|[0-9]+)/g);
  if(nums){
    // Sabuthu bada number hi balance
    let max = 0;
    nums.forEach(n=>{ let v=parseFloat(n); if(v>max && v<1000000) max=v; });
    return max;
  }
  return 0;
}

export default async function handler(req, res){
  res.setHeader('Access-Control-Allow-Origin','*');
  try{
    const token = process.env.A1_PWD || process.env.A1_TOKEN;
    const proxy = process.env.PROXY_URL;
    const agent = proxy ? new HttpsProxyAgent(proxy) : undefined;
    if(!token) return res.json({ status:'Failed', balance:0 });

    // 3 ta rasta try kara - jouta re balance mile
    const urls = [
      `https://business.a1topup.com/recharge/api?token=${encodeURIComponent(token)}&action=balance&format=json`,
      `https://business.a1topup.com/api?token=${encodeURIComponent(token)}&action=balance&format=json`,
      `https://business.a1topup.com/api/balance?token=${encodeURIComponent(token)}&format=json`
    ];

    for(let u of urls){
      const data = await getUrl(u, agent);
      console.log('BAL TRY:', u, '=>', data.slice(0,300));
      const b = parseBal(data);
      if(b > 0) return res.json({ status:'Success', balance:b, raw:data.slice(0,200) });
      if(data && !data.toLowerCase().includes('fail') && !data.toLowerCase().includes('auth')){
        // Fail nuhen, kintu balance 0 - au try kara
        continue;
      }
    }
    return res.json({ status:'Success', balance:0, message:'Balance 0 from A1' });
  }catch(e){
    return res.json({ status:'Failed', balance:0, message:e.message });
  }
}
