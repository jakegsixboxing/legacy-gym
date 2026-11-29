/* ===== TICKET RELEASE · "Hold Me a Ticket" per-fighter holds, shirts & block approvals (22 Oct 2026) =====
   Visible to Jake and Alison only (fh_is_boss() server-side; every RPC returns null/boss_only for anyone else).
   Public pages: /fightnight/<slug> (api/fightnight.js a=share + fh.js). Tables fh_* in Supabase.
   Fighter-side card ("Your tickets") stays hidden until Settings → "Fighters can see their HQ" is switched on. */
(function(){
"use strict";
var BOSS=["15a011b9-e222-45f0-8eb9-d5338da935d1","f0cbff5d-db5c-4b86-8d35-9b94ad8a38ce"]; /* Jake, Alison */
function isBoss(){try{return !!(session&&session.user&&BOSS.indexOf(session.user.id)>=0);}catch(e){return false;}}
var $id=function(i){return document.getElementById(i);};
var T=function(m){try{toast(m);}catch(e){}};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[m];});}
function when(iso){if(!iso)return "";return new Date(iso).toLocaleString("en-AU",{weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"});}
function dollars(c){return "$"+Math.round((c||0)/100).toLocaleString("en-AU");}
function money(c){return "$"+((c||0)/100).toFixed(2).replace(/\.00$/,"");}
var APP="https://legacygym-app.vercel.app";
var LOGO=APP+"/img/fc/fc-logo.png";
var TN={gold:"Gold",silver:"Silver",ga:"GA"};
function link(slug){return APP+"/fightnight/"+slug;}

var S={ov:null,sel:null,det:null,q:"",sort:"az",busy:false,setOpen:false,my:null,myAt:0,mode:"staff"};

/* ---------- CSS ---------- */
var css=document.createElement("style");css.textContent=
".fnh{max-width:760px;margin:0 auto;padding-bottom:48px;--c:#1fb6e6;--c2:#7fe0ff;--ink:#f2f0eb;--mute:#8fa4ae;--line:#16303c;--panel:#0b1319;--panel2:#07141b;--green:#39FF88;--red:#ff8c98;--amber:#f5b942}"
+".fnh *{box-sizing:border-box}.fnh .back{background:none;border:0;color:var(--c2);font-weight:800;font-size:13px;letter-spacing:1px;padding:4px 0 10px;cursor:pointer;font-family:inherit}"
+".fnh .hd{display:flex;align-items:center;gap:12px;margin-bottom:12px}.fnh .hd img{height:46px}.fnh .hd .k{font-size:8px;font-weight:800;letter-spacing:3px;color:var(--c);text-transform:uppercase}.fnh .hd .t{font-family:Oswald,sans-serif;font-size:26px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;line-height:1;color:#fff}.fnh .hd .s{font-size:11px;color:var(--mute);margin-top:3px}"
+".fnh .lock{border:1px solid var(--line);background:var(--panel2);border-radius:10px;padding:8px 12px;font-size:11px;color:var(--mute);margin-bottom:12px}.fnh .lock b{color:var(--c2)}"
+".fnh .kp{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px}.fnh .kp div{border:1px solid var(--line);border-radius:12px;padding:10px 6px;background:var(--panel);text-align:center}.fnh .kp small{display:block;font-size:8px;letter-spacing:2px;text-transform:uppercase;color:var(--mute);font-weight:800}.fnh .kp b{display:block;font:700 26px/1 Oswald,sans-serif;color:#fff;margin-top:4px;font-variant-numeric:tabular-nums}.fnh .kp b.c{color:var(--c2)}.fnh .kp b.g{color:var(--green)}.fnh .kp b.a{color:var(--amber)}"
+".fnh .mny{border:1px solid var(--green);border-radius:14px;padding:12px;background:rgba(57,255,136,.06);margin-bottom:12px}.fnh .mny .k{font-size:9px;letter-spacing:2.5px;text-transform:uppercase;color:var(--green);font-weight:800}.fnh .mny b{display:block;font:700 30px/1 Oswald,sans-serif;color:#fff;margin-top:6px}.fnh .mny small{display:block;font-size:11px;color:#cfd8dc;margin-top:5px;line-height:1.5}"
+".fnh table.data{width:100%;border-collapse:collapse;font-size:12px}.fnh table.data th{font-size:9px;letter-spacing:1.3px;text-transform:uppercase;color:var(--mute);text-align:left;padding:6px 5px;border-bottom:1px solid var(--line);font-weight:800}.fnh table.data td{padding:8px 5px;border-bottom:1px solid #0f1e26;font-variant-numeric:tabular-nums;color:#fff}.fnh table.data td.m{color:var(--mute)}.fnh .tscroll{overflow-x:auto;border:1px solid var(--line);border-radius:12px;background:var(--panel);padding:4px 8px;margin-bottom:12px}"
+".fnh .sec{display:flex;justify-content:space-between;align-items:baseline;margin:16px 0 8px}.fnh .sec b{font:700 15px Oswald,sans-serif;text-transform:uppercase;letter-spacing:1px;color:#fff}.fnh .sec small{font-size:10.5px;color:var(--mute)}"
+".fnh .tools{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}.fnh .tools input,.fnh .tools select{flex:1;min-width:120px;background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:10px 12px;color:#fff;font:600 13px Montserrat,sans-serif;outline:none}.fnh .tools input:focus{border-color:var(--c)}"
+".fnh .fr{display:grid;grid-template-columns:44px 1fr auto;gap:10px;align-items:center;width:100%;text-align:left;border:1px solid var(--line);border-radius:12px;background:var(--panel);padding:9px 10px;margin-bottom:7px;color:#fff;cursor:pointer;font-family:inherit}.fnh .fr.req{border-color:var(--amber);background:linear-gradient(90deg,#2a2211,var(--panel))}"
+".fnh .fr img{width:44px;height:55px;object-fit:cover;object-position:top;border-radius:7px;background:var(--panel2);display:block}.fnh .fr .ph{width:44px;height:55px;border-radius:7px;background:var(--panel2);display:grid;place-items:center;font:700 14px Oswald,sans-serif;color:var(--mute)}"
+".fnh .fr .nm{font:700 16px/1.1 Oswald,sans-serif;text-transform:uppercase}.fnh .fr .sub{font-size:11px;color:var(--mute);margin-top:4px;line-height:1.5}.fnh .fr .sub i{font-style:normal;color:#fff;font-weight:800}.fnh .fr .bar{height:4px;background:var(--panel2);border-radius:2px;overflow:hidden;margin-top:6px}.fnh .fr .bar i{display:block;height:100%;background:linear-gradient(90deg,var(--c),var(--c2))}.fnh .fr .bar i.full{background:var(--green)}"
+".fnh .fr .rt{text-align:right}.fnh .fr .rt b{display:block;font:700 20px/1 Oswald,sans-serif;color:var(--c2);font-variant-numeric:tabular-nums}.fnh .fr .rt small{display:block;font-size:9px;letter-spacing:1px;text-transform:uppercase;color:var(--mute);font-weight:800;margin-top:3px}.fnh .fr .rt .pill{display:inline-block;font-size:9px;letter-spacing:1px;text-transform:uppercase;font-weight:800;color:#2a2211;background:var(--amber);border-radius:99px;padding:3px 7px;margin-top:4px}"
+".fnh .btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.fnh .b{border:1px solid var(--c);background:none;color:var(--c2);border-radius:10px;padding:10px 12px;font:700 12px Oswald,sans-serif;letter-spacing:1.2px;text-transform:uppercase;cursor:pointer}.fnh .b.p{background:var(--c);color:#03141c}.fnh .b.g{border-color:#1f5a3a;background:#0f2a1c;color:var(--green)}.fnh .b.sm{padding:6px 9px;font-size:10.5px}.fnh .b.r{border-color:#5a2630;color:var(--red)}.fnh .b:disabled{opacity:.45;cursor:default}"
+".fnh .prof{display:grid;grid-template-columns:96px 1fr;gap:12px;align-items:start;border:1px solid var(--line);border-radius:14px;background:var(--panel);padding:12px;margin-bottom:12px}.fnh .prof img{width:96px;border-radius:9px;display:block;background:var(--panel2)}.fnh .prof .nm{font:700 24px/1 Oswald,sans-serif;text-transform:uppercase;color:#fff}.fnh .prof .meta{font-size:11.5px;color:var(--mute);margin-top:5px;line-height:1.6}.fnh .prof .meta a{color:#fff;text-decoration:none;font-weight:700}.fnh .prof .u{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;color:var(--c2);margin-top:6px;word-break:break-all}"
+".fnh .req{border:1px solid var(--amber);border-radius:14px;padding:12px;background:#2a2211;margin-bottom:12px;font-size:12.5px;line-height:1.5;color:#fff}.fnh .req b{color:var(--amber)}.fnh .calm{border:1px solid var(--line);border-radius:14px;padding:12px;background:var(--panel);margin-bottom:12px;font-size:12px;line-height:1.5;color:var(--mute)}.fnh .calm b{color:#fff}"
+".fnh .grid10{display:grid;grid-template-columns:repeat(10,1fr);gap:5px;margin:10px 0 4px}.fnh .grid10 i{aspect-ratio:1;border-radius:6px;background:#15323f;display:block}.fnh .grid10 i.on{background:var(--c)}.fnh .grid10 i.w{background:#2a2211;border:1px dashed var(--amber)}"
+".fnh .row{border:1px solid var(--line);border-radius:12px;background:var(--panel);padding:10px 12px;margin-bottom:8px}.fnh .row .top{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.fnh .row .nm{font:700 15px/1.1 Oswald,sans-serif;text-transform:uppercase;color:#fff}.fnh .row .ft{font-size:11px;color:var(--c2);font-weight:800;margin-top:2px}.fnh .row .meta{font-size:11.5px;color:var(--mute);margin-top:5px;line-height:1.6}.fnh .row .meta a{color:#fff;text-decoration:none;font-weight:700}.fnh .row .tm{font-size:10px;color:var(--mute);white-space:nowrap;text-align:right}"
+".fnh .tag{display:inline-block;border:1px solid var(--line);border-radius:999px;padding:2px 8px;font-size:10px;font-weight:800;letter-spacing:.5px;color:#cfd8dc;margin:6px 4px 0 0}.fnh .tag.a{border-color:var(--amber);color:var(--amber)}.fnh .tag.c{border-color:var(--c);color:var(--c2)}.fnh .tag.g{border-color:#1f5a3a;color:var(--green)}"
+".fnh .q{margin-top:8px;border-left:3px solid var(--c);padding:6px 10px;background:rgba(31,182,230,.07);border-radius:0 8px 8px 0;font-size:12.5px;color:#fff;line-height:1.45}"
+".fnh .empty{text-align:center;color:var(--mute);font-size:12.5px;padding:22px 10px;border:1px dashed var(--line);border-radius:12px}"
+".fnh .set{border:1px solid var(--line);border-radius:14px;background:var(--panel);padding:12px;margin-top:8px}.fnh .set .tg{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #0f1e26}.fnh .set .tg:last-child{border:0}.fnh .set .tg b{display:block;font-size:13px;color:#fff}.fnh .set .tg small{display:block;font-size:11px;color:var(--mute);margin-top:2px;line-height:1.4}.fnh .sw{width:44px;height:26px;border-radius:99px;background:#15323f;border:0;position:relative;flex:none;cursor:pointer}.fnh .sw:after{content:\"\";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#8fa4ae;transition:.15s}.fnh .sw.on{background:var(--c)}.fnh .sw.on:after{left:21px;background:#04141b}"
+".fnh .set input{width:90px;background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:8px;color:#fff;font:600 13px Montserrat,sans-serif;text-align:right}"
+".fnh .modes{display:flex;gap:4px;padding:4px;background:var(--panel2);border:1px solid var(--line);border-radius:12px;margin-bottom:12px}.fnh .modes button{flex:1;border:0;background:transparent;color:var(--mute);border-radius:9px;padding:10px 4px;font:600 11px/1.2 Oswald,sans-serif;letter-spacing:.8px;text-transform:uppercase;cursor:pointer}.fnh .modes button.on{background:var(--c);color:#03141c}.fnh .modes button small{display:block;font:600 8.5px Montserrat,sans-serif;letter-spacing:0;text-transform:none;margin-top:2px;opacity:.8}"
+".fnh .guest{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#06080a}.fnh .guest iframe{display:block;width:100%;height:78vh;border:0;background:#06080a}.fnh .pv{border:1px solid #6b5520;background:#2a2211;color:#f5b942;border-radius:10px;padding:8px 12px;font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase;text-align:center;margin-bottom:10px}"
+"#fnhHome{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:linear-gradient(90deg,#0b2a38,#07141b);border:1px solid #1fb6e6;border-radius:12px;padding:12px 14px;margin:0 0 11px;color:#f2f0eb;cursor:pointer;font-family:inherit;box-shadow:0 0 0 1px rgba(31,182,230,.15)}#fnhHome img{height:40px;flex:none}#fnhHome .k{font-size:7.5px;font-weight:800;letter-spacing:2px;color:#1fb6e6;text-transform:uppercase}#fnhHome .t{font-family:Oswald,sans-serif;font-size:17px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;line-height:1.1;margin-top:2px;color:#fff}#fnhHome .s{font-size:10.5px;color:#8fa4ae;margin-top:2px}#fnhHome .a{margin-left:auto;color:#7fe0ff;font-weight:800;font-size:12px;flex:none}#fnhHome .a.n{color:#2a2211;background:#f5b942;border-radius:99px;padding:4px 9px;font-size:11px}"
+".fnhMy{background:linear-gradient(180deg,#0c1d26,#0b1319);border:1px solid #1b5b70;border-radius:16px;padding:14px;margin:0 0 11px;color:#f2f0eb;font-family:inherit}.fnhMy .h{display:flex;justify-content:space-between;align-items:center;gap:8px}.fnhMy .h b{font:700 18px Oswald,sans-serif;text-transform:uppercase;color:#fff}.fnhMy .h span{font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:#7fe0ff;font-weight:800;border:1px solid #1b5b70;border-radius:99px;padding:4px 8px}.fnhMy .tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}.fnhMy .tiles div{background:#07141b;border:1px solid #16303c;border-radius:10px;padding:8px 4px;text-align:center}.fnhMy .tiles b{display:block;font:600 20px/1 Oswald,sans-serif;color:#fff}.fnhMy .tiles small{display:block;font-size:8.5px;letter-spacing:1.2px;text-transform:uppercase;color:#8fa4ae;margin-top:3px;font-weight:800}.fnhMy .grid10{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;margin-top:10px}.fnhMy .grid10 i{aspect-ratio:1;border-radius:5px;background:#15323f;display:block}.fnhMy .grid10 i.on{background:#1fb6e6}#fnhMy p{font-size:12px;color:#8fa4ae;margin:9px 0 0;line-height:1.5}#fnhMy p b{color:#fff}.fnhMy .btns{display:flex;gap:8px;margin-top:10px}.fnhMy .b{flex:1;border:1px solid #1fb6e6;background:none;color:#7fe0ff;border-radius:10px;padding:11px 8px;font:700 12px Oswald,sans-serif;letter-spacing:1.2px;text-transform:uppercase;cursor:pointer}.fnhMy .b.p{background:#1fb6e6;color:#03141c}.fnhMy .b:disabled{opacity:.45;cursor:default}.fnhMy .req{margin-top:10px;border:1px solid #6b5520;background:#2a2211;border-radius:10px;padding:9px 11px;font-size:12px;line-height:1.5;color:#fff}.fnhMy .req b{color:#f5b942}.fnhMy .who{margin-top:10px;display:grid;gap:4px}.fnhMy .who div{display:flex;justify-content:space-between;font-size:12px;background:#07141b;border:1px solid #16303c;border-radius:8px;padding:7px 10px}.fnhMy .who span{color:#8fa4ae;font-size:11px}.fnhMy .who div{align-items:center;gap:8px}.fnhMy .demo{margin:-4px -4px 10px;background:#2a2211;color:#f5b942;border:1px solid #6b5520;border-radius:9px;padding:7px 10px;font-size:10px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;text-align:center}.fnhMy .b.big{padding:15px 8px;font-size:15px;letter-spacing:2px}.fnhMy .lnk{margin-top:8px;font-family:ui-monospace,Menlo,monospace;font-size:10.5px;color:#7fe0ff;word-break:break-all;text-align:center}.fnhMy .me{display:grid;grid-template-columns:62px 1fr;gap:12px;align-items:center;margin-top:12px;background:#07141b;border:1px solid #16303c;border-radius:12px;padding:10px}.fnhMy .me img{width:62px;height:78px;object-fit:cover;object-position:top;border-radius:8px;background:#06080a;display:block}.fnhMy .me b{display:block;font:700 18px/1 Oswald,sans-serif;text-transform:uppercase;color:#fff;margin-top:3px}.fnhMy .me small{display:block;font-size:11px;color:#8fa4ae;margin-top:4px;line-height:1.4}.fnhMy .k3{font-size:8.5px;letter-spacing:1.5px;text-transform:uppercase;color:#7fe0ff;font-weight:800}.fnhMy .k2{margin-top:12px;font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:#7fe0ff;font-weight:800}";
document.head.appendChild(css);

/* ---------- data ---------- */
async function load(){var r=await sb.rpc("fh_admin_overview");if(r.error){T(r.error.message);return;}S.ov=r.data;}
async function loadDet(id){var r=await sb.rpc("fh_admin_fighter",{p_id:id});if(r.error){T(r.error.message);return;}S.det=r.data;}
function fighters(){var L=(S.ov&&S.ov.fighters)||[];var q=S.q.trim().toLowerCase();if(q)L=L.filter(function(f){return f.name.toLowerCase().indexOf(q)>=0;});
  L=L.slice();if(S.sort==="held")L.sort(function(a,b){return (b.held-a.held)||a.last.localeCompare(b.last);});else if(S.sort==="value")L.sort(function(a,b){return (b.value_cents-a.value_cents)||a.last.localeCompare(b.last);});else if(S.sort==="shares")L.sort(function(a,b){return ((b.shares|0)-(a.shares|0))||a.last.localeCompare(b.last);});else if(S.sort==="noshare")L.sort(function(a,b){return ((a.shares|0)-(b.shares|0))||a.last.localeCompare(b.last);});
  return L;}

/* ---------- paint ---------- */
function paint(){var m=$id("main");if(!m||view!=="fnhold")return;
  if(!isBoss()){m.innerHTML='<div class="fnh"><div class="empty">Not for you, sorry.</div></div>';return;}
  if(!S.ov){m.innerHTML='<div class="fnh"><div class="empty">Loading…</div></div>';return;}
  m.innerHTML='<div class="fnh">'+(S.sel&&S.det?detHtml():ovHtml())+'</div>';}
function head(sub){return '<div class="hd"><img src="'+LOGO+'" alt=""><div><div class="k">Fight Club · Sat 19 Dec</div><div class="t">Ticket Release</div><div class="s">'+sub+'</div></div></div>';}
function ovHtml(){
  var o=S.ov,st=o.settings||{},v=o.venue||{},F=o.fighters||[],sp=o.sponsor||{};
  var held=0,val=0,pend=0,wait=0,gold=0,silver=0,ga=0;F.forEach(function(f){held+=f.held|0;val+=f.value_cents|0;pend+=f.pending?1:0;wait+=f.waitlist|0;gold+=f.gold|0;silver+=f.silver|0;ga+=f.ga|0;});
  var h='<button class="back" onclick="go(\'home\')">‹ Home</button>'+head("Every fighter's holds, shirts and block requests · Jake &amp; Alison only")
   +'<div class="lock"><b>Only you and Alison see this.</b> Fighters see nothing yet'+(st.fighters_live?' — <b style="color:var(--amber)">actually, their HQ card is switched ON</b>':'')+'. Supporters only ever see their own fighter\'s page — counts, never names or money.</div>'
   +'<div class="mny"><div class="k">Estimated value held · all fighters</div><b>'+dollars(val)+'</b><small>'+held+' seats held · valued at the middle of each price range ('+["gold","silver","ga"].filter(function(k){return (st.tiers||{})[k];}).map(function(k){return money(st.tiers[k].mid||st.tiers[k].low);}).join(" / ")+') until prices are confirmed. Shirts: '+(o.shirts_total|0)+' requested = '+dollars((o.shirts_total|0)*(st.shirt_cents|0))+'.</small></div>'
   +'<div class="kp" style="grid-template-columns:repeat(2,1fr)"><div><small>Fighters who\'ve shared</small><b class="g">'+F.filter(function(f){return (f.shares|0)>0;}).length+'<span style="font-size:13px;color:var(--mute)">/'+F.length+'</span></b></div><div><small>Share taps · all fighters</small><b class="c">'+F.reduce(function(a,f){return a+(f.shares|0);},0)+'</b></div></div>'
   +'<div class="kp"'+((st.tiers||{}).silver?'':' style="grid-template-columns:repeat(3,1fr)"')+'><div><small>Gold</small><b class="c">'+gold+'</b></div>'+((st.tiers||{}).silver?'<div><small>Silver</small><b class="c">'+silver+'</b></div>':'')+'<div><small>GA</small><b class="c">'+ga+'</b></div><div style="cursor:pointer;border-color:#6b1f4a;background:#1d0c17" onclick="if(window.SPON){SPON.tab=\'new\';SPON.rows=null;}go(\'sponsorship\')" title="Open sponsorship inquiries"><small>Sponsorship inquiries</small><b style="color:#ff8cc6">'+(sp.total|0)+'</b>'+((sp.new|0)?'<span style="display:block;font-size:9px;font-weight:800;color:#ff8cc6;margin-top:2px">'+(sp.new|0)+' new ›</span>':'<span style="display:block;font-size:9px;font-weight:800;color:var(--mute);margin-top:2px">open ›</span>')+'</div></div>';
  h+='<div class="sec"><b>Venue — all tickets</b><small>caps across the whole night</small></div><div class="tscroll"><table class="data"><tr><th>Tier</th><th>Max</th><th>Held</th><th>Left</th></tr>'
   +["gold","silver","ga"].filter(function(k){return (st.tiers||{})[k];}).map(function(k){var t=v[k]||{},tt=(st.tiers||{})[k]||{};var left=t.left|0;return '<tr><td>'+esc(tt.nm||k)+'<br><span class="m" style="font-size:10px">'+esc(tt.where||"")+'</span></td><td class="m">'+(t.cap|0)+' '+(k==="ga"?"tickets":"tables · "+(t.total|0)+" seats")+'</td><td>'+(t.held|0)+'</td><td>'+(k==="ga"?left+" tickets":Math.ceil(left/(t.seats||1))+" tables")+'</td></tr>';}).join("")+'</table></div>';
  if(pend){h+='<div class="sec"><b>Needs you</b><small>'+pend+' fighter'+(pend>1?"s have":" has")+' filled their block and asked for more</small></div>'+F.filter(function(f){return f.pending;}).map(frHtml).join("");}
  h+='<div class="sec"><b>Every fighter</b><small>'+F.length+' on the card · tap one</small></div>'
   +'<div class="tools"><input placeholder="Search a fighter…" value="'+esc(S.q)+'" oninput="fnhQ(this.value)"><select onchange="fnhSort(this.value)"><option value="az"'+(S.sort==="az"?" selected":"")+'>A–Z</option><option value="held"'+(S.sort==="held"?" selected":"")+'>Most held</option><option value="value"'+(S.sort==="value"?" selected":"")+'>Highest value</option><option value="shares"'+(S.sort==="shares"?" selected":"")+'>Most shares</option><option value="noshare"'+(S.sort==="noshare"?" selected":"")+'>Not shared yet</option></select></div>'
   +(fighters().map(frHtml).join("")||'<div class="empty">No one matches.</div>');
  h+='<div class="sec"><b>Settings</b><small>changes hit every page instantly</small></div><div class="set">'
   +tg("public_live",st.public_live,"Fighter pages are open","People can hold tickets and request shirts on /fightnight/&lt;name&gt;. Off = pages say “holds open soon”.")
   +tg("fighters_live",st.fighters_live,"Fighters can see their HQ","Shows each fighter a “Your tickets” card on their home screen: who\'s holding, the I-need-more-tickets button, their link. Keep OFF until you\'re ready.")
   +'<div class="tg"><div><b>Demo as a fighter</b><small>Shows you and Ali that fighter\'s “Your tickets” card on your own home screen so you can play with it. Fighters still see nothing.</small></div><select onchange="fnhSet(\'demo_fighter_id\',this.value)" style="background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:8px;color:#fff;font:600 12px Montserrat,sans-serif;max-width:150px"><option value="">Off</option>'+F.map(function(f){return '<option value="'+f.id+'"'+(st.demo_fighter_id===f.id?" selected":"")+'>'+esc(f.name)+'</option>';}).join("")+'</select></div>'
   +'<div class="tg"><div><b>Launch notice</b><small>Puts a one-time “Your Fight Night page is live — Share my page” card on every fighter\'s home screen. Flip fighters ON first.</small></div><button class="b sm" onclick="fnhLaunch()">Send to all fighters</button></div>'
   +'<div class="tg"><div><b>First block</b><small>Holds every fighter starts with.</small></div><input type="number" min="1" max="100" value="'+(st.first_block|0)+'" onchange="fnhSetNum(\'first_block\',this.value)"></div>'
   +'<div class="tg"><div><b>Top-up block</b><small>How many open each time you approve “I need more tickets”.</small></div><input type="number" min="1" max="50" value="'+(st.block_size|0)+'" onchange="fnhSetNum(\'block_size\',this.value)"></div>'
   +'<div class="tg"><div><b>Team shirt price</b><small>Shown on every fighter page. Pre-request only, nothing charged.</small></div><input type="number" step="0.01" min="0" value="'+((st.shirt_cents|0)/100).toFixed(2)+'" onchange="fnhSetNum(\'shirt_cents\',Math.round(parseFloat(this.value||0)*100))"></div></div>'
   +'<div class="calm" style="margin-top:12px"><b>Tier prices and caps</b> live in the database (Gold table $199–220 · 14 tables of 10 · GA $69.99–120 · 280 across the GA areas). Tell me when pricing and the seating map are final and I\'ll set the numbers.</div>';
  return h;}
function tg(key,on,label,sub){return '<div class="tg"><div><b>'+label+'</b><small>'+sub+'</small></div><button class="sw'+(on?" on":"")+'" onclick="fnhSet(\''+key+'\','+(on?"false":"true")+')" aria-label="'+label+'"></button></div>';}
function frHtml(f){var img=f.poster||f.photo;var pct=f.block?Math.min(100,Math.round(100*f.held/f.block)):0;
  return '<button class="fr'+(f.pending?" req":"")+'" onclick="fnhOpen(\''+f.id+'\')">'+(img?'<img src="'+esc(img)+'" alt="">':'<div class="ph">'+esc((f.first||"?")[0]+(f.last||"?")[0])+'</div>')
   +'<div><div class="nm">'+esc(f.name)+'</div><div class="sub"><i>'+(f.held|0)+'/'+(f.block|0)+'</i> held · '+(f.gold|0)+' gold · '+((f.silver|0)?(f.silver|0)+' silver · ':'')+(f.ga|0)+' GA'+((f.waitlist|0)?' · <i>'+f.waitlist+'</i> waiting':'')+((f.shirt_qty|0)?' · <i>'+f.shirt_qty+'</i> shirts':'')+((f.shares|0)?' · <i style="color:var(--green)">'+f.shares+'</i> share'+(f.shares===1?'':'s'):' · <span style="color:var(--amber)">not shared yet</span>')+(f.poster?'':' · <span style="color:var(--amber)">no poster</span>')+'</div><div class="bar"><i class="'+(pct>=100?"full":"")+'" style="width:'+pct+'%"></i></div></div>'
   +'<div class="rt"><b>'+dollars(f.value_cents)+'</b><small>est.</small>'+(f.pending?'<span class="pill">Wants +'+(S.ov.settings.block_size|0)+'</span>':'')+'</div></button>';}

function detHtml(){
  var d=S.det,f=d.fighter,st=S.ov.settings||{},img=f.poster||f.photo,u=link(f.slug);
  var modes='<div class="modes"><button class="'+(S.mode==="staff"?"on":"")+'" onclick="fnhMode(\'staff\')">Staff<small>you &amp; Ali</small></button><button class="'+(S.mode==="fighter"?"on":"")+'" onclick="fnhMode(\'fighter\')">Fighter<small>'+esc(f.first)+'\'s view</small></button><button class="'+(S.mode==="guest"?"on":"")+'" onclick="fnhMode(\'guest\')">Guest<small>the link</small></button></div>';
  if(S.mode==="guest")return '<button class="back" onclick="fnhBack()">‹ All fighters</button>'+modes+'<div class="pv">Exactly what a supporter sees when they open '+esc(f.first)+'\'s link · it\'s the live page, so anything submitted is real</div><div class="guest"><iframe src="'+u+'?preview=1" title="'+esc(f.name)+' page"></iframe></div><div class="btns"><a class="b sm" style="text-decoration:none" href="'+u+'" target="_blank" rel="noopener">Open full size</a><button class="b sm" onclick="fnhCopy(\''+u+'\')">Copy link</button></div>';
  if(S.mode==="fighter")return '<button class="back" onclick="fnhBack()">‹ All fighters</button>'+modes+'<div class="pv">Exactly what '+esc(f.first)+' sees on the home screen once fighter HQ is switched on · buttons are inert here</div>'+hqHtml({fighter:f,block:d.block,held:d.held,left:d.left,gold:d.gold,silver:d.silver,ga:d.ga,pending:d.pending,holds:(d.holds||[]).map(function(x){return {name:x.name,tier:x.tier,status:x.status};}),songs:d.songs||[],shirt_qty:d.shirt_qty},true);
  var h='<button class="back" onclick="fnhBack()">‹ All fighters</button>'+modes
   +'<div class="prof">'+(img?'<img src="'+esc(img)+'" alt="">':'<div class="ph" style="width:96px;height:120px;border-radius:9px;background:var(--panel2)"></div>')+'<div><div class="nm">'+esc(f.name)+'</div><div class="meta">'+(f.weight?esc(f.weight)+' kg · ':'')+(f.suburb?esc(f.suburb)+' · ':'')+(f.poster?'poster on file':'<span style="color:var(--amber)">no poster yet — page shows their gym photo</span>')+'<br>'+(f.phone?'<a href="tel:'+esc(f.phone)+'">'+esc(f.phone)+'</a> · ':'')+(f.email?'<a href="mailto:'+esc(f.email)+'">'+esc(f.email)+'</a>':'')+'</div><div class="u">'+esc(u)+'</div>'
   +'<div class="btns"><button class="b sm p" onclick="fnhCopy(\''+u+'\')">Copy link</button><button class="b sm" onclick="fnhShare(\''+u+'\',\''+esc(f.first)+'\')">Share</button><a class="b sm" style="text-decoration:none" href="'+u+'" target="_blank" rel="noopener">Open page</a></div></div></div>';
  h+='<div class="mny"><div class="k">'+esc(f.first)+'\'s estimated value</div><b>'+dollars(d.value_cents)+'</b><small>'+(d.gold|0)+' gold · '+((d.silver|0)?(d.silver|0)+' silver · ':'')+(d.ga|0)+' GA · '+(d.shirt_qty|0)+' shirt'+(d.shirt_qty===1?"":"s")+' ('+dollars((d.shirt_qty|0)*(st.shirt_cents|0))+'). Only you and Alison see money.</small></div>'
   +'<div class="kp" style="grid-template-columns:repeat(5,1fr)"><div><small>Held</small><b>'+(d.held|0)+'<span style="font-size:13px;color:var(--mute)">/'+(d.block|0)+'</span></b></div><div><small>Blocks</small><b class="c">'+(d.blocks|0)+'</b></div><div><small>Waiting</small><b class="'+((d.waitlist|0)?"a":"")+'">'+(d.waitlist|0)+'</b></div><div><small>Shirts</small><b>'+(d.shirt_qty|0)+'</b></div><div><small>Shares</small><b class="'+((d.shares|0)?"g":"a")+'">'+(d.shares|0)+'</b></div></div>'
   +((d.last_share)?'<div class="calm" style="padding:9px 12px"><b>Last shared</b> '+when(d.last_share)+' · every Share / Copy link / Save poster tap is in Activity below.</div>':'<div class="calm" style="padding:9px 12px;border-color:#6b5520"><b style="color:var(--amber)">Hasn\'t shared yet.</b> Nothing logged from the Share, Copy link or Save poster buttons on '+esc(f.first)+'\'s card.</div>')
   +gridHtml(d);
  if(d.pending)h+='<div class="req"><b>'+esc(f.first)+' has filled the block and asked for more.</b> Approving opens another '+(st.block_size|0)+' on the page straight away.<div class="btns"><button class="b g" onclick="fnhDecide(\''+f.id+'\',true)">Approve +'+(st.block_size|0)+'</button><button class="b" onclick="fnhDecide(\''+f.id+'\',false)">Not yet</button></div></div>';
  else h+='<div class="calm"><b>No open request.</b> You can top '+esc(f.first)+' up without being asked.<div class="btns"><button class="b sm" onclick="fnhBlocks(\''+f.id+'\','+((d.blocks|0)+1)+')">Open +'+(st.block_size|0)+' now</button><button class="b sm" onclick="fnhAskBlocks(\''+f.id+'\','+(d.blocks|0)+')">Set blocks…</button></div></div>';
  var H=(d.holds||[]).filter(function(x){return x.status==="held";}),W=(d.holds||[]).filter(function(x){return x.status==="waitlist";});
  h+='<div class="sec"><b>Holding ('+H.length+')</b><small>'+(H.length?'<button class="b sm" onclick="fnhCsv()">CSV</button>':'')+'</small></div>'+(H.map(holdHtml).join("")||'<div class="empty">No holds yet. Share the link above.</div>');
  if(W.length)h+='<div class="sec"><b>Waiting ('+W.length+')</b><small>first in line when a block opens</small></div>'+W.map(holdHtml).join("");
  var SH=d.shirts||[];
  h+='<div class="sec"><b>Team '+esc(f.last)+' gear ('+SH.reduce(function(a,x){return a+(x.qty|0);},0)+')</b><small>'+money(st.shirt_cents)+' each · shirts &amp; singlets · pre-requests</small></div>'+(SH.map(function(x){return '<div class="row"><div class="top"><div><div class="nm">'+esc(x.name)+'</div><div class="ft">'+esc(x.colour==="black"?"black & white":(x.colour||""))+' '+esc(x.style||"shirt")+' · '+esc(x.size)+' × '+(x.qty|0)+' · '+esc(x.status)+'</div><div class="meta"><a href="tel:'+esc(x.mobile)+'">'+esc(x.mobile)+'</a> · <a href="mailto:'+esc(x.email)+'">'+esc(x.email)+'</a></div></div><div class="tm">'+when(x.created_at)+'<br><button class="b sm r" style="margin-top:6px" onclick="fnhRemove(\'shirt\','+x.id+',\''+esc(x.name)+'\')">Remove</button></div></div></div>';}).join("")||'<div class="empty">No shirt requests yet.</div>');
  var SG=d.songs||[];
  h+='<div class="sec"><b>Walkout song ('+SG.length+')</b><small>'+(f.walkout?'locked in: '+esc(f.walkout):'nothing picked yet')+'</small></div>'+(SG.map(function(x){return '<div class="row"><div class="top"><div><div class="nm" style="text-transform:none">'+esc(x.song)+'</div><div class="meta">'+esc(x.name)+(x.status==="picked"?' · <span style="color:var(--green);font-weight:800">PICKED</span>':'')+'</div></div><div class="tm">'+when(x.created_at)+'<br><button class="b sm r" style="margin-top:6px" onclick="fnhRemove(\'song\','+x.id+',\''+esc(x.song)+'\')">Remove</button></div></div></div>';}).join("")||'<div class="empty">No song suggestions yet.</div>');
  h+='<div class="sec"><b>Activity</b><small>newest first</small></div>'+((d.audit||[]).slice(0,30).map(function(a){return '<div class="row" style="padding:8px 12px"><div class="top"><div style="font-size:12px"><span class="tag '+(a.action==="hold"?"c":a.action==="request"?"a":a.action==="approved"?"g":"")+'" style="margin:0 8px 0 0">'+esc(a.action)+'</span>'+esc(a.detail||"")+'</div><div class="tm">'+when(a.at)+'</div></div></div>';}).join("")||'<div class="empty">Nothing yet.</div>');
  return h;}
function gridHtml(d){var h="",n=Math.max(10,d.block|0);for(var i=0;i<n;i++)h+='<i class="'+(i<(d.held|0)?"on":"")+'"></i>';for(var j=0;j<Math.min(10,d.waitlist|0);j++)h+='<i class="w"></i>';return '<div class="grid10">'+h+'</div>';}
function holdHtml(x){return '<div class="row"><div class="top"><div><div class="nm">'+esc(x.name)+'</div><div class="ft">'+TN[x.tier]+((x.seats|0)>1?' · '+(x.seats===10?'full table (10)':x.seats+' seats'):'')+(x.status==="waitlist"?' · waiting':'')+'</div><div class="meta"><a href="tel:'+esc(x.mobile)+'">'+esc(x.mobile)+'</a> · <a href="mailto:'+esc(x.email)+'">'+esc(x.email)+'</a>'+(x.consent?'':' · <span style="color:var(--amber)">no contact consent</span>')+'</div>'+(x.message?'<div class="q">“'+esc(x.message)+'”</div>':'')+'</div><div class="tm">'+when(x.created_at)+'<br><button class="b sm r" style="margin-top:6px" onclick="fnhRemove(\'hold\','+x.id+',\''+esc(x.name)+'\')">Remove</button></div></div></div>';}

/* ---------- actions ---------- */
window.fnhQ=function(v){S.q=v;var m=$id("main");if(!m)return;paint();var i=m.querySelector(".tools input");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}};
window.fnhSort=function(v){S.sort=v;paint();};
window.fnhOpen=async function(id){S.sel=id;S.det=null;S.mode="staff";paint();await loadDet(id);paint();window.scrollTo(0,0);};
window.fnhMode=function(m){S.mode=m;paint();};
window.fnhBack=async function(){S.mode="staff";S.sel=null;S.det=null;await load();paint();window.scrollTo(0,0);};
async function refresh(){await load();if(S.sel)await loadDet(S.sel);paint();}
window.fnhDecide=async function(id,ok){if(S.busy)return;S.busy=true;var r=await sb.rpc("fh_admin_decide",{p_id:id,p_ok:ok});S.busy=false;if(r.error||!r.data||!r.data.ok)return T((r.error&&r.error.message)||"Couldn't do that.");T(ok?"Approved — another block is open on the page":"Declined for now");await refresh();};
window.fnhBlocks=async function(id,n){if(S.busy)return;S.busy=true;var r=await sb.rpc("fh_admin_set_blocks",{p_id:id,p_blocks:n});S.busy=false;if(r.error||!r.data||!r.data.ok)return T((r.error&&r.error.message)||"Couldn't do that.");T("Blocks set to "+n);await refresh();};
window.fnhAskBlocks=function(id,cur){var v=prompt("How many blocks of "+(S.ov.settings.block_size|0)+" for this fighter?",String(cur||1));if(v===null)return;var n=parseInt(v,10);if(isNaN(n)||n<0||n>50)return T("0 to 50.");fnhBlocks(id,n);};
window.fnhRemove=async function(kind,id,name){if(!confirm(kind==="song"?"Remove the suggestion \""+name+"\"?":"Remove "+name+"'s "+(kind==="hold"?"hold":"shirt request")+"? They can do it again from the page."))return;var r=await sb.rpc("fh_admin_remove",{p_kind:kind,p_id:id});if(r.error||!r.data||!r.data.ok)return T((r.error&&r.error.message)||"Couldn't remove that.");T("Removed.");await refresh();};
window.fnhSet=async function(key,val){var p={};p[key]=val;var r=await sb.rpc("fh_admin_settings",{p:p});if(r.error||!r.data||!r.data.ok)return T((r.error&&r.error.message)||"Couldn't save.");T(key==="fighters_live"?(val?"Fighters can now see their HQ card":"Fighter HQ hidden again"):key==="public_live"?(val?"Pages open":"Pages paused"):key==="demo_fighter_id"?(val?"Demo card is on your home screen":"Demo card off"):"Saved");S.my=null;S.myAt=0;S.myJson=null;var mc=$id("fnhMy");if(mc)mc.remove();await refresh();};
window.fnhLaunch=async function(){var st=(S.ov&&S.ov.settings)||{};if(!st.fighters_live&&!confirm("Fighters can't see their HQ yet (switch is OFF). Send the launch notice anyway?"))return;if(!confirm("Send the “Your Fight Night page is live” notice to every fighter now?"))return;var r=await sb.rpc("fh_admin_launch_notice");if(r.error||!r.data||!r.data.ok)return T((r.error&&r.error.message)||"Couldn't send.");T("Sent to "+r.data.sent+" fighter"+(r.data.sent===1?"":"s"));await refresh();};
window.fnhSetNum=async function(key,val){var n=parseInt(val,10);if(isNaN(n)||n<0)return T("Enter a number.");fnhSet(key,n);};
window.fnhCopy=async function(u){try{await navigator.clipboard.writeText(u);T("Link copied.");}catch(e){prompt("Copy this link:",u);}};
window.fnhShare=async function(u,first){var t=first+" is fighting at Legacy on Dec 19. Hold a ticket to "+first+"'s name — nothing to pay yet: "+u;try{if(navigator.share){await navigator.share({title:first+" · Fight Night",text:t,url:u});return;}}catch(e){if(e&&e.name==="AbortError")return;}fnhCopy(u);};
window.fnhCsv=function(){var d=S.det;if(!d)return;var H=["name","tier","seats","status","mobile","email","consent","message","held_at"];
 var lines=[H.join(",")].concat((d.holds||[]).map(function(r){return [r.name,r.tier,r.seats||1,r.status,r.mobile,r.email,r.consent?"yes":"no",r.message||"",r.created_at].map(function(v){v=String(v==null?"":v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}).join(",");}));
 var b=new Blob(["﻿"+lines.join("\n")],{type:"text/csv;charset=utf-8"});var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="holds-"+d.fighter.slug+"-"+new Date().toISOString().slice(0,10)+".csv";document.body.appendChild(a);a.click();setTimeout(function(){a.remove();},500);};
window.fnhEnter=function(){if(!isBoss()){T("Not for you, sorry.");return;}S.sel=null;S.det=null;go("fnhold");};

/* ---------- hooks ---------- */
try{NAV_TAB.fnhold="home";}catch(e){}
var _render=window.render;window.render=function(){if(view==="fnhold"){var m=$id("main");if(m&&!S.ov)m.innerHTML='<div class="fnh"><div class="empty">Opening Ticket Release…</div></div>';load().then(paint);return;}return _render.apply(this,arguments);};
function homeCard(){
  var ex=$id("fnhHome");
  if(!isBoss()){if(ex&&ex.parentNode)ex.parentNode.removeChild(ex);return;} /* never on screen for anyone else */
  if(view!=="home")return;var m=$id("main");if(!m||ex)return;
  var b=document.createElement("button");b.id="fnhHome";b.onclick=window.fnhEnter;
  var pend=S.ov?(S.ov.fighters||[]).filter(function(f){return f.pending;}).length:0,spn=S.ov&&S.ov.sponsor?(S.ov.sponsor.new|0):0;
  b.innerHTML='<img src="'+LOGO+'" alt=""><div><div class="k">Fight Club · Sat 19 Dec · Hold Me a Ticket</div><div class="t">Ticket Release</div><div class="s">Every fighter\'s holds, shirts &amp; sponsorship inquiries · Jake &amp; Alison</div></div><span class="a'+((pend+spn)?" n":"")+'">'+(spn?spn+" sponsor"+(spn>1?"s":""):pend?pend+" waiting":"Open ›")+'</span>';
  var after=$id("fntHome")||$id("fnxHome");if(after){after.insertAdjacentElement("afterend",b);return;}
  var root=$id("lgh2");if(root)root.insertAdjacentElement("afterbegin",b);else{var first=m.querySelector(".homeCard");if(first)first.insertAdjacentElement("beforebegin",b);else m.insertAdjacentElement("afterbegin",b);}
}
/* the fighter's HQ card — shared by the real card on Home (myCard) and the "Fighter" preview in the staff tab */
function hqHtml(d,inert){
  var u=link(d.fighter.slug);var full=(d.left|0)<=0;var g="";for(var i=0;i<Math.max(10,d.block|0);i++)g+='<i class="'+(i<(d.held|0)?"on":"")+'"></i>';
  var H=d.holds||[],SG=d.songs||[];var picked=SG.filter(function(x){return x.status==="picked";})[0];
  var dis=inert?' disabled':'';
  return '<div id="'+(inert?"fnhMyPv":"fnhMy")+'" class="fnhMy">'+(d.demo&&!inert?'<div class="demo">Demo · you\'re seeing this as '+esc(d.fighter.first)+' · fighters can\'t see it yet</div>':'')+'<div class="h"><b>Your tickets</b><span>Only you see this</span></div>'
   +'<div class="me"><img src="'+esc(d.fighter.poster||"")+'" alt=""><div><div class="k3">Your Fight Night page</div><b>'+esc(d.fighter.name)+'</b><small>This is the page your supporters land on when you share. Every hold goes to your name.</small></div></div>'
   +'<div class="tiles"'+((d.silver|0)?'':' style="grid-template-columns:repeat(3,1fr)"')+'><div><b>'+(d.held|0)+'<span style="font-size:12px;color:#8fa4ae">/'+(d.block|0)+'</span></b><small>Held</small></div><div><b>'+(d.gold|0)+'</b><small>Gold</small></div>'+((d.silver|0)?'<div><b>'+(d.silver|0)+'</b><small>Silver</small></div>':'')+'<div><b>'+(d.ga|0)+'</b><small>GA</small></div></div><div class="grid10">'+g+'</div>'
   +(d.pending?'<div class="req"><b>Request sent.</b> Jake or Ali will open another block — usually same day.</div>':full?'<p><b>You\'ve filled your '+(d.block|0)+'.</b> Want more? Hit the button below — Jake and Ali approve another 10 and they open on your page straight away.</p>':'<p><b>'+(d.left|0)+' of your '+(d.block|0)+' left.</b> Fill them and the “I need more tickets” button goes live — Jake and Ali open another 10.</p>')
   +'<div class="btns"><button class="b p big" '+(inert?'disabled':'onclick="fnhLog(\'share\');fnhShare(\''+u+'\',\''+esc(d.fighter.first)+'\')"')+'>Share my page</button></div>'
   +'<div class="btns"><button class="b" '+(inert?'disabled':'onclick="fnhLog(\'poster\');fnhPoster(\''+esc(d.fighter.poster||"")+'\',\''+esc(d.fighter.slug)+'\')"')+'>Save my poster</button><button class="b" '+(inert?'disabled':'onclick="fnhLog(\'copy\');fnhCopy(\''+u+'\')"')+'>Copy link</button></div>'
   +'<div class="lnk">'+esc(u)+'</div>'
   +'<div class="btns"><button class="b" '+((full&&!d.pending&&!inert)?'onclick="fnhMore()"':'disabled')+'>I need more tickets</button></div>'
   +'<div class="k2">Who\'s holding · '+H.length+'</div>'
   +(H.length?'<div class="who">'+H.slice(0,12).map(function(x){return '<div><b>'+esc(x.name)+'</b><span>'+TN[x.tier]+((x.seats|0)>1?' ×'+x.seats:'')+(x.status==="waitlist"?" · waiting":"")+'</span></div>';}).join("")+(H.length>12?'<div><span>+'+(H.length-12)+' more</span></div>':'')+'</div>':'<p>No one\'s holding yet — share your page.</p>')
   +((d.shirt_qty|0)?'<p><b>'+(d.shirt_qty|0)+' Team '+esc((d.fighter.name||"").split(" ").slice(-1)[0])+' shirt'+((d.shirt_qty|0)===1?"":"s")+'/singlet'+((d.shirt_qty|0)===1?"":"s")+'</b> requested'+((d.shirt_names||[]).length?' — '+(d.shirt_names||[]).slice(0,6).map(function(x){return esc(x.name.split(" ")[0])+' ('+esc(x.colour==="black"?"black & white":(x.colour||""))+' '+esc(x.style||"shirt")+' '+esc(x.size)+(x.qty>1?' ×'+x.qty:'')+')';}).join(", ")+((d.shirt_names||[]).length>6?'…':''):'')+'.</p>':'')
   +'<div class="k2">Walkout song · '+SG.length+' suggestion'+(SG.length===1?"":"s")+'</div>'
   +(picked?'<div class="req" style="background:#0f2a1c;border-color:#1f5a3a"><b style="color:#39FF88">Locked in:</b> '+esc(picked.song)+'</div>':'')
   +(SG.length?'<div class="who">'+SG.slice(0,10).map(function(x){return '<div><div><b>'+esc(x.song)+'</b><span style="display:block;margin-top:2px">'+esc(x.name)+'</span></div>'+(x.status==="picked"?'<span style="color:#39FF88;font-weight:800">✓</span>':'<button class="b sm" style="flex:none;padding:6px 9px;font-size:10px" '+(inert?'disabled':'onclick="fnhPick('+x.id+')"')+'>Pick</button>')+'</div>';}).join("")+'</div>':'<p>Nobody\'s suggested one yet — your supporters can on your page.</p>')
   +'</div>';
}
window.fnhLog=function(via){try{sb.rpc("fh_log_share",{p_via:via}).then(function(){});}catch(e){}};
window.fnhPoster=async function(url,slug){if(!url){T("No poster on file yet.");return;}
  try{var r=await fetch(url);var b=await r.blob();var f=new File([b],slug+"-fight-night.jpg",{type:b.type||"image/jpeg"});
    if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:"Fight Night poster"});return;}
    var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=slug+"-fight-night.jpg";document.body.appendChild(a);a.click();setTimeout(function(){a.remove();},800);T("Poster saved");
  }catch(e){if(e&&e.name==="AbortError")return;window.open(url,"_blank");}};
