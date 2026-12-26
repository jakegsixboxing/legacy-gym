/* Legacy Gym · NEW YEAR THANK YOU + BRING A MATE · 27 Dec 2026
   One-off sheet for members who booked a class 13-27 Dec (table ny_thanks, seeded server-side).
   Shows once per member on app open: "Thank you, <first name>", what's new in the gym, and a free week
   they can send to as many mates as they like (text / WhatsApp / Instagram / Messenger / share sheet).
   Each mate link is /free?ref=<first-last>, so sign-ups land as source "mate:<first-last>".
   Jake can preview it with ?nythanks=preview (never marks anything). Remove the script tag to switch it off. */
(function(){
"use strict";
var S={first:"",last:"",preview:false,done:false};
var css=document.createElement("style");css.textContent=
".nyOv{position:fixed;inset:0;z-index:9600;background:rgba(0,0,0,0);display:flex;align-items:flex-end;justify-content:center;transition:background .3s;pointer-events:none}"
+".nyOv.on{background:rgba(0,0,0,.82);pointer-events:auto}"
+".nySheet{width:100%;max-width:480px;max-height:96vh;overflow-y:auto;overflow-x:hidden;background:#0c0b09;border:1px solid #4a3a16;border-bottom:0;border-radius:28px 28px 0 0;transform:translateY(100%);transition:transform .45s cubic-bezier(.2,.9,.25,1);font-family:Montserrat,system-ui,sans-serif;color:#f2f0eb;padding-bottom:calc(22px + env(safe-area-inset-bottom))}"
+".nyOv.on .nySheet{transform:translateY(0)}"
+".nyHero{position:relative;height:230px;background:#15120a url(/img/ny/thanks.jpg) 50% 30%/cover}"
+".nyHero::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,11,9,.25) 0,rgba(12,11,9,.1) 35%,rgba(12,11,9,.9) 82%,#0c0b09 100%)}"
+".nyX{position:absolute;right:14px;top:14px;z-index:2;width:36px;height:36px;border-radius:50%;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.25);color:#fff;font-size:17px;line-height:1;cursor:pointer}"
+".nyHd{position:absolute;left:22px;right:22px;bottom:0;z-index:2}"
+".nyK{font:600 11px/1 Oswald,sans-serif;letter-spacing:3px;color:#f4c95d;text-transform:uppercase}"
+".nyH{font:700 42px/.98 Oswald,sans-serif;text-transform:uppercase;margin:8px 0 0;color:#fff;text-shadow:0 3px 16px rgba(0,0,0,.8);overflow-wrap:anywhere}.nyH span{color:#f4c95d}"
+".nyB{padding:14px 22px 0}"
+".nyP{font-size:14.5px;line-height:1.55;color:#ded9cc;margin:0}.nyP b{color:#fff}"
+".nySt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}"
+".nySt div{min-width:0;background:linear-gradient(180deg,#1c1709,#111);border:1px solid #4a3a16;border-radius:14px;padding:12px 6px 11px;text-align:center}"
+".nySt b{display:block;font:700 28px/1 Oswald,sans-serif;color:#f4c95d}"
+".nySt i{display:block;font:600 10.5px/1.3 Oswald,sans-serif;font-style:normal;letter-spacing:1.2px;text-transform:uppercase;color:#d9d4c7;margin-top:6px}"
+".nyTk{display:block;width:100%;text-align:left;border:0;margin-top:14px;border-radius:18px;background:linear-gradient(135deg,#f6d57a,#c9a44c);color:#161307;padding:16px 18px 14px;position:relative;cursor:pointer;font-family:inherit}"
+".nyTk::before,.nyTk::after{content:'';position:absolute;top:50%;width:18px;height:18px;border-radius:50%;background:#0c0b09;margin-top:-9px}.nyTk::before{left:-9px}.nyTk::after{right:-9px}"
+".nyTk small{font:700 10.5px/1 Oswald,sans-serif;letter-spacing:3px;text-transform:uppercase;opacity:.75}"
+".nyTk b{display:block;font:700 30px/1 Oswald,sans-serif;text-transform:uppercase;margin:6px 0 5px}"
+".nyTk em{display:block;font-style:normal;font-size:13px;line-height:1.4;font-weight:500}"
+".nySh{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:12px}"
+".nySh button{background:none;border:0;padding:0;display:grid;justify-items:center;gap:6px;cursor:pointer;font-family:inherit}"
+".nySh button:active{transform:scale(.95)}"
+".nySh i{width:50px;height:50px;border-radius:50%;display:grid;place-items:center}"
+".nySh small{font:700 9.5px/1 Oswald,sans-serif;letter-spacing:1px;text-transform:uppercase;color:#9a9891}"
+".nySh svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"
+".ny-sms{background:#1f8a3c}.ny-wa{background:#25d366}.ny-ig{background:linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)}.ny-ms{background:linear-gradient(135deg,#0695ff,#a334fa)}.ny-mo{background:#2a2a2e}"
+".nyOk{margin-top:12px;text-align:center;font-size:13px;color:#4bc97a;min-height:18px}";
document.head.appendChild(css);

function uid(){try{return (typeof session!=="undefined"&&session&&session.user)?session.user.id:null;}catch(e){return null;}}
function E(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function T(m){try{toast(m);}catch(e){}}
function isTrial(){try{return typeof myTier==="function"&&typeof TIER_TRIAL!=="undefined"&&myTier()===TIER_TRIAL;}catch(e){return false;}}
function slug(){return (S.first+" "+S.last).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40);}
function link(){var s=slug();return "https://legacygym-app.vercel.app/free"+(s?"?ref="+s:"");}
function msg(){var n=(S.first+" "+S.last).trim();return (n?"It's "+n+". ":"")+"I train at Legacy Gym Kincumber and I've got a free week for you. 7 days, no card, no catch. Claim it here: "+link();}
function mark(via){if(S.preview)return;try{sb.rpc("ny_thanks_mark",{p_via:via}).then(function(){});}catch(e){}}

function root(){var o=document.getElementById("nyOv");if(!o){o=document.createElement("div");o.className="nyOv";o.id="nyOv";o.innerHTML='<div class="nySheet" id="nySheet"></div>';o.addEventListener("click",function(e){if(e.target===o)close();});document.body.appendChild(o);}return o;}
function close(){var o=document.getElementById("nyOv");if(o)o.classList.remove("on");}
window.nyClose=close;
function open(){
  var o=root();
  var sv=function(p){return '<svg viewBox="0 0 24 24">'+p+'</svg>';};
  document.getElementById("nySheet").innerHTML=
   '<div class="nyHero"><button class="nyX" onclick="nyClose()" aria-label="Close">\u2715</button><div class="nyHd"><div class="nyK">Merry Christmas \u00b7 Happy New Year</div><h2 class="nyH">Thank you'+(S.first?',<br><span>'+E(S.first)+'</span>':'')+'</h2></div></div>'
  +'<div class="nyB"><p class="nyP">Thanks for supporting us and being part of the club in <b>one of our toughest years yet</b>. After a successful Fight Night, we\'ve put it straight back into the gym.</p>'
  +'<div class="nySt"><div><b>20+</b><i>New boxing bags</i></div><div><b>NEW</b><i>Strength &amp; conditioning gear</i></div><div><b>JAN</b><i>More gear arriving</i></div></div>'
  +'<p class="nyP">Thank you again. We hope to see you in <b>2027</b>, and we\'d love for you to bring a friend.</p>'
  +'<button class="nyTk" onclick="nyShare(\'more\')"><small>From us to your mates</small><b>A free week</b><em>Send it to as many friends as you like.</em></button>'
  +'<div class="nySh">'
  +'<button onclick="nyShare(\'sms\')"><i class="ny-sms">'+sv('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>')+'</i><small>Text</small></button>'
  +'<button onclick="nyShare(\'wa\')"><i class="ny-wa">'+sv('<path d="M20.5 12a8.5 8.5 0 0 1-12.7 7.4L3.5 20.5l1.2-4.2A8.5 8.5 0 1 1 20.5 12z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5"/>')+'</i><small>WhatsApp</small></button>'
  +'<button onclick="nyShare(\'ig\')"><i class="ny-ig">'+sv('<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.6" cy="7.4" r=".6"/>')+'</i><small>Instagram</small></button>'
  +'<button onclick="nyShare(\'ms\')"><i class="ny-ms">'+sv('<path d="M12 3.5c-4.8 0-8.5 3.5-8.5 8 0 2.5 1.2 4.7 3 6.1v3l2.9-1.6c.8.2 1.7.4 2.6.4 4.8 0 8.500-3.500 8.500-8s-3.700-7.900-8.500-7.900z"/><path d="M7.500 13.500l3-3.200 2.600 2.200 3.400-2.800"/>')+'</i><small>Messenger</small></button>'
  +'<button onclick="nyShare(\'more\')"><i class="ny-mo">'+sv('<path d="M12 15V4M8 8l4-4 4 4M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>')+'</i><small>More</small></button>'
  +'</div><div class="nyOk" id="nyOk"></div></div>';
  requestAnimationFrame(function(){o.classList.add("on");});
  mark("shown");
}
function ok(t){var e=document.getElementById("nyOk");if(e)e.textContent=t+" Send it to as many mates as you like.";}
window.nyShare=async function(how){
  var m=msg(),l=link(),u=encodeURIComponent(l),em=encodeURIComponent(m);
  mark(how);
  if(how==="ig"){try{await navigator.clipboard.writeText(m);}catch(e){}T("Message copied. Paste it into a DM.");ok("Copied for Instagram.");setTimeout(function(){try{location.href="instagram://direct/inbox";}catch(e){}},500);return;}
  if(how==="more"){
    if(navigator.share){try{await navigator.share({title:"A free week at Legacy Gym",text:m.replace(" Claim it here: "+l,""),url:l});ok("Sent.");}catch(e){}return;}
    try{await navigator.clipboard.writeText(m);}catch(e){}T("Copied. Paste it to your mate.");ok("Link copied.");return;
  }
  var href=how==="sms"?"sms:?&body="+em:how==="wa"?"https://wa.me/?text="+em:"fb-messenger://share?link="+u;
  try{window.open(href,how==="wa"?"_blank":"_self");}catch(e){location.href=href;}
  ok("Sent by "+(how==="sms"?"text":how==="wa"?"WhatsApp":"Messenger")+".");
};

async function go(){
  if(S.done)return;S.done=true;
  var pv=false;try{pv=new URLSearchParams(location.search).get("nythanks")==="preview";}catch(e){}
  try{
    var r=await sb.rpc("ny_thanks_state");var d=(r&&r.data)||{};
    S.first=(d.first||"").trim();S.last=(d.last||"").trim();
    if(pv&&uid()==="15a011b9-e222-45f0-8eb9-d5338da935d1"){S.preview=true;setTimeout(open,800);return;}
    if(!d.show||isTrial())return;
    setTimeout(function(){if(!document.querySelector(".bfOv.on"))open();else S.done=false;},1800);
  }catch(e){}
}
var tries=0,iv=setInterval(function(){tries++;if(uid()&&typeof sb!=="undefined"){clearInterval(iv);go();}else if(tries>120)clearInterval(iv);},1000);
})();
