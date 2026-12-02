import https from 'https';
import { HttpsProxyAgent } from 'https-proxy-agent';
export default async function handler(req, res){
  res.setHeader('Access-Control-Allow-Origin','*');
  try{
    const token = process.env.A1_PWD || process.env.A1_TOKEN;
    const proxy = process.env.PROXY_URL;
    const url = `https://business.a1topup.com/recharge/balance?token=${encodeURIComponent(token)}`;
    const agent = proxy ? new HttpsProxyAgent(proxy) : undefined;
    const data = await new Promise((resolve)=>{
      https.get(url, { agent }, (r)=>{ let t=""; r.on('data',c=>t+=c); r.on('end',()=>resolve(t)); }).on('error',()=>resolve(""));
    });
    let bal = parseFloat(String(data).replace(/[^0-9.]/g,'')) || 0;
    return res.json({ status:'Success', balance: bal, raw: String(data).slice(0,100) });
  }catch(e){ return res.json({ status:'Failed', balance:0 }); }
}