/* the launch notice's "Share my page" button: open the share sheet right there instead of reloading */
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href="/?myfight=1"]');if(!a)return;e.preventDefault();
  var d=S.my;if(d&&d.fighter){fnhLog("notice");fnhShare(link(d.fighter.slug),d.fighter.first);}else{T("Opening your page…");}
  try{sb.from("member_notices").update({seen_at:new Date().toISOString()}).eq("user_id",session.user.id).eq("kind","fn-page-live").is("seen_at",null).then(function(){var el=a.closest(".mnFlash");if(el)el.remove();});}catch(x){}
  var c=$id("fnhMy");if(c)c.scrollIntoView({behavior:"smooth",block:"start"});},true);
window.fnhPick=async function(id){var r=await sb.rpc("fh_pick_song",{p_id:id});if(r.error||!r.data||!r.data.ok)return T((r.error&&r.error.message)||"Couldn\'t pick that.");T("Walkout song locked in: "+r.data.song);S.my=null;S.myAt=0;S.myJson=null;var c=$id("fnhMy");if(c)c.remove();myCard();};
/* fighter's own card — only renders when fh_my() returns something (Settings → fighters_live, or a boss testing) */
async function myCard(){
  if(view!=="home"||!session||!session.user)return;var m=$id("main");if(!m)return;
  var ex=$id("fnhMy");
  /* re-check every 30s even while the card is on screen, so a demo switch, a new hold or an approval shows up without restarting the app */
  if(Date.now()-S.myAt>30000||!S.myJson){S.myAt=Date.now();try{var r=await sb.rpc("fh_my");S.my=(r&&!r.error&&r.data)||null;}catch(e){S.my=null;}var j=JSON.stringify(S.my||null);if(ex&&j===S.myJson)return;S.myJson=j;if(ex&&(!S.my||!S.my.fighter)){ex.remove();return;}if(ex){ex.remove();ex=null;}}
  if(ex)return;
  var d=S.my;if(!d||!d.fighter||view!=="home"||$id("fnhMy"))return;
  var wrap=document.createElement("div");wrap.innerHTML=hqHtml(d,false);var c=wrap.firstElementChild;
  /* fighters: the very first thing on Home. Jake & Ali: just under the staff cards. */
  if(!isBoss()){m.insertAdjacentElement("afterbegin",c);return;}
  var after=$id("fnhHome")||$id("fntHome")||$id("fnxHome");if(after){after.insertAdjacentElement("afterend",c);return;}
  var root=$id("lgh2");if(root)root.insertAdjacentElement("afterbegin",c);else m.insertAdjacentElement("afterbegin",c);
}
/* keep it on top: if anything else gets inserted above it later, move it back up (fighters only; notices from fc.js hoist above it by design) */
setInterval(function(){try{if(view!=="home"||isBoss())return;var c=$id("fnhMy"),m=$id("main");if(!c||!m)return;var first=m.firstElementChild;while(first&&first.classList&&first.classList.contains("mnFlash"))first=first.nextElementSibling;if(first&&first!==c)m.insertBefore(c,first);}catch(e){}},2000);
window.fnhMore=async function(){var r=await sb.rpc("fh_request_more");if(r.error||!r.data||!r.data.ok)return T((r.error&&r.error.message)||(r.data&&r.data.message)||"Couldn't send that.");T("Sent to Jake and Ali");S.my=null;S.myAt=0;S.myJson=null;var c=$id("fnhMy");if(c)c.remove();myCard();};
var _home=window.renderHome;if(typeof _home==="function"){window.renderHome=function(){var r=_home.apply(this,arguments);try{homeCard();setTimeout(homeCard,150);setTimeout(homeCard,700);myCard();}catch(e){}return r;};}
setInterval(function(){try{homeCard();myCard();}catch(e){}},1500); /* also sweeps the card away if the signed-in person is not allowed it */
/* ===== Fighter page pop-up (12 Nov 2026, Jake): every Fight Club fighter sees their blue Fight Night page as soon as they open the app.
   × closes it for this visit; the "My fight page" button brings it back. Fighters only (fh_my returns null for everyone else). ===== */
