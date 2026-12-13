// משותף לדפי היומן, הניווט ואישור ההגעה: מזהה המוזמן מהקישור ורישום פעולות בגיליון
(function(){
  var E = window.EVENT;
  var qs = new URLSearchParams(location.search);
  var LS = {
    get:function(k){ try{return localStorage.getItem(k);}catch(e){return null;} },
    set:function(k,v){ try{localStorage.setItem(k,v);}catch(e){} }
  };
  // i = מזהה קצר של המוזמן (נוצר בדף הניהול מתוך השם)
  var id = (qs.get('i')||'').replace(/[^a-z0-9]/gi,'').slice(0,12);
  if(id) LS.set('bm_id', id); else id = LS.get('bm_id')||'';
  var dev = LS.get('bm_dev');
  if(!dev){ dev = Math.random().toString(36).slice(2,10); LS.set('bm_dev',dev); }
  var ua = /iPhone|iPad/.test(navigator.userAgent) ? 'אייפון' : /Android/.test(navigator.userAgent) ? 'אנדרואיד' : 'מחשב';

  function log(action, detail, count, name){
    if(!E.endpoint) return;
    var body = JSON.stringify({action:action, detail:detail||'', count:count==null?'':count,
      name:name||LS.get('bm_name')||'', i:id, dev:dev, ua:ua});
    try{
      if(navigator.sendBeacon && navigator.sendBeacon(E.endpoint, new Blob([body],{type:'text/plain;charset=utf-8'}))) return;
    }catch(e){}
    try{ fetch(E.endpoint,{method:'POST',mode:'no-cors',body:body,keepalive:true}); }catch(e){}
  }
  // רושם ואז עובר לכתובת (השהיה קצרה כדי שהרישום יספיק לצאת)
  function go(url, action, detail){
    log(action, detail);
    setTimeout(function(){ location.href = url; }, 180);
  }
  function link(page){ return page + '.html' + (id ? '?i='+id : ''); }

  var details = 'בשבח והודיה להשי"ת, נשמח לראותכם בשמחת הבר מצווה של '+E.boy+'.\nקבלת אורחים '+E.time+'\n'+E.hall+', '+E.address+'\n\n'+E.host;
  window.BM = {
    id:id, dev:dev, ua:ua, LS:LS, log:log, go:go, link:link,
    googleCal: 'https://calendar.google.com/calendar/render?action=TEMPLATE'
      +'&text='+encodeURIComponent(E.title)+'&dates='+E.gStart+'/'+E.gEnd+'&ctz=Asia/Jerusalem'
      +'&details='+encodeURIComponent(details)+'&location='+encodeURIComponent(E.address+' ('+E.hall+')'),
    // ניווט לנקודה מדויקת, לא לפי שם — יש "אולם כרמים" גם בבית שמש
    waze: 'https://waze.com/ul?ll='+E.lat+','+E.lng+'&navigate=yes',
    gmaps: 'https://www.google.com/maps/dir/?api=1&destination='+E.lat+','+E.lng
  };
})();
