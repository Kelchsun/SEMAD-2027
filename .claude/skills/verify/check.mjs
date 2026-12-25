// Verificação de ponta a ponta. Uso e limites: SKILL.md nesta pasta.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtemp,readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {PGlite} from '@electric-sql/pglite';

const RAIZ=new URL('../../../',import.meta.url);
const livre=createServer();await new Promise(ok=>livre.listen(0,'127.0.0.1',ok));
const PORT=livre.address().port;await new Promise(ok=>livre.close(ok));
const site='http://localhost:'+PORT,ADMIN='admin@example.com',SENHA='senha-de-teste';
for(const k of ['RESEND_API_KEY','CERTIFICATE_FROM','CHAT_DAILY_LIMIT','GEMINI_MODEL'])delete process.env[k];
Object.assign(process.env,{PORT,SITE_URL:site,ADMIN_EMAILS:ADMIN,SUPABASE_URL:'https://banco.teste',SUPABASE_SECRET_KEY:'sb_secret_teste',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_teste',GEMINI_API_KEY:'teste'});

const pg=new PGlite();
await pg.exec('create role anon; create role authenticated; create role service_role bypassrls;');
for(const f of ['01-schema.sql','02-chat.sql'])await pg.exec(await readFile(new URL('supabase/'+f,RAIZ),'utf8'));

// Serviços externos simulados; as regras do banco são as do SQL real.
const user={id:'a4c39d80-cb38-4ad7-8f47-b09aa046f92f',email:ADMIN};
globalThis.fetch=async(url,opt={})=>{
 url=new URL(url);const data=opt.body?JSON.parse(opt.body):{},path=url.pathname;
 if(url.hostname==='generativelanguage.googleapis.com')return Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:'A SEMAD acontece de 15 a 19 de março de 2027.'}]}}]});
 if(url.hostname!=='banco.teste')throw Error('Chamada externa inesperada: '+url);
 if(path==='/auth/v1/token')return data.email===ADMIN&&data.password===SENHA?Response.json({access_token:'valido',refresh_token:'r',expires_in:3600,user}):Response.json({},{status:400});
 if(path==='/auth/v1/user')return opt.headers.Authorization==='Bearer valido'?Response.json(user):Response.json({},{status:401});
 if(path==='/auth/v1/logout')return new Response(null,{status:204});
 if(path==='/rest/v1/semad_audit'&&url.searchParams.get('action')==='neq.duplicate_blocked')return Response.json((await pg.query("select action,subject,actor,created_at from public.semad_audit where action<>'duplicate_blocked' order by created_at desc limit 100")).rows);
 const rpc=path.match(/^\/rest\/v1\/rpc\/(semad_[a-z_]+)$/);
 if(!rpc)throw Error('Rota do banco inesperada: '+path);
 try{
  const r=await pg.query(`select public.${rpc[1]}(${Object.keys(data).map((k,i)=>`${k} => $${i+1}`).join(',')}) as result`,Object.values(data));
  return Response.json(r.rows[0].result||null);
 }catch(e){return Response.json({message:e.message,code:e.code},{status:400});}
};
await import(new URL('server/local.js',RAIZ));

