// api/balance.js - PERMANENT - Token Auth
import https from 'https';
import { HttpsProxyAgent } from 'https-proxy-agent';

export default async function handler(req, res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');
  if(req.method === 'OPTIONS') return res.status(200).end();

  try{
    // Token - Vercel re A1_PWD re Token basithiba
    const token = process.env.A1_PWD || process.env.A1_TOKEN;
    const proxy = process.env.PROXY_URL;
    if(!token) return res.status(200).json({ status:'Failed', balance:0, message:'Token not set' });

    // A1 Balance - Token wala
    const url = `https://business.a1topup.com/recharge/api?token=${encodeURIComponent(token)}&action=balance&format=json`;
    const agent = proxy ? new HttpsProxyAgent(proxy) : undefined;

    const data = await new Promise((resolve, reject)=>{
      https.get(url, { agent }, (r)=>{
        let t=""; r.on('data',c=>t+=c); r.on('end',()=>resolve(t));
      }).on('error',e=>reject(e));
    });

    console.log('A1 BALANCE RAW:', data.slice(0,500));

    let bal = 0;
    try{
      const j = JSON.parse(data);
      // A1 kete bele balance / amount / data re deithae
      bal = j.balance || j.amount || j.data?.balance || j.data?.amount || 0;
      if(typeof bal === 'string') bal = parseFloat(bal.replace(/[^0-9.]/g,'')) || 0;
    }catch(e){
      // CSV format hele - "Success,1234.50" jemiti
      const m = data.match(/([0-9]+\.[0-9]{2}|[0-9]+)/);
      if(m) bal = parseFloat(m[0]) || 0;
    }

    return res.status(200).json({ status:'Success', balance: bal, raw: data.slice(0,200) });
  }catch(e){
    return res.status(200).json({ status:'Failed', balance:0, message: e.message });
  }
}
