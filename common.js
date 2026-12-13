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
    if(!E.endpoint || /[?&]fixtest=1/.test(location.search)) return; // בדיקה — לא רושמים בגיליון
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

  var details = 'בשבח והודיה להשי"ת, נשמח לראותכם בשמחת הבר מצווה של '+E.boy+'.\nקבלת אורחים '+E.time+'\n'+E.hall+', '+E.address
    +'\nלניווט מדויק לאולם: '+E.siteUrl+'n'+'\n\n'+E.host;
  window.BM = {
    id:id, dev:dev, ua:ua, LS:LS, log:log, go:go, link:link,
    googleCal: 'https://calendar.google.com/calendar/render?action=TEMPLATE'
      +'&text='+encodeURIComponent(E.title)+'&dates='+E.gStart+'/'+E.gEnd+'&ctz=Asia/Jerusalem'
      +'&details='+encodeURIComponent(details)+'&location='+encodeURIComponent(E.address+' ('+E.hall+')'),
    // ניווט לנקודה מדויקת, לא לפי שם — יש "אולם כרמים" גם בבית שמש
    waze: 'https://waze.com/ul?ll='+E.lat+','+E.lng+'&navigate=yes',
    gmaps: 'https://www.google.com/maps/dir/?api=1&destination='+E.lat+','+E.lng
  };

  // ── הודעת תיקון למי ששמר ביומן לפני 13.12 בערב ──
  // עד אז המיקום ביומן ("אולם כרמים, ...") הוביל בגוגל מפות לאולם בבית שמש.
  // הרשימה: מזהי המכשירים שלחצו "הוספה ליומן" לפי הגיליון. מי שלוחץ "עדכון היומן" לא יראה שוב.
  var FIX = ('nrvnez5e vwwifoc2 dirvyqpp 4tpd1ql3 3u65rznu wday2s3h pdtpk18l 052f56c2 e7g4efnd em5124uv 61f2vi9z 8sv6n5v4 '
    +'mqxjea39 26hwbx82 mk790ral hudupkjj oar2s2in 37vd2lhw 4l0j5lgl kla0q51f rpgga4bo ti97bg2i ts4gadv5 ac9wltog '
    +'f6ap8ww3 1mulra7l oz3xhwku jqeig4g0 259z3skk li1g7lho 6l0n6vqa vhqlkng3 96fd683q xohp4txm 4n79t4wy at4wmdr6 '
    +'2zykn1sq fezj3rs0 9zo9xf0z cgnbnow3 a3ahnwtk x0cn28py do5oi1zb 6u5l4wpa n9jtz8m4 popkvvtc fzde411i kshz9hho hgmxtd7d').split(' ');
  var testFix = /[?&]fixtest=1/.test(location.search);
  BM.needsFix = testFix || (FIX.indexOf(dev) >= 0 && !LS.get('bm_fix1'));
  if(BM.needsFix){
    var isA = /iPhone|iPad/.test(navigator.userAgent);
    var show = function(){
      if(document.getElementById('bmfix')) return;
      var st = document.createElement('style');
      st.textContent = '#bmfix{position:fixed;inset:0;z-index:99999;background:rgba(10,18,40,.55);display:flex;align-items:center;justify-content:center;padding:18px;'
        +'font-family:Heebo,system-ui,-apple-system,"Segoe UI",Arial,sans-serif;direction:rtl}'
        +'#bmfix .c{background:#fbf8f1;color:#14254f;max-width:400px;width:100%;border-radius:18px;padding:24px 20px 18px;text-align:center;'
        +'box-shadow:0 12px 40px rgba(0,0,0,.35);border:2px solid #c9a45a}'
        +'#bmfix h2{margin:0 0 10px;font-size:22px;font-family:"Frank Ruhl Libre",Georgia,serif}'
        +'#bmfix p{margin:0 0 8px;font-size:16px;line-height:1.55}'
        +'#bmfix .ad{font-weight:700;font-size:18px;margin:10px 0 4px}'
        +'#bmfix a{display:block;padding:14px;margin-top:10px;border-radius:12px;font-weight:700;font-size:17px;text-decoration:none}'
        +'#bmfix .b1{background:#14254f;color:#fff}#bmfix .b2{background:#fff;color:#14254f;border:1px solid #e6dcc6}'
        +'#bmfix .x{background:none;color:#14254f;opacity:.7;font-weight:400;font-size:15px;padding:8px}';
      document.head.appendChild(st);
      var d = document.createElement('div'); d.id = 'bmfix';
      d.innerHTML = '<div class="c"><h2>עדכון חשוב — מיקום האולם</h2>'
        +'<p>המיקום שנשמר אצלכם ביומן עלול להוביל בטעות לאולם בבית שמש.</p>'
        +'<p class="ad">רח\' אמנון ותמר 4, גבעת זאב</p>'
        +'<p>לחצו לעדכון — יישמר אירוע מתוקן, ואת הקודם אפשר למחוק.</p>'
        +'<a class="b1" href="#" id="bmfix1">עדכון היומן</a>'
        +'<a class="b2" href="'+link('n')+'" id="bmfix2">ניווט לאולם</a>'
        +'<a class="x" href="#" id="bmfix3">סגירה</a></div>';
      document.body.appendChild(d);
      log('open', 'ראה את הודעת התיקון');
      document.getElementById('bmfix1').onclick = function(e){
        e.preventDefault(); LS.set('bm_fix1','1');
        go(isA ? 'event.ics?v=4' : BM.googleCal, 'calendar', 'עדכון מיקום — '+(isA ? 'אייפון' : 'גוגל'));
      };
      document.getElementById('bmfix2').onclick = function(){ log('nav', 'מהודעת התיקון'); };
      document.getElementById('bmfix3').onclick = function(e){ e.preventDefault(); d.parentNode.removeChild(d); };
    };
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
  }
})();