if(process.argv.includes('--servir'))console.log(`Serviços simulados. Login de teste: ${ADMIN} / ${SENHA} (Ctrl+C encerra)`);
else{
 let codigo=1;const {chromium}=createRequire(import.meta.url)('playwright');
 const fotos=await mkdtemp(join(tmpdir(),'verify-semad-')),navegador=await chromium.launch();
 try{
  const ctx=await navegador.newContext({viewport:{width:1280,height:800}});ctx.setDefaultTimeout(8000);
  const externos=[];await ctx.route(u=>u.origin!==site,r=>{externos.push(r.request().url());return r.abort();});
  const erros=[];ctx.on('weberror',e=>erros.push(e.error().message));
  const page=await ctx.newPage();
  const passo=async(nome,fn)=>{await fn();console.log('ok  '+nome);};
  const NOME='Pessoa de Teste',EMAIL='pessoa@example.com';let certificado;
  const inscrever=async()=>{
   await page.goto(site);await page.waitForTimeout(2000); // o servidor recusa envio em menos de 1,8 s
   await page.fill('#nome',NOME);await page.fill('#email',EMAIL);await page.selectOption('#perfil',{index:1});await page.check('#priv');await page.click('#go');
  };

  await passo('formulário vazio aponta os erros e não grava',async()=>{
   await page.goto(site);await page.click('#go');
   assert.match(await page.locator('#e-nome').innerText(),/Erro/);assert.match(await page.locator('#e-priv').innerText(),/Erro/);
   assert.equal((await pg.query('select count(*)::int n from public.semad_registrations')).rows[0].n,0);
  });
  await passo('inscrição grava e mostra o comprovante',async()=>{
   await inscrever();await page.locator('#rc.show').waitFor();
   const {rows}=await pg.query('select id,email from public.semad_registrations');
   assert.equal(rows.length,1);assert.equal(await page.locator('#rc-id').innerText(),rows[0].id);
   await page.waitForTimeout(1500); // a página rola até o comprovante
   const {y,height}=await page.locator('#rc').boundingBox();assert.ok(y>=0&&y+height<=800,'o comprovante ficou fora da tela');
   await page.screenshot({path:join(fotos,'comprovante.png')});
  });
  await passo('e-mail repetido não cria outra inscrição',async()=>{
   await inscrever();await page.locator('#st',{hasText:'já está inscrito'}).waitFor();
   assert.equal((await pg.query('select count(*)::int n from public.semad_registrations')).rows[0].n,1);
  });
  await passo('resposta perdida: tentar de novo mostra o comprovante da inscrição já gravada',async()=>{
   await page.clock.install({time:Date.now()+300000});await page.goto(site);await page.waitForTimeout(2000); // relógio 5 min adiantado
   await page.fill('#nome','Outra Pessoa');await page.fill('#email','outra@example.com');await page.selectOption('#perfil',{index:1});await page.check('#priv');
   await page.route('**/api/registrations',async r=>{await r.fetch();await r.abort();},{times:1});
   await page.click('#go');await page.locator('#st',{hasText:'Falha de conexão'}).waitFor();
   await page.click('#go');await page.locator('#rc.show').waitFor();
   const {rows}=await pg.query("select id from public.semad_registrations where email='outra@example.com'");
   assert.deepEqual(rows.map(r=>r.id),[await page.locator('#rc-id').innerText()]);
   await pg.query("delete from public.semad_registrations where email='outra@example.com'");
  });
  await passo('assistente responde',async()=>{
   await page.click('#co');await page.fill('#ci','Quando acontece?');await page.click('#cs');
   await page.locator('#cl',{hasText:'15 a 19 de março de 2027'}).waitFor();
   await page.route('**/api/chat',r=>r.fulfill({status:504,contentType:'text/html',body:'An error occurred'}));
   await page.fill('#ci','E o local?');await page.click('#cs');await page.locator('#cl',{hasText:'O assistente não conseguiu responder'}).waitFor();await page.unroute('**/api/chat');
  });
  await passo('painel exige login e recusa senha errada',async()=>{
   await page.goto(site+'/admin');assert.equal(new URL(page.url()).pathname,'/login');
   await page.fill('#email',ADMIN);await page.fill('#password','errada');await page.click('#login-form button');
   await page.locator('#login-message',{hasText:'inválid'}).waitFor();
   await page.fill('#password',SENHA);await page.click('#login-form button');await page.waitForURL('**/admin');
   await page.locator('.participant',{hasText:NOME}).waitFor();
  });
  await passo('certificado só sai com presença e condições confirmadas',async()=>{
   await page.click('[data-view="settings"]');await page.fill('#settings-hours','2');await page.fill('#settings-issuer','Organização SEMAD');await page.check('#settings-confirmed');await page.click('#settings-form [type=submit]');
   await page.locator('#admin-status',{hasText:'Condições salvas'}).waitFor();
   await page.click('[data-view="participants"]');
   const emitir=page.locator('.cert-action[data-action="issue"]');
   assert.ok(!await emitir.count()||await emitir.isDisabled(),'emissão liberada sem presença');
   await page.selectOption('.attendance-select','present');await page.locator('#admin-status',{hasText:'Presença atualizada'}).waitFor();
   const [aba]=await Promise.all([ctx.waitForEvent('page'),emitir.click()]);
   await aba.waitForURL('**/certificado/*');certificado=aba.url();
   assert.match(await aba.locator('main').innerText(),new RegExp(NOME));
   await aba.screenshot({path:join(fotos,'certificado.png')});await aba.close();
   await page.locator('#registrations-body a',{hasText:'Abrir'}).waitFor();await page.screenshot({path:join(fotos,'painel.png')});
  });
  await passo('trocar de palestra com a lista lenta ou fora do ar não grava na palestra errada',async()=>{
   const lista='**/api/admin/registrations?*',linhas=page.locator('.attendance-select');let liberar;
   await page.route(lista,async r=>{await new Promise(ok=>liberar=ok);await r.continue();});
   await page.selectOption('#activity-select','dia16-1');await page.waitForTimeout(200);
   assert.equal(await linhas.count(),0,'linhas da palestra anterior ainda clicáveis');
   liberar();await linhas.waitFor();await page.unroute(lista);
   await page.selectOption('.attendance-select','present');await page.locator('#admin-status',{hasText:'Presença atualizada'}).waitFor();
   assert.deepEqual((await pg.query("select activity_id from public.semad_attendance where status='present' order by 1")).rows.map(r=>r.activity_id),['dia15-1','dia16-1']);
   await page.route(lista,r=>r.fulfill({status:503,json:{message:'Banco fora do ar'}}));
   await page.selectOption('#activity-select','dia17-1');await page.locator('#admin-status',{hasText:'Banco fora do ar'}).waitFor();
   assert.equal(await linhas.count(),0,'linhas antigas depois da falha');
   await page.click('#refresh');await page.waitForTimeout(300);assert.equal(await page.locator('#admin-status').innerText(),'Banco fora do ar');
   await page.unroute(lista);await page.selectOption('#activity-select','dia15-1');await linhas.waitFor();
  });
  await passo('tirar a presença revoga o certificado',async()=>{
   await page.selectOption('.attendance-select','absent');await page.click('#confirm-save');
   await page.locator('#admin-status',{hasText:'Presença atualizada'}).waitFor();
   assert.equal((await ctx.request.get(certificado)).status(),404);
   assert.equal((await pg.query('select revoked from public.semad_certificates')).rows[0].revoked,true);
  });
  await passo('celular (390 px) sem rolagem lateral',async()=>{
   await page.setViewportSize({width:390,height:844});
   for(const [rota,foto] of [['/','celular.png'],['/admin','celular-painel.png']]){
    await page.goto(site+rota);await page.waitForTimeout(1500);await page.screenshot({path:join(fotos,foto)});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),rota+' rola para o lado');
   }
  });
  assert.deepEqual(externos,[],'pedidos a outros sites');
  assert.deepEqual(erros,[],'erros de JavaScript na página');
  console.log('\nTudo certo. Capturas em '+fotos);codigo=0;
 }catch(e){console.error(e);}
 finally{await navegador.close();}
 process.exit(codigo); // o servidor local não expõe como ser fechado
}
