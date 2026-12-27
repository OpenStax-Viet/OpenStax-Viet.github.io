/* Continuous play: press play once, advance chapter to chapter to the end. */
(function(){
"use strict";
if(window.__continuousPlay)return;window.__continuousPlay=1;
var KEY="continuousPlay",params=new URLSearchParams(location.search);
var en=(document.documentElement.lang||"").toLowerCase().indexOf("en")===0;
var T=en?{playAll:"▶ Play all from chapter 1",playFirst:"▶ Play all from first chapter",cont:"Continuous play",next:"Next chapter starting…",end:"End of course.",tap:"Tap play to continue."}
        :{playAll:"▶ Phát liên tục từ tập 1",playFirst:"▶ Phát liên tục từ tập đầu",cont:"Phát liên tục",next:"Đang chuyển tập tiếp…",end:"Đã hết khóa học.",tap:"Chạm phát để tiếp tục."};
function enabled(){try{if(params.get("continuous")==="1")return true;var v=localStorage.getItem(KEY);return v===null?true:v==="1";}catch(e){return true;}}
function setEnabled(on){try{localStorage.setItem(KEY,on?"1":"0");}catch(e){}}
function epNum(url){var m=decodeURIComponent(url).match(/(?:^|\/)(?:ep|a|ch|tap|chuong)[-_]?0*(\d+)(?:\.html|\/|$)/i);return m?parseInt(m[1],10):null;}
function courseDir(url){var p=new URL(url,location.href).pathname;return p.replace(/(?:ep|a|ch|tap|chuong)[-_]?0*\d+(?:\.html|\/index\.html|\/)?$/i,"");}
function epLinks(){
 var cur=courseDir(location.href),out=[],seen={};
 document.querySelectorAll("a[href]").forEach(function(a){
  var href=a.getAttribute("href");if(!href||href.charAt(0)==="#")return;
  var u;try{u=new URL(href,location.href);}catch(e){return;}
  if(u.origin!==location.origin)return;
  var n=epNum(u.pathname);if(n===null)return;
  /* same course: link dir must share course dir, or be inside it */
  var d=courseDir(u.href);
  if(cur&&d.indexOf(cur)!==0&&cur.indexOf(d)!==0)return;
  var key=u.pathname;if(seen[key])return;seen[key]=1;
  out.push({n:n,url:u});
 });
 return out.sort(function(a,b){return a.n-b.n;});
}
var links=epLinks(),curNum=epNum(location.pathname);
var first=links.length?links[0]:null;
var next=null;
if(curNum!==null){for(var i=0;i<links.length;i++){if(links[i].n>curNum){next=links[i];break;}}}
var media=document.querySelector("video#v")||document.querySelector("video")||document.querySelector("audio:not(#dub)")||document.querySelector("audio");
if(!media&&!first)return;
/* UI bar */
var bar=document.createElement("div");bar.className="continuous-play-bar";
bar.setAttribute("style","display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:14px 0;padding:10px 12px;border:1px solid #8886;border-radius:12px;font:inherit");
var status=document.createElement("span");status.setAttribute("aria-live","polite");status.style.opacity=".85";
if(first&&(curNum===null||(first.n===1&&curNum!==1))){
 var b=document.createElement("a");b.textContent=first.n===1?T.playAll:T.playFirst;
 var u=new URL(first.url.href);u.searchParams.set("continuous","1");u.searchParams.set("autoplay","1");
 b.href=u.href;
 b.setAttribute("style","display:inline-block;padding:10px 16px;border-radius:999px;background:#14532d;color:#fff;text-decoration:none;font-weight:700;min-height:24px");
 b.onclick=function(){setEnabled(true);};
 bar.appendChild(b);
}
var label=document.createElement("label");
label.setAttribute("style","display:inline-flex;gap:8px;align-items:center;cursor:pointer;padding:8px 4px");
var toggle=document.createElement("input");toggle.type="checkbox";toggle.checked=enabled();
toggle.style.width="20px";toggle.style.height="20px";
toggle.onchange=function(){setEnabled(toggle.checked);};
label.appendChild(toggle);label.appendChild(document.createTextNode(T.cont));
bar.appendChild(label);bar.appendChild(status);
var anchor=media||document.querySelector("h1");
if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(bar,media?anchor:anchor.nextSibling);
else document.body.insertBefore(bar,document.body.firstChild);
if(!media)return;
media.addEventListener("ended",function(){
 if(!enabled())return;
 if(next){status.textContent=T.next;
  var u=new URL(next.url.href);u.searchParams.set("continuous","1");u.searchParams.set("autoplay","1");
  location.href=u.href;
 }else{status.textContent=T.end;}
});
if(params.get("autoplay")==="1"){
 setEnabled(true);toggle.checked=true;
 var p=media.play();
 if(p&&p.catch)p.catch(function(){status.textContent=T.tap;});
}
})();
