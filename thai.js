/* ===== THAILAND TRAINING CAMP home card (22 Dec 2026) =====
   Private for now: only Jake and Alison see the card. It opens /thailand-camp, which has the same check.
   To open it to every member: set OPEN=true here and remove the ALLOW check in thailand-camp.html. */
(function(){
"use strict";
var OPEN=false;
var ALLOW=["15a011b9-e222-45f0-8eb9-d5338da935d1","f0cbff5d-db5c-4b86-8d35-9b94ad8a38ce"];
function ok(){try{if(OPEN)return !!(session&&session.user);return !!(session&&session.user&&ALLOW.indexOf(session.user.id)>=0);}catch(e){return false;}}
var $id=function(i){return document.getElementById(i);};
function css(){if($id("thaiCss"))return;var s=document.createElement("style");s.id="thaiCss";
 s.textContent="#thaiHome{display:block;position:relative;width:100%;text-align:left;border:1.5px solid #c9a44c;border-radius:14px;padding:0;margin:14px 0 4px;color:#fff;cursor:pointer;overflow:hidden;background:#000;font-family:inherit}"
 +"#thaiHome .ph{display:block;height:170px;background:linear-gradient(180deg,rgba(0,0,0,.15),rgba(0,0,0,0) 40%,rgba(0,0,0,.9)),url(/img/thailand-camp/alis-main.jpg) center/cover}"
 +"#thaiHome .bd{display:block;padding:0 14px 13px;margin-top:-58px;position:relative}"
 +"#thaiHome .k{display:block;font-size:10.5px;font-weight:800;letter-spacing:2.5px;text-transform:uppercase;color:#FFC838}"
 +"#thaiHome .t{display:block;font-family:Oswald,Impact,sans-serif;font-weight:700;font-size:27px;line-height:1.05;letter-spacing:.5px;text-transform:uppercase;margin-top:2px}"
 +"#thaiHome .s{display:block;font-size:13px;font-weight:600;color:#e6ecef;margin-top:3px}"
 +"#thaiHome .p{display:block;font-size:10.5px;color:#a19d92;margin-top:6px}";
 document.head.appendChild(s);}
function make(){css();var b=document.createElement("button");b.id="thaiHome";b.type="button";b.onclick=function(){location.href="/thailand-camp";};
 b.innerHTML='<span class="ph"></span><span class="bd"><span class="k">Thailand camp</span><span class="t">Thailand Training Camp</span><span class="s">5 – 12 April 2027 · Phuket</span>'+(OPEN?'':'<span class="p">Only Jake and Ali can see this for now</span>')+'</span>';return b;}
/* The home screen is the .lg2wrap layer (lg2.js); anything else placed in #main gets swept away and hidden. */
function homeCard(){var ex=$id("thaiHome");if(!ok()){if(ex&&ex.parentNode)ex.parentNode.removeChild(ex);return;}
 if(typeof view!=="undefined"&&view!=="home")return;var m=$id("main");if(!m)return;
 var w=m.querySelector(":scope>.lg2wrap");
 if(w){if(ex&&ex.parentNode===w)return;var b=ex||make();var h=w.querySelector(":scope>h2.sec");if(h)h.insertAdjacentElement("beforebegin",b);else w.appendChild(b);return;}
 if(ex&&m.contains(ex))return;var b2=ex||make();var first=m.querySelector(".homeCard");if(first)first.insertAdjacentElement("beforebegin",b2);else m.insertAdjacentElement("afterbegin",b2);}
var _home=window.renderHome;if(typeof _home==="function"){window.renderHome=function(){var r=_home.apply(this,arguments);try{homeCard();setTimeout(homeCard,150);setTimeout(homeCard,700);}catch(e){}return r;};}
setInterval(function(){try{homeCard();}catch(e){}},1500);
})();
