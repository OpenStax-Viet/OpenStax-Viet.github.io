/* OpenStax Viet redesign 2026 — vanilla, no libraries. */
(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var vi=(document.documentElement.lang||"vi").indexOf("vi")===0;
/* theme toggle, remembered */
try{if(localStorage.getItem("osv-theme")==="dark")document.body.classList.add("rd-dark");}catch(e){}
var crumbs=document.querySelector(".edu-crumbs");
if(crumbs){
  var btn=document.createElement("button");btn.type="button";btn.className="rd-theme";
  function label(){btn.textContent=document.body.classList.contains("rd-dark")?(vi?"☀ Sáng":"☀ Light"):(vi?"☾ Tối":"☾ Dark");
    btn.setAttribute("aria-label",vi?"Đổi giao diện sáng/tối":"Toggle light/dark theme");}
  label();btn.addEventListener("click",function(){
    document.body.classList.toggle("rd-dark");label();
    try{localStorage.setItem("osv-theme",document.body.classList.contains("rd-dark")?"dark":"light");}catch(e){}});
  crumbs.appendChild(btn);
}
/* count-up hero stats */
function countUp(el){
  var target=parseFloat(el.getAttribute("data-count"));if(!isFinite(target))return;
  var fmt=function(n){return Math.round(n).toLocaleString(vi?"vi-VN":"en-US");};
  if(reduced){el.textContent=fmt(target);return;}
  var t0=null,dur=1100;
  function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur);
    el.textContent=fmt(target*(1-Math.pow(1-p,3)));
    if(p<1)requestAnimationFrame(step);}
  requestAnimationFrame(step);
}
var stats=document.querySelectorAll("[data-count]");
if("IntersectionObserver" in window&&!reduced){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){countUp(e.target);io.unobserve(e.target);}});},{threshold:.4});
  stats.forEach(function(el){io.observe(el);});
}else{stats.forEach(countUp);}
/* scroll reveal */
var reveal=document.querySelectorAll("main section.card, main article");
if("IntersectionObserver" in window&&!reduced){
  var io2=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){e.target.classList.add("rd-in");io2.unobserve(e.target);}});},
    {rootMargin:"0px 0px -6% 0px"});
  reveal.forEach(function(el){el.classList.add("rd-reveal");io2.observe(el);});
}
/* search: diacritic-insensitive, empty state, clear, pill pressed state */
var q=document.getElementById("course-search");
if(q){
  var count=document.getElementById("course-count");
  var cards=[].slice.call(document.querySelectorAll(".course-card"));
  var pills=[].slice.call(document.querySelectorAll(".cat-pill"));
  var filter="all";
  function fold(s){return (s||"").toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");}
  cards.forEach(function(c){c.setAttribute("data-fold",
    fold((c.getAttribute("data-search")||"")+" "+c.textContent));});
  if(pills.length&&pills[0].parentElement)pills[0].parentElement.classList.add("rd-pills");
  var empty=document.createElement("div");empty.className="rd-empty";empty.hidden=true;
  empty.innerHTML="<p><strong>"+(vi?"Không tìm thấy khóa học phù hợp.":"No matching courses found.")+
    "</strong></p><p>"+(vi?"Thử từ khóa ngắn hơn hoặc chọn nhóm môn khác.":"Try a shorter keyword or another subject.")+
    "</p><button type=\"button\">"+(vi?"Xóa tìm kiếm":"Clear search")+"</button>";
  var anchor=q.closest("section")||q.parentElement;
  anchor.parentNode.insertBefore(empty,anchor.nextSibling);
  empty.querySelector("button").addEventListener("click",function(){
    q.value="";filter="all";syncPills();run();q.focus();});
  function syncPills(){pills.forEach(function(b){
    b.setAttribute("aria-pressed",b.getAttribute("data-filter")===filter?"true":"false");});}
  function run(){
    var term=fold(q.value.trim()),shown=0;
    cards.forEach(function(c){
      var ok=(filter==="all"||c.getAttribute("data-cat")===filter)&&
        (!term||c.getAttribute("data-fold").indexOf(term)>-1);
      c.style.display=ok?"":"none";if(ok)shown++;});
    document.querySelectorAll(".cat-section").forEach(function(sec){
      var any=false;sec.querySelectorAll(".course-card").forEach(function(c){
        if(c.style.display!=="none")any=true;});
      sec.style.display=any?"":"none";});
    if(count)count.textContent=shown+" / "+cards.length+(vi?" khóa học":" courses");
    empty.hidden=shown!==0;
  }
  pills.forEach(function(b){b.addEventListener("click",function(){
    filter=b.getAttribute("data-filter");syncPills();run();});});
  var deb;q.addEventListener("input",function(){clearTimeout(deb);deb=setTimeout(run,90);});
  q.addEventListener("keydown",function(e){if(e.key==="Escape"){q.value="";run();}});
  syncPills();run();
}
})();
