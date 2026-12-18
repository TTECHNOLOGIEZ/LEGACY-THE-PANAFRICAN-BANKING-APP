// Enable only behind a server-verified user gateway with request quotas.
export default async function handler(req,res){
  if(req.method!=='POST')return res.status(405).end();
  if(!process.env.OPENAI_API_KEY||process.env.CONCIERGE_ENABLED!=='true')return res.status(503).json({});
  const question=req.body?.question;
  if(typeof question!=='string'||question.length>180||/[\d@]/.test(question))return res.status(400).json({});
  try{
    const response=await fetch('https://api.openai.com/v1/responses',{
      method:'POST',headers:{Authorization:`Bearer ${process.env.OPENAI_API_KEY}`,'Content-Type':'application/json'},signal:AbortSignal.timeout(6500),
      body:JSON.stringify({model:'gpt-4.1-mini',store:false,max_output_tokens:32,instructions:'Classify the user question. Return only one label: costs (fees), studio (transfer planning), cards, statements, vaults (saving), unknown. Never perform actions.',input:question})
    });
    if(!response.ok)return res.status(502).json({});
    const topic=(await response.json()).output?.[0]?.content?.[0]?.text?.trim();
    return res.json({topic:['costs','studio','cards','statements','vaults'].includes(topic)?topic:'unknown'});
  }catch{return res.status(502).json({});}
}
