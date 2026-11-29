/* ===== RECOVERY DECEMBER SPECIAL · members only (29 Nov 2026, Jake) =====
   Pop-up on every app open (fresh load, or back after 30+ min) for every logged-in member who hasn't claimed, until 6 Dec 2026.
   Offer: ice baths $9/wk or sauna + ice baths $15/wk, December only, only for members NOT currently on a recovery membership.
   Claim = one tap: rds_claim() copies name, mobile and email from the member's app profile into rds_claims. Nothing is typed.
   Home strip stays until 31 Dec. Staff (Jake, Alison, Jerson, Kelly via tfo_staff) get a "Recovery claims" card with the list.
   Data: rds_mine / rds_claim / rds_log / rds_list / rds_set (security definer). Preview any time with ?rds=1 */
(function(){
"use strict";
var IMG="/img/recovery/rec-spa.jpg";
var FORCE=/[?&]rds=1/.test(location.search);
var OPTS=[
  {id:"ice",name:"Ice baths",inc:"3 ice baths + hot spa",price:"$9",was:"$14.99"},
  {id:"silver",name:"Sauna + ice baths",inc:"Infrared sauna + hot & cold water",price:"$15",was:"$24.99"}
];
var R={me:null,at:0,loading:false,shown:false,pick:1,busy:false,list:null};
function $id(i){return document.getElementById(i);}
function E(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function T(m){try{toast(m);}catch(e){}}
function uid(){try{return (session&&session.user&&session.user.id)||null;}catch(e){return null;}}
function curView(){try{return view;}catch(e){return null;}}
function setupDue(){try{return !!needsSetup;}catch(e){return false;}}
function popupOn(){return R.me&&Date.now()<Date.parse(R.me.popup_until);}
function offerOn(){return R.me&&Date.now()<Date.parse(R.me.offer_until);}
function log(a){try{sb.rpc("rds_log",{p_action:a}).then(function(){},function(){});}catch(e){}}

var css=document.createElement("style");css.textContent=
".rdsOv{position:fixed;inset:0;z-index:9700;background:rgba(3,5,7,.8);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .25s}.rdsOv.on{opacity:1}"
+".rdsSh{width:100%;max-width:480px;max-height:96vh;max-height:96dvh;overflow-y:auto;background:#0d1114;border-top:2px solid #d9ad4f;border-radius:24px 24px 0 0;transform:translateY(24%);transition:transform .38s cubic-bezier(.2,.9,.25,1);color:#f3f0ea;font-family:Montserrat,system-ui,sans-serif;font-size:14px;line-height:1.5}.rdsOv.on .rdsSh{transform:none}"
+".rdsHero{position:relative;aspect-ratio:16/8.4;background:#04121a center/cover no-repeat}.rdsHero::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,17,20,0) 35%,#0d1114 100%)}"
+".rdsX{position:absolute;top:12px;right:12px;z-index:2;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(7,9,11,.55);color:#fff;font-size:21px;line-height:1;cursor:pointer}"
+".rdsIn{padding:0 18px calc(20px + env(safe-area-inset-bottom,0px));margin-top:-34px;position:relative}"
+".rdsTag{font-size:10.5px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:#d9ad4f}"
+".rdsSh h2{font-family:Oswald,sans-serif;font-weight:700;font-size:33px;line-height:1;text-transform:uppercase;margin:8px 0 0;color:#f3f0ea}.rdsSh h2 em{font-style:normal;color:#5fd3ef}"
+".rdsLede{color:#a3adb4;margin:8px 0 0;font-size:13.5px}"
+".rdsOnly{margin-top:12px;border:1px solid rgba(217,173,79,.45);background:rgba(217,173,79,.08);border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.45}.rdsOnly b{display:block;color:#f3f0ea}.rdsOnly span{display:block;color:#d9ad4f;font-weight:700;margin-top:2px}"
+".rdsOpts{display:grid;gap:10px;margin-top:14px}"
+".rdsOpt{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:12px;align-items:center;background:#141a1f;border:2px solid #26313a;border-radius:16px;padding:14px;cursor:pointer;text-align:left;color:#f3f0ea;font:inherit;width:100%}"
+".rdsOpt.on{border-color:#d9ad4f;background:#1a2228}.rdsDot{width:20px;height:20px;border-radius:50%;border:2px solid #6f7b84}.rdsOpt.on .rdsDot{border:6px solid #d9ad4f}"
+".rdsOpt b{display:block;font-family:Oswald,sans-serif;font-weight:600;font-size:17px;text-transform:uppercase;letter-spacing:.03em;line-height:1.1}.rdsOpt small{display:block;color:#a3adb4;font-size:12px;margin-top:3px}"
+".rdsPr{text-align:right;white-space:nowrap}.rdsPr strong{display:block;font-family:Oswald,sans-serif;font-size:26px;line-height:1}.rdsPr strong i{font-style:normal;font-family:Montserrat,sans-serif;font-size:11px;font-weight:700;color:#a3adb4}.rdsPr s{display:block;font-size:11.5px;color:#6f7b84;margin-top:3px}"
+".rdsCta{display:block;width:100%;margin-top:16px;border:0;border-radius:14px;padding:16px;background:#d9ad4f;color:#1a1306;font:800 14px Montserrat,sans-serif;letter-spacing:.12em;text-transform:uppercase;cursor:pointer}.rdsCta[disabled]{opacity:.6}"
+".rdsAuto{display:flex;gap:8px;align-items:center;justify-content:center;margin-top:9px;font-size:11.5px;color:#a3adb4}.rdsAuto i{width:6px;height:6px;border-radius:50%;background:#4bc97a;display:inline-block}"
+".rdsFine{margin:14px 0 0;font-size:11px;color:#6f7b84;line-height:1.5}"
+".rdsNo{display:block;margin:8px auto 0;background:none;border:0;color:#a3adb4;font:600 13px Montserrat,sans-serif;cursor:pointer;padding:10px}"
+".rdsDone{padding:26px 18px calc(22px + env(safe-area-inset-bottom,0px));text-align:center}.rdsTick{width:58px;height:58px;border-radius:50%;margin:0 auto;display:grid;place-items:center;background:rgba(75,201,122,.14);border:2px solid #4bc97a;color:#4bc97a;font-size:28px;font-weight:800}"
+".rdsGot{margin:16px 0 0;text-align:left;background:#141a1f;border:1px solid #26313a;border-radius:14px;padding:4px 14px}.rdsGot div{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #26313a;font-size:13px}.rdsGot div:last-child{border-bottom:0}.rdsGot span{color:#a3adb4}.rdsGot b{text-align:right;min-width:0;overflow-wrap:anywhere}"
+".rdsStrip{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin:0 0 12px;background:linear-gradient(90deg,#10232b,#141a1f);border:1px solid #1e4552;border-radius:14px;padding:12px 14px;color:#f3f0ea;font:inherit;text-align:left;cursor:pointer}"
+".rdsStrip b{display:block;font-size:14px}.rdsStrip small{display:block;color:#a3adb4;font-size:11.5px}.rdsStrip .p{font-weight:800;font-size:12px;color:#5fd3ef;white-space:nowrap}.rdsStrip.got .p{color:#4bc97a}"
+".rdsStaff{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin:0 0 12px;background:#141a1f;border:1px solid #3a3220;border-radius:14px;padding:12px 14px;color:#f3f0ea;font:inherit;text-align:left;cursor:pointer}.rdsStaff .p{font-weight:800;font-size:12px;color:#d9ad4f;white-space:nowrap}"
+".rdsList{padding:16px 16px calc(20px + env(safe-area-inset-bottom,0px))}.rdsTop{display:flex;align-items:center;justify-content:space-between;gap:10px}.rdsTop h2{font-size:26px;margin:0}"
+".rdsTop button{width:38px;height:38px;border-radius:50%;border:1px solid #26313a;background:#141a1f;color:#fff;font-size:20px;cursor:pointer}"
+".rdsSum{color:#a3adb4;font-size:12.5px;margin-top:6px}"
+".rdsRow{background:#141a1f;border:1px solid #26313a;border-radius:14px;padding:12px;margin-top:10px}.rdsRow b{font-size:15px}.rdsRow .d{color:#d9ad4f;font-weight:700;font-size:12.5px}.rdsRow .c{color:#a3adb4;font-size:12.5px;margin-top:4px;overflow-wrap:anywhere}.rdsRow .c a{color:#5fd3ef;text-decoration:none}"
+".rdsSt{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.rdsSt button{border:1px solid #26313a;background:#0d1114;color:#a3adb4;border-radius:99px;padding:6px 11px;font:700 11.5px Montserrat,sans-serif;cursor:pointer}.rdsSt button.on{background:#d9ad4f;border-color:#d9ad4f;color:#1a1306}"
+"@media (prefers-reduced-motion:reduce){.rdsOv,.rdsSh{transition:none}}";
document.head.appendChild(css);

async function loadMe(force){
  if(R.loading)return R.me;
  if(!force&&R.me&&Date.now()-R.at<60000)return R.me;
  R.loading=true;
  try{var r=await sb.rpc("rds_mine");if(!r.error&&r.data&&r.data.ok){R.me=r.data;R.at=Date.now();}}catch(e){}
  R.loading=false;return R.me;
}

/* ---------- pop-up ---------- */
function close(){var o=$id("rdsOv");if(!o)return;o.classList.remove("on");setTimeout(function(){if(o.parentNode)o.parentNode.removeChild(o);},300);}
function shell(html){
  var o=$id("rdsOv");
  if(!o){o=document.createElement("div");o.id="rdsOv";o.className="rdsOv";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","Members only recovery deal");
    o.addEventListener("click",onClick);document.body.appendChild(o);requestAnimationFrame(function(){o.classList.add("on");});}
  o.innerHTML='<div class="rdsSh">'+html+'</div>';
}
function offerHtml(){
  var p=OPTS[R.pick];
  return '<div class="rdsHero" style="background-image:url('+IMG+')"><button class="rdsX" type="button" data-r="x" aria-label="Close">×</button></div>'
  +'<div class="rdsIn"><div class="rdsTag">Members only · December special</div>'
  +'<h2>A members only <em>recovery deal</em></h2>'
  +'<p class="rdsLede">Our members get first crack at recovery for less. Add it to your membership for December. No contract, cancel anytime.</p>'
  +'<div class="rdsOnly"><b>Only for members not currently on a recovery membership.</b><span>December only. Offer ends 31 December 2026.</span></div>'
  +'<div class="rdsOpts">'+OPTS.map(function(o,i){return '<button type="button" class="rdsOpt'+(i===R.pick?' on':'')+'" data-p="'+i+'" aria-pressed="'+(i===R.pick)+'"><span class="rdsDot"></span><span><b>'+o.name+'</b><small>'+o.inc+'</small></span><span class="rdsPr"><strong>'+o.price+'<i>/wk</i></strong><s>'+o.was+'/wk</s></span></button>';}).join("")+'</div>'
  +'<button class="rdsCta" type="button" data-r="claim"'+(R.busy?' disabled':'')+'>'+(R.busy?'Claiming…':'Claim '+p.price+' a week')+'</button>'
  +'<div class="rdsAuto"><i></i>We\'ll use the name and mobile on your app profile</div>'
  +'<p class="rdsFine">Legacy members only. Not available to members currently on a recovery membership, or to the public. December 2026 only. Recovery is 18+. The team will text you to get you set up.</p>'
  +'<button class="rdsNo" type="button" data-r="x">Not now</button></div>';
}
function doneHtml(d){
  var p=OPTS.filter(function(o){return o.id===d.plan;})[0]||OPTS[0];
  var first=String(d.name||"").split(" ")[0];
  return '<div class="rdsDone"><div class="rdsTick">✓</div><h2 style="font-size:30px;margin-top:14px">You\'re in'+(first?', '+E(first):'')+'</h2>'
  +'<p class="rdsLede">'+p.name+' at '+p.price+' a week for December. The team will text you shortly to get you set up.</p>'
  +'<div class="rdsGot"><div><span>Name</span><b>'+E(d.name||"Not on your profile")+'</b></div><div><span>Mobile</span><b>'+E(d.mobile||"Not on your profile")+'</b></div><div><span>Email</span><b>'+E(d.email||"Not on your profile")+'</b></div></div>'
  +'<p class="rdsFine">Details wrong? Update them in your profile, or tell us at the front desk.</p>'
  +'<button class="rdsCta" type="button" data-r="x">Done</button></div>';
}
function openOffer(){shell(offerHtml());}
async function claim(){
  if(R.busy)return;R.busy=true;shell(offerHtml());
  try{
    var r=await sb.rpc("rds_claim",{p_plan:OPTS[R.pick].id});
    R.busy=false;
    if(r.error||!r.data||!r.data.ok){T((r.error&&r.error.message)||"Couldn't claim that. Try again.");shell(offerHtml());return;}
    if(R.me){R.me.claimed=true;R.me.plan=r.data.plan;}
    shell(doneHtml(r.data));strip();
  }catch(e){R.busy=false;T("Couldn't claim that. Check your connection and try again.");shell(offerHtml());}
}
function onClick(e){
  var o=$id("rdsOv");if(e.target===o){if(!R.busy){log("closed");close();}return;}
  var t=e.target.closest?e.target.closest("[data-r],[data-p],[data-s]"):null;if(!t)return;
  if(t.dataset.p!=null){R.pick=+t.dataset.p;shell(offerHtml());return;}
  if(t.dataset.s!=null){setStatus(+t.dataset.id,t.dataset.s);return;}
  var a=t.dataset.r;
  if(a==="x"){if(!R.busy){if(!$id("rdsStaffList"))log("closed");close();}}
  else if(a==="claim")claim();
}
window.rdsOpen=function(){loadMe(true).then(function(d){if(!d)return;if(d.claimed){T("You've already claimed this. The team will be in touch.");return;}log("open-strip");openOffer();});};

/* ---------- Home strip + staff card ---------- */
function host(){return document.querySelector("#main .lg2wrap")||$id("main");}
function place(el,after){
  var h=host();if(!h)return;
  if(after&&after.parentNode===h){if(el.previousSibling!==after)h.insertBefore(el,after.nextSibling);return;}
  var a=h.querySelector(":scope > h2.sec")||h.querySelector(":scope > .cats");
  if(a){if(el.nextSibling!==a||el.parentNode!==h)h.insertBefore(el,a);}
  else if(el.parentNode!==h)h.insertBefore(el,h.firstChild);
}
function strip(){
  var h=host();
  var old=$id("rdsStrip"),oldS=$id("rdsStaffCard");
  if(curView()!=="home"||!h||!uid()||!R.me||setupDue()){if(old)old.remove();if(oldS)oldS.remove();return;}
  var html="";
  if(offerOn()){
    if(R.me.claimed){var p=OPTS.filter(function(o){return o.id===R.me.plan;})[0]||OPTS[0];html='<span><b>Recovery deal claimed</b><small>'+p.name+' · '+p.price+' a week for December. We\'ll text you.</small></span><span class="p">Claimed ✓</span>';}
    else html='<span><b>Members only recovery deal</b><small>December only · ice baths $9 a week · sauna + ice $15</small></span><span class="p">Claim</span>';
  }
  if(html){
    if(!old){old=document.createElement("button");old.type="button";old.id="rdsStrip";old.onclick=function(){if(!R.me||!R.me.claimed)window.rdsOpen();};}
    old.className="rdsStrip"+(R.me.claimed?" got":"");
    if(old.dataset.h!==html){old.innerHTML=html;old.dataset.h=html;}
    place(old,null);
  }else if(old){old.remove();old=null;}
  if(R.me.staff){
    if(!oldS){oldS=document.createElement("button");oldS.type="button";oldS.id="rdsStaffCard";oldS.className="rdsStaff";oldS.onclick=openStaff;}
    var sh='<span><b>Recovery claims</b><small style="display:block;color:#a3adb4;font-size:11.5px">December members only deal · tap to see who claimed</small></span><span class="p">Open</span>';
    if(oldS.dataset.h!==sh){oldS.innerHTML=sh;oldS.dataset.h=sh;}
    place(oldS,old&&old.parentNode===h?old:null);
  }else if(oldS)oldS.remove();
}

/* ---------- staff list ---------- */
var ST=[["new","New"],["contacted","Contacted"],["no_answer","No answer"],["joined","Joined"],["not_eligible","Already on recovery"]];
function staffHtml(){
  var L=R.list||{claims:[],seen:0},c=L.claims||[];
  var ice=c.filter(function(x){return x.plan==="ice";}).length,sil=c.length-ice,joined=c.filter(function(x){return x.status==="joined";}).length;
  return '<div class="rdsList" id="rdsStaffList"><div class="rdsTop"><h2>Recovery claims</h2><button type="button" data-r="x" aria-label="Close">×</button></div>'
  +'<div class="rdsSum">'+c.length+' claimed · '+ice+' ice baths $9 · '+sil+' sauna + ice $15 · '+joined+' joined · '+(L.seen||0)+' members have seen the pop-up</div>'
  +(c.length?c.map(function(x){
    var when=new Date(x.created_at).toLocaleString("en-AU",{timeZone:"Australia/Sydney",weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"});
    return '<div class="rdsRow"><b>'+E(x.name||"No name on profile")+'</b><div class="d">'+(x.plan==="ice"?"Ice baths · $9 a week":"Sauna + ice baths · $15 a week")+' · '+E(when)+'</div>'
    +'<div class="c">'+(x.mobile?'<a href="tel:'+E(String(x.mobile).replace(/\s/g,""))+'">'+E(x.mobile)+'</a>':'No mobile')+' · '+E(x.email||"No email")+'</div>'
    +'<div class="rdsSt">'+ST.map(function(s){return '<button type="button" data-s="'+s[0]+'" data-id="'+x.id+'" class="'+(x.status===s[0]?'on':'')+'">'+s[1]+'</button>';}).join("")+'</div></div>';
  }).join(""):'<div class="rdsRow" style="color:#a3adb4">No claims yet. They\'ll show here the moment a member taps Claim.</div>')
  +'</div>';
}
async function openStaff(){
  shell('<div class="rdsList"><div class="rdsTop"><h2>Recovery claims</h2><button type="button" data-r="x" aria-label="Close">×</button></div><div class="rdsSum">Loading…</div></div>');
  try{var r=await sb.rpc("rds_list");if(r.error)throw r.error;R.list=r.data;shell(staffHtml());}catch(e){shell('<div class="rdsList"><div class="rdsTop"><h2>Recovery claims</h2><button type="button" data-r="x" aria-label="Close">×</button></div><div class="rdsSum">Couldn\'t load the list. Try again in a minute.</div></div>');}
}
async function setStatus(id,s){
  try{var r=await sb.rpc("rds_set",{p_id:id,p_status:s});if(r.error)throw r.error;(R.list.claims||[]).forEach(function(x){if(x.id===id)x.status=s;});shell(staffHtml());T("Saved");}catch(e){T("Couldn't save that.");}
}

/* ---------- pop-up on open ---------- */
function busyElsewhere(){return !!($id("rdsOv")||$id("csPop")||document.querySelector(".fnnOv")||$id("fpOv")||$id("mtxOv")||$id("mtxSheet")||$id("lgPop")||$id("hsOv"));}
async function tick(){
  try{
    if(!uid()){strip();return;}
    var d=await loadMe(false);strip();
    if(!d||R.shown||setupDue()||curView()!=="home")return;
    if(!FORCE&&(d.claimed||!popupOn()))return;
    if(busyElsewhere())return;
    R.shown=true;
    setTimeout(function(){if(busyElsewhere()||curView()!=="home"){R.shown=false;return;}log("shown");openOffer();},FORCE?300:1600);
  }catch(e){}
}
/* an "open" is a fresh load, or coming back to the app after 30+ minutes away */
var hiddenAt=0;document.addEventListener("visibilitychange",function(){
  if(document.hidden){hiddenAt=Date.now();return;}
  if(hiddenAt&&Date.now()-hiddenAt>30*60000){R.shown=false;R.at=0;}
});
setInterval(tick,2500);
var _rh=window.renderHome;if(typeof _rh==="function"){window.renderHome=function(){var r=_rh.apply(this,arguments);try{setTimeout(strip,50);setTimeout(strip,400);}catch(e){}return r;};}
})();
