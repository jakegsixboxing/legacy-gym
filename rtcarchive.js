/* ===== Road to Christmas 2026 · READ-ONLY ARCHIVE (21 Dec 2026, Jake) =====
   The challenge finished 19 Dec 2026. Members no longer see any Road to Christmas screen.
   This is the only way left to look at the records, and it is for ONE permission: admin_permissions.permission = 'rtc_archive'
   (granted to Alison). Nothing here is trusted on the client:
     - sb.rpc("rtc_archive_can")      -> true/false for the signed-in account
     - sb.rpc("rtc_archive_list")     -> participant list   (raises not_allowed without the permission)
     - sb.rpc("rtc_archive_member")   -> one participant's profile, training log, Saturday sessions, check-ins, points
     - check-in photos: private bucket rtc-photos, storage policy needs the same permission (signed URLs, 10 minutes)
   Every table behind it is locked to that permission in the database and nobody can write to them any more.
   View name: "rtcarchive". Entry card: Jake & Ali admin area → Tools (only drawn when lgRtcArchiveOk() is true).
   These records are private. Do not publish or share anyone's stats or photos without their permission. */
(function(){
"use strict";
var A={ok:null,checkedFor:null,list:null,sel:null,member:null,q:"",loading:false,err:"",signed:{}};
function $(i){return document.getElementById(i);}
function uid(){try{return (typeof session!=="undefined"&&session&&session.user)?session.user.id:null;}catch(e){return null;}}
function E(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function dt(s){if(!s)return "";try{return new Date(s).toLocaleDateString("en-AU",{day:"numeric",month:"short",year:"numeric"});}catch(e){return "";}}
function num(v){return (v==null||v==="")?"\u2014":E(v);}
window.lgRtcArchiveOk=function(){return A.ok===true&&A.checkedFor===uid();};

async function check(){var u=uid();if(!u){A.ok=null;A.checkedFor=null;return;}if(A.checkedFor===u)return;A.checkedFor=u;A.ok=false;
  try{var r=await sb.rpc("rtc_archive_can");A.ok=!r.error&&r.data===true;}catch(e){A.ok=false;}
  if(A.ok){try{if(typeof view!=="undefined"&&view==="admin")render();}catch(e){}}}
setInterval(check,1500);

function css(){if($("rtaCss"))return;var c=document.createElement("style");c.id="rtaCss";c.textContent=
".rta{max-width:640px;margin:0 auto;padding:4px 2px 60px;font-family:Montserrat,system-ui,sans-serif;color:#f2f0eb}"+
".rta .back{background:none;border:0;color:#c9a44c;font:700 13px Montserrat,sans-serif;padding:8px 0;cursor:pointer}"+
".rta h1{font:600 26px/1.1 Oswald,sans-serif;text-transform:uppercase;letter-spacing:.5px;margin:6px 0 4px}"+
".rta .ro{display:inline-block;font-size:10px;font-weight:800;letter-spacing:1.8px;text-transform:uppercase;color:#7fb6ff;border:1px solid #2f5f9a;border-radius:6px;padding:3px 8px;margin-bottom:8px}"+
".rta .note{font-size:12px;line-height:1.5;color:#a19d92;margin:0 0 12px}"+
".rta input.q{width:100%;background:#141312;border:1px solid #2a2519;color:#f2f0eb;border-radius:10px;padding:11px 12px;font:500 14px Montserrat,sans-serif;margin-bottom:10px}"+
".rta .p{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:#1b1a18;border:1px solid #2a2519;border-radius:12px;padding:10px 12px;margin-bottom:8px;color:inherit;cursor:pointer;font-family:inherit}"+
".rta .av{flex:0 0 44px;width:44px;height:44px;border-radius:50%;background:#2a2519 center/cover;display:grid;place-items:center;font:600 16px Oswald,sans-serif;color:#c9a44c}"+
".rta .p b{display:block;font:600 16px Oswald,sans-serif;letter-spacing:.3px;text-transform:uppercase}"+
".rta .p small{display:block;font-size:11.5px;color:#a19d92;margin-top:2px}"+
".rta .card{background:#1b1a18;border:1px solid #2a2519;border-radius:12px;padding:12px 14px;margin-bottom:10px}"+
".rta h2{font:600 15px Oswald,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#c9a44c;margin:16px 0 8px}"+
".rta .kv{display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid #2a2519;font-size:13px}.rta .kv:last-child{border-bottom:0}"+
".rta .kv span{color:#a19d92}.rta .kv b{font-weight:600;text-align:right;word-break:break-word}"+
".rta .tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px}"+
".rta .tile{background:#1b1a18;border:1px solid #2a2519;border-radius:12px;padding:10px 6px;text-align:center}.rta .tile b{display:block;font:600 22px Oswald,sans-serif;color:#f1d27a}.rta .tile small{font-size:10px;letter-spacing:1px;text-transform:uppercase;color:#a19d92}"+
".rta .row{padding:8px 0;border-bottom:1px solid #2a2519;font-size:13px;line-height:1.5}.rta .row:last-child{border-bottom:0}"+
".rta .row .h{font-weight:700}.rta .row .m{color:#a19d92;font-size:12px}"+
".rta .ph{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}.rta .ph a{display:block;width:92px;height:122px;border-radius:8px;background:#141312 center/cover;border:1px solid #2a2519}"+
".rta .empty{color:#a19d92;font-size:12.5px;padding:6px 0}";
document.head.appendChild(c);}

function shell(inner){return '<div class="rta">'+inner+'</div>';}
function denied(){return shell('<button class="back" onclick="go(\'home\')">\u2039 Home</button><h1>Road to Christmas archive</h1><p class="note">This archive is private. Your account does not have access to it.</p>');}
function avatar(p){var ini=String(p.name||"?").trim().split(/\s+/).map(function(x){return x.charAt(0);}).slice(0,2).join("").toUpperCase();
  return p.photo?'<span class="av" style="background-image:url(\''+E(p.photo)+'\')"></span>':'<span class="av">'+E(ini)+'</span>';}

function listHtml(){var L=A.list||[],q=A.q.toLowerCase();var rows=L.filter(function(p){return !q||String(p.name||"").toLowerCase().indexOf(q)>=0;});
  return shell('<button class="back" onclick="go(\'admin\')">\u2039 Back</button><h1>Road to Christmas archive</h1><span class="ro">Read only \u00b7 private</span>'+
   '<p class="note">10 Week Challenge, 12 Oct to 19 Dec 2026. '+L.length+' people registered. Nothing here can be changed. These records are private: don\u2019t share anyone\u2019s stats or photos without their say-so.</p>'+
   '<input class="q" id="rtaQ" placeholder="Search a name" value="'+E(A.q)+'" oninput="rtaFilter(this.value)">'+
   '<div id="rtaRows">'+rowsHtml(rows)+'</div>');}
function rowsHtml(rows){if(!rows.length)return '<div class="empty">No one matches that.</div>';
  return rows.map(function(p){return '<button type="button" class="p" onclick="rtaOpen(\''+E(p.user_id)+'\')">'+avatar(p)+'<span style="flex:1;min-width:0"><b>'+E(p.name||"No name")+'</b><small>'+
    p.sessions+' sessions \u00b7 '+p.saturdays+' Saturdays \u00b7 '+p.checkins+' check-ins \u00b7 '+p.points+' pts</small></span><span style="color:#c9a44c">\u203a</span></button>';}).join("");}

function setsTxt(sets){if(!Array.isArray(sets))return "";var s=sets.filter(function(x){return x&&(x.reps||x.weight);}).map(function(x){return (x.weight?E(x.weight)+"kg":"")+(x.reps?" \u00d7 "+E(x.reps):"");});return s.join(", ");}
function stationTxt(st){if(!Array.isArray(st))return "";return st.map(function(x){var v=x.time||x.value||"";return E(x.name||"")+(x.distance?" "+E(x.distance):"")+(v?": <b>"+E(v)+"</b>":"");}).join("<br>");}
function memberHtml(){var M=A.member,P=M.profile||{};var pts=(M.points||[]).reduce(function(a,x){return a+(x.points||0);},0);
  var h='<button class="back" onclick="rtaBack()">\u2039 All participants</button><div style="display:flex;align-items:center;gap:12px;margin:6px 0 10px">'+avatar(P)+'<div><h1 style="margin:0">'+E(P.name||"No name")+'</h1><span class="ro" style="margin:4px 0 0">Read only \u00b7 private</span></div></div>';
  h+='<div class="tiles"><div class="tile"><b>'+(M.sessions||[]).length+'</b><small>Sessions</small></div><div class="tile"><b>'+(M.saturdays||[]).length+'</b><small>Saturdays</small></div><div class="tile"><b>'+(M.checkins||[]).length+'</b><small>Check-ins</small></div><div class="tile"><b>'+pts+'</b><small>Points</small></div></div>';
  h+='<h2>Profile</h2><div class="card"><div class="kv"><span>Email</span><b>'+num(P.email)+'</b></div><div class="kv"><span>Mobile</span><b>'+num(P.mobile)+'</b></div><div class="kv"><span>Membership at sign-up</span><b>'+num(P.membership)+'</b></div><div class="kv"><span>Nutrition choice</span><b>'+num(P.nutrition)+'</b></div><div class="kv"><span>Registered</span><b>'+E(dt(P.registered_at))+'</b></div></div>';
  h+='<h2>Check-ins</h2><div class="card">'+((M.checkins||[]).length?(M.checkins||[]).map(function(c,i){
     var ph=[["photo_front","Front"],["photo_side","Side"],["photo_back","Back"]].filter(function(x){return c[x[0]];});
     return '<div class="row"><div class="h">'+E(dt(c.logged_at))+'</div><div class="m">Bodyweight '+num(c.bodyweight)+' kg \u00b7 Waist '+num(c.waist)+' \u00b7 Hips '+num(c.hips)+' \u00b7 Chest '+num(c.chest)+'</div>'+(c.notes?'<div>'+E(c.notes)+'</div>':'')+
       (ph.length?'<div class="ph">'+ph.map(function(x){var u=A.signed[c[x[0]]];return u?'<a href="'+E(u)+'" target="_blank" rel="noopener" title="'+x[1]+'" style="background-image:url(\''+E(u)+'\')"></a>':'<a title="'+x[1]+' (loading)"></a>';}).join("")+'</div>':'')+'</div>';}).join(""):'<div class="empty">No check-ins recorded.</div>')+'</div>';
  h+='<h2>Training log</h2><div class="card">'+((M.sessions||[]).length?(M.sessions||[]).map(function(s){
     return '<div class="row"><div class="h">Week '+E(s.week)+' \u00b7 '+E(s.day||"")+'</div>'+(s.main_lift?'<div>'+E(s.main_lift)+(setsTxt(s.main_sets)?' <span class="m">'+setsTxt(s.main_sets)+'</span>':'')+'</div>':'')+
       (s.secondary_lift?'<div>'+E(s.secondary_lift)+(setsTxt(s.secondary_sets)?' <span class="m">'+setsTxt(s.secondary_sets)+'</span>':'')+'</div>':'')+(s.comments?'<div class="m">'+E(s.comments)+'</div>':'')+'<div class="m">Logged '+E(dt(s.submitted_at))+'</div></div>';}).join(""):'<div class="empty">No sessions logged.</div>')+'</div>';
  h+='<h2>Saturday sessions</h2><div class="card">'+((M.saturdays||[]).length?(M.saturdays||[]).map(function(s){
     return '<div class="row"><div class="h">Week '+E(s.week)+'</div><div>'+stationTxt(s.stations)+'</div>'+(s.comments?'<div class="m">'+E(s.comments)+'</div>':'')+'<div class="m">Logged '+E(dt(s.submitted_at))+'</div></div>';}).join(""):'<div class="empty">No Saturday sessions logged.</div>')+'</div>';
  var byKind={};(M.points||[]).forEach(function(x){var k=x.kind||"other";byKind[k]=(byKind[k]||0)+(x.points||0);});
  h+='<h2>Points during the challenge</h2><div class="card">'+(Object.keys(byKind).length?Object.keys(byKind).sort().map(function(k){return '<div class="kv"><span>'+E(k)+'</span><b>'+byKind[k]+'</b></div>';}).join("")+'<div class="kv"><span>Total, 12 Oct to 19 Dec</span><b>'+pts+'</b></div>':'<div class="empty">No points in the challenge window.</div>')+'</div>';
  return shell(h);}

async function signPhotos(){var M=A.member;if(!M)return;var paths=[];(M.checkins||[]).forEach(function(c){["photo_front","photo_side","photo_back"].forEach(function(k){if(c[k]&&!A.signed[c[k]])paths.push(c[k]);});});
  if(!paths.length)return;try{var r=await sb.storage.from("rtc-photos").createSignedUrls(paths,600);(r.data||[]).forEach(function(x){if(x&&x.signedUrl&&x.path)A.signed[x.path]=x.signedUrl;});
    if(typeof view!=="undefined"&&view==="rtcarchive"&&A.member===M)paint();}catch(e){}}

function paint(){css();var m=$("main");if(!m)return;
  if(!window.lgRtcArchiveOk()){m.innerHTML=A.checkedFor===uid()&&A.ok===false?denied():shell('<p class="note" style="padding:20px 0">Checking access\u2026</p>');return;}
  if(A.err){m.innerHTML=shell('<button class="back" onclick="go(\'admin\')">\u2039 Back</button><h1>Road to Christmas archive</h1><p class="note">'+E(A.err)+'</p>');return;}
  if(A.sel){if(!A.member){m.innerHTML=shell('<button class="back" onclick="rtaBack()">\u2039 All participants</button><p class="note" style="padding:20px 0">Loading\u2026</p>');return;}m.innerHTML=memberHtml();return;}
  if(!A.list){m.innerHTML=shell('<p class="note" style="padding:20px 0">Loading the archive\u2026</p>');if(!A.loading)loadList();return;}
  m.innerHTML=listHtml();}
async function loadList(){A.loading=true;A.err="";try{var r=await sb.rpc("rtc_archive_list");if(r.error){A.err="The archive could not be opened from this account.";A.list=null;}else A.list=r.data||[];}catch(e){A.err="The archive could not be loaded. Try again.";}
  A.loading=false;if(typeof view!=="undefined"&&view==="rtcarchive")paint();}
window.rtaFilter=function(q){A.q=q||"";var el=$("rtaRows");if(!el||!A.list)return;var s=A.q.toLowerCase();el.innerHTML=rowsHtml(A.list.filter(function(p){return !s||String(p.name||"").toLowerCase().indexOf(s)>=0;}));};
window.rtaOpen=async function(id){A.sel=id;A.member=null;paint();try{window.scrollTo(0,0);}catch(e){}
  try{var r=await sb.rpc("rtc_archive_member",{p_user:id});if(r.error||!r.data){A.err="That record could not be opened from this account.";A.sel=null;}else{A.member=r.data;}}catch(e){A.err="That record could not be loaded. Try again.";A.sel=null;}
  if(typeof view!=="undefined"&&view==="rtcarchive"){paint();signPhotos();}};
window.rtaBack=function(){A.sel=null;A.member=null;A.err="";paint();try{window.scrollTo(0,0);}catch(e){}};

var _render=window.render;window.render=function(){if(typeof view!=="undefined"&&view==="rtcarchive")return paint();return _render.apply(this,arguments);};
var _go=window.go;window.go=function(v){if(v==="rtcarchive"){A.sel=null;A.member=null;A.err="";if(!window.lgRtcArchiveOk()){check();}}return _go.apply(this,arguments);};
})();