var POP={open:false,checked:false,pub:null,lastLoad:0,timer:null};
var FN_DAY=Date.parse("2026-12-19T13:00:00Z");
(function(){var c=document.createElement("style");c.textContent=
".fpOv{position:fixed;inset:0;z-index:9500;background:rgba(3,8,11,.74);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .3s}"
+".fpOv.on{opacity:1}"
+".fpSh{width:100%;max-width:520px;max-height:calc(100% - env(safe-area-inset-top,0px) - 18px);display:flex;flex-direction:column;background:linear-gradient(180deg,#0c1d26,#0b1319 40%);border:1px solid #1b5b70;border-bottom:0;border-radius:22px 22px 0 0;color:#f2f0eb;font-family:Montserrat,system-ui,sans-serif;transform:translateY(100%);transition:transform .42s cubic-bezier(.2,.9,.25,1)}"
+".fpOv.on .fpSh{transform:none}"
+".fpTop{display:flex;align-items:center;gap:10px;padding:14px 14px 10px;border-bottom:1px solid #16303c}"
+".fpTop img{height:30px;width:auto}"
+".fpTop .tt{font:600 16px/1 Oswald,sans-serif;text-transform:uppercase;letter-spacing:.5px}"
+".fpTop .tt small{display:block;font:800 9.5px Montserrat,sans-serif;letter-spacing:1.5px;color:#7fe0ff;margin-top:4px}"
+".fpX{margin-left:auto;width:40px;height:40px;flex:none;border-radius:50%;border:1px solid #1b5b70;background:#0d1a21;color:#fff;font-size:22px;line-height:1;cursor:pointer}"
+".fpBody{overflow-y:auto;padding:14px 14px calc(22px + env(safe-area-inset-bottom,0px));-webkit-overflow-scrolling:touch}"
+".fpHero{display:grid;grid-template-columns:112px minmax(0,1fr);gap:12px;align-items:center}"
+".fpHero img{width:112px;aspect-ratio:4/5;object-fit:cover;border-radius:12px;border:1px solid #1b5b70;background:#07141b}"
+".fpHero .nm{font:600 26px/1 Oswald,sans-serif;text-transform:uppercase}"
+".fpHero .sb{font-size:12px;color:#c9d3d8;margin-top:6px;line-height:1.45}"
+".fpChip{display:inline-block;font-size:9.5px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;border-radius:99px;padding:4px 9px;margin-top:8px;border:1px solid #1b5b70;color:#7fe0ff}"
+".fpChip.live{background:#4bc97a;border-color:#4bc97a;color:#04140b}"
+".fpTiles{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:14px}"
+".fpTiles div{background:#07141b;border:1px solid #16303c;border-radius:10px;padding:9px 4px;text-align:center}"
+".fpTiles b{display:block;font:600 22px/1 Oswald,sans-serif;color:#fff}"
+".fpTiles small{display:block;font-size:8.5px;letter-spacing:1.2px;text-transform:uppercase;color:#8fa4ae;margin-top:4px;font-weight:800}"
+".fpGrid{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;margin-top:10px}"
+".fpGrid i{aspect-ratio:1;border-radius:5px;background:#15323f;display:block}.fpGrid i.on{background:#1fb6e6}"
+".fpLeft{font-size:12px;color:#c9d3d8;margin-top:8px;line-height:1.45}"
+".fpBig{display:block;width:100%;margin-top:14px;font:800 14px Montserrat,sans-serif;letter-spacing:1.2px;text-transform:uppercase;border:0;border-radius:12px;padding:16px;background:#1fb6e6;color:#03141c;cursor:pointer}"
+".fpRow{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}"
+".fpRow button,.fpRow a{display:block;text-align:center;text-decoration:none;font:700 12.5px Montserrat,sans-serif;border-radius:11px;padding:12px 8px;border:1px solid #1b5b70;background:#0d1a21;color:#fff;cursor:pointer}"
+".fpLnk{margin-top:8px;background:#07141b;border:1px dashed #1b5b70;border-radius:9px;padding:9px 10px;font-size:12px;color:#7fe0ff;word-break:break-all;-webkit-user-select:all;user-select:all}"
+".fpSec{margin-top:16px}.fpSec h3{font:600 13px Oswald,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#7fe0ff;margin:0 0 8px}"
+".fpMsg{font-size:12.5px;color:#c9d3d8;background:#07141b;border:1px solid #16303c;border-radius:10px;padding:10px;line-height:1.5}"
+".fpWho div{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:8px 0;border-bottom:1px solid #16303c}.fpWho span{color:#8fa4ae;font-size:12px;white-space:nowrap}"
+".fpPill{position:fixed;right:12px;bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:9000;display:flex;align-items:center;gap:8px;background:linear-gradient(90deg,#0b2a38,#07141b);border:1px solid #1fb6e6;border-radius:99px;padding:6px 14px 6px 6px;color:#fff;font:700 12px Montserrat,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.5);cursor:pointer}"
+".fpPill img{width:30px;height:30px;border-radius:50%;object-fit:cover;background:#07141b}"
+"@media (prefers-reduced-motion:reduce){.fpOv,.fpSh{transition:none}}";
document.head.appendChild(c);})();
function popMsg(d){var f=d.fighter.first||"I";return "I'm fighting at Legacy Gym on Sat 19 Dec! Hold a ticket to my name here, nothing to pay today: "+link(d.fighter.slug);}
function popHtml(d,pub){
  var u=link(d.fighter.slug),held=d.held|0,block=Math.max(d.block|0,10),left=Math.max(0,block-held);
  var open=pub?!pub.holds_closed:true,g="";for(var i=0;i<Math.max(block,held);i++)g+='<i class="'+(i<held?"on":"")+'"></i>';
  var H=d.holds||[],msg=popMsg(d),sms="sms:?&body="+encodeURIComponent(msg);
  return '<div class="fpSh" role="dialog" aria-modal="true" aria-label="Your Fight Night page">'
   +'<div class="fpTop"><img src="/img/fc/fc-logo.png" alt="Fight Club"><div class="tt">Your Fight Night page<small>ONLY YOU SEE THIS</small></div><button class="fpX" type="button" data-fp="close" aria-label="Close">×</button></div>'
   +'<div class="fpBody">'
   +'<div class="fpHero"><img src="'+esc(d.fighter.poster||"")+'" alt=""><div><div class="nm">'+esc(d.fighter.name)+'</div><div class="sb">Sat 19 Dec · Legacy Gym Kincumber. Every hold on your page goes to your name.</div><span class="fpChip'+(open?' live':'')+'">'+(open?'Holds open now':'Holds closed · page still live')+'</span></div></div>'
   +'<div class="fpTiles"><div><b>'+held+'</b><small>Held</small></div><div><b>'+(d.ga|0)+'</b><small>GA</small></div><div><b>'+(d.gold|0)+'</b><small>Table</small></div></div>'
   +'<div class="fpGrid">'+g+'</div>'
   +'<div class="fpLeft">'+(open?(left?left+' of your '+block+' left. When they\'re gone, more open on your page automatically.':'All '+block+' held. More open on your page automatically while holds are open.'):'Holds have closed. Your page still takes shirt requests, walkout songs and gear sponsors.')+'</div>'
   +'<button class="fpBig" type="button" data-fp="share">Share my page</button>'
   +'<div class="fpRow"><a href="'+esc(sms)+'" data-fp="sms">Text it</a><button type="button" data-fp="copy">Copy link</button></div>'
   +'<div class="fpRow"><button type="button" data-fp="poster">Save my poster</button><button type="button" data-fp="copymsg">Copy message</button></div>'
   +'<div class="fpLnk">'+esc(u)+'</div>'
   +'<div class="fpSec"><h3>Ready-to-send message</h3><div class="fpMsg">'+esc(msg)+'</div>'+((window.fcwOpen&&H.length)?'<div class="fpRow" style="grid-template-columns:1fr"><button type="button" data-fp="crew">Text my crew the ticket update</button></div>':'')+'</div>'
   +'<div class="fpSec"><h3>Who\'s holding · '+H.length+'</h3><div class="fpWho">'+(H.length?H.slice(0,15).map(function(x){return '<div><b>'+esc(x.name)+'</b><span>'+(TN[x.tier]||x.tier)+((x.seats|0)>1?' ×'+x.seats:'')+(x.status==="waitlist"?" · waiting":"")+'</span></div>';}).join("")+(H.length>15?'<div><span>+'+(H.length-15)+' more</span></div>':''):'<p class="fpLeft">No one\'s holding yet. Share your page.</p>')+'</div></div>'
   +'</div></div>';
}
async function popData(force){
  if(!force&&S.my&&Date.now()-POP.lastLoad<20000)return S.my;
  try{var r=await sb.rpc("fh_my");if(!r.error){S.my=r.data||null;POP.lastLoad=Date.now();}}catch(e){}
  var d=S.my;if(d&&d.fighter){try{var p=await sb.rpc("fh_public",{p_slug:d.fighter.slug});if(!p.error&&p.data&&p.data.ok)POP.pub=fixT(p.data);}catch(e){}}
  return S.my;
}
function fixT(d){try{var g=d&&d.tiers&&d.tiers.ga;if(g){g.low=8500;g.mid=8500;g.price="$85";g.tag="General admission · roaming & bar";g.where="GA · roaming & bar, some bar stools";g.pts=["General admission: $85 · roaming & bar style, move around the room","Some bar stools: first in, best dressed","Add a GA food & drink pack for $49.99"];}}catch(e){}return d;}
function popClosed(){try{return sessionStorage.getItem("fpClosed")==="1";}catch(e){return POP.closedMem===true;}}
function popSetClosed(){try{sessionStorage.setItem("fpClosed","1");}catch(e){}POP.closedMem=true;}
async function popOpen(){
  var d=await popData(true);if(!d||!d.fighter)return;
  var ov=$id("fpOv");if(!ov){ov=document.createElement("div");ov.id="fpOv";ov.className="fpOv";document.body.appendChild(ov);
    ov.addEventListener("click",popClick);}
  ov.innerHTML=popHtml(d,POP.pub);POP.open=true;var p=$id("fpPill");if(p)p.remove();
  requestAnimationFrame(function(){ov.classList.add("on");});
  clearInterval(POP.timer);POP.timer=setInterval(async function(){if(!POP.open)return;var dd=await popData(true);var o=$id("fpOv");if(o&&dd&&dd.fighter){var st=o.querySelector(".fpBody").scrollTop;o.innerHTML=popHtml(dd,POP.pub);o.classList.add("on");var b=o.querySelector(".fpBody");if(b)b.scrollTop=st;}},20000);
}
function popClose(){var ov=$id("fpOv");POP.open=false;clearInterval(POP.timer);popSetClosed();if(ov){ov.classList.remove("on");setTimeout(function(){if(!POP.open&&ov.parentNode)ov.remove();},350);}popPill();}
function popPill(){
  var d=S.my;if(POP.open||!d||!d.fighter||Date.now()>FN_DAY){var x=$id("fpPill");if(x)x.remove();return;}
  if(typeof view!=="undefined"&&view!=="home"){var y=$id("fpPill");if(y)y.remove();return;}
  if($id("fpPill"))return;
  var b=document.createElement("button");b.id="fpPill";b.className="fpPill";b.type="button";
  b.innerHTML='<img src="'+esc(d.fighter.poster||"/img/fc/fc-logo.png")+'" alt="">My fight page';
  b.onclick=function(){fnhLog("pill");popOpen();};document.body.appendChild(b);
}
function popClick(e){
  var ov=$id("fpOv");if(e.target===ov){popClose();return;}
  var el=e.target.closest&&e.target.closest("[data-fp]");if(!el)return;var k=el.dataset.fp,d=S.my;if(!d||!d.fighter)return;var u=link(d.fighter.slug);
  if(k==="close")popClose();
  else if(k==="share"){fnhLog("share");fnhShare(u,d.fighter.first);}
  else if(k==="sms"){fnhLog("sms");}
  else if(k==="copy"){fnhLog("copy");fnhCopy(u);}
  else if(k==="copymsg"){fnhLog("copy");(async function(){try{await navigator.clipboard.writeText(popMsg(d));T("Message copied.");}catch(x){prompt("Copy this message:",popMsg(d));}})();}
  else if(k==="poster"){fnhLog("poster");fnhPoster(d.fighter.poster||"",d.fighter.slug);}
  else if(k==="crew"){popClose();try{window.fcwOpen();}catch(x){}}
}
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&POP.open)popClose();});
async function popCheck(){
  if(!session||!session.user||Date.now()>FN_DAY)return;
  if(!POP.checked){
    if(POP.busy||(POP.nextTry&&Date.now()<POP.nextTry))return;POP.busy=true;
    var d=await popData(true);POP.busy=false;POP.tries=(POP.tries||0)+1;
    if(!d||!d.fighter){if(POP.tries>=3)POP.checked=true;else POP.nextTry=Date.now()+8000;return;}
    POP.checked=true;if(d.demo&&!/[?&]fighterpop=1/.test(location.search)){POP.skip=true;return;}
    if(/[?&]fighterpop=1/.test(location.search)&&!popClosed())popOpen();else popPill();return;} /* auto pop-up on open switched off 29 Nov 2026 (Jake): the "My fight page" pill still opens it */
  if(POP.skip)return;
  if(!POP.open)popPill();
}
setInterval(function(){try{popCheck();}catch(e){}},1500);
/* opening the app again from the background (20+ minutes away) counts as a new open */
var popHiddenAt=0;document.addEventListener("visibilitychange",function(){if(document.hidden){popHiddenAt=Date.now();return;}
  if(false&&popHiddenAt&&Date.now()-popHiddenAt>20*60000&&POP.checked&&!POP.skip&&!POP.open&&S.my&&S.my.fighter&&Date.now()<FN_DAY){try{sessionStorage.removeItem("fpClosed");}catch(e){}POP.closedMem=false;popOpen();}});

})();
