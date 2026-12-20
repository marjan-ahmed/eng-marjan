import {oauthResourceMetadata,oauthSettings} from './oauth.js';

export async function resourceMetadata(){
 try{return Response.json(oauthResourceMetadata(),{headers:{'Cache-Control':'public,max-age=120','Access-Control-Allow-Origin':'*','X-Content-Type-Options':'nosniff'}});}
 catch{return Response.json({error:'OAuth is not configured'},{status:503,headers:{'Cache-Control':'no-store'}});}
}
export async function authorizationMetadata(){
 const cfg=oauthSettings();
 if(!cfg)return Response.json({error:'OAuth is not configured'},{status:503});
 try{
  // Compatibility endpoint for clients looking at the MCP host instead of following RFC 9728.
  // The upstream trusted provider owns client registration, PKCE, consent and token issuance.
  const upstream=await fetch(cfg.issuer+'/.well-known/oauth-authorization-server',{redirect:'error',headers:{Accept:'application/json'},signal:AbortSignal.timeout(5000)});
  if(!upstream.ok)return Response.json({error:'OAuth provider unavailable'},{status:502});
  const value=await upstream.json();
  if(value.issuer!==cfg.issuer)return Response.json({error:'OAuth issuer mismatch'},{status:502});
  return Response.json(value,{headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'public,max-age=120'}});
 }catch{return Response.json({error:'OAuth provider unavailable'},{status:502});}
}
