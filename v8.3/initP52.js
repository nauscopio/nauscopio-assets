/*
 * Nauscopio · initP52
 * V8.3 · Historial por sección y controles accesibles.
 * V8.2 · 2026-12-27 · Acceso independiente de la barra superior en ES, EN, CA y DE.
 * V8.1 · 2026-12-27 · Leyenda adaptable y desplazamiento con teclado ES/EN.
 * V7.8 · 2026-11-23
 * - Base: v7.7 (commit 118de66f1587863373f65fdf825315c8a43892f7)
 * - Inyecta enlace accesible "Saltar al contenido" (skip-link) localizado (es/en/de/ca).
 * - Evita imprimir cabecera vacía "Comparación de escenarios fijos" si falta #c-load.
 * - Decodifica location.hash con decodeURIComponent para anclas con acentos/espacios.
 * - Conserva todas las funciones de V7.7 (tablas responsive, i18n ca, lightbox, scrollspy, etc.).
 * Carga condicional solo en item/static_page
 */
(function () {
  'use strict';
  var REPORT_ID = 'p52-report';
  var getLang = function(root){
    var raw = (root.getAttribute('lang') || document.documentElement.lang || 'es').toLowerCase();
    if (raw.indexOf('en')===0) return 'en';
    if (raw.indexOf('de')===0) return 'de';
    if (raw.indexOf('ca')===0) return 'ca';
    return 'es';
  };
  var i18n = {
    es: { skip:'Ir al contenido principal', home:'Portada', audioIdx:'Audio', histIdx:'Historia y Economía', breadcrumbAria:'Ruta de navegación', readTime:function(m){ return 'Lectura estimada: ~'+m+' min'; }, light:'Modo claro', dark:'Modo oscuro', ariaToDark:'Cambiar a modo oscuro', ariaToLight:'Cambiar a modo claro', enlarged:'Imagen ampliada', close:'Cerrar', mobileNav:'Navegación móvil del informe', calcSPLTitle:'Calculadora SPL y potencia necesaria', sens:'Sensibilidad (dB/W/m)', dist:'Distancia de escucha (m)', spl:'SPL objetivo (pico) dB', gain:'Factor de corrección acústica', gainOpts:['0 dB - mono / campo libre','3 dB - estéreo energético','6 dB - estéreo coherente / sala seca','8 dB - estéreo coherente + sala viva'], zoutTitle:'Calculadora de variación de respuesta por Zout', zout:'Zout del amplificador (Ω)', zmin:'Zmin del altavoz (Ω)', znom:'Znom del altavoz (Ω)', attZmin:'Atenuación @Zmin', attZnom:'Atenuación @Znom', varLevel:'Variación de nivel entre Zmin y Znom', scenario:'Escenario activo (según controles)', spl1w:'SPL @ 1 W a', splTarget:'SPL objetivo', factor:'factor activo', power:'potencia', perChannel:'por canal', fixedCompare:'Comparación de escenarios fijos', reference:'Referencia', marginsNote:'Márgenes frente a potencia nominal declarada, no frente a P@1 % THD.', liveSPL:function(spl,gain,power){ return 'SPL objetivo '+spl+' dB, factor '+gain+' dB. Potencia necesaria: '+power+' W por canal.'; }, liveZ:function(delta,df){ return 'Variación de nivel '+delta+' dB. Factor de amortiguamiento '+df+'.'; } },
    en: { skip:'Skip to main content', home:'Front Page', audioIdx:'Audio', histIdx:'History & Economics', breadcrumbAria:'Breadcrumb', readTime:function(m){ return 'Est. reading time: ~'+m+' min'; }, light:'Light mode', dark:'Dark mode', ariaToDark:'Switch to dark mode', ariaToLight:'Switch to light mode', enlarged:'Enlarged image', close:'Close', mobileNav:'Mobile report navigation', calcSPLTitle:'SPL & power requirement calculator', sens:'Sensitivity (dB/W/m)', dist:'Listening distance (m)', spl:'Target SPL (peak) dB', gain:'Acoustic correction factor', gainOpts:['0 dB - mono / free field','3 dB - stereo decorrelated','6 dB - stereo coherent / dry room','8 dB - stereo coherent + live room'], zoutTitle:'Response variation by Zout calculator', zout:'Amplifier Zout (Ω)', zmin:'Speaker Zmin (Ω)', znom:'Speaker Znom (Ω)', attZmin:'Attenuation @Zmin', attZnom:'Attenuation @Znom', varLevel:'Level variation between Zmin and Znom', scenario:'Active scenario (per controls)', spl1w:'SPL @ 1 W at', splTarget:'Target SPL', factor:'active factor', power:'power', perChannel:'per channel', fixedCompare:'Fixed scenario comparison', reference:'Reference', marginsNote:'Margins vs rated nominal power, not vs P@1% THD.', liveSPL:function(spl,gain,power){ return 'Target SPL '+spl+' dB, factor '+gain+' dB. Required power: '+power+' W per channel.'; }, liveZ:function(delta,df){ return 'Level variation '+delta+' dB. Damping factor '+df+'.'; } },
    de: { skip:'Zum Hauptinhalt springen', home:'Startseite', audioIdx:'Audio', histIdx:'Geschichte & Wirtschaft', breadcrumbAria:'Brotkrumennavigation', readTime:function(m){ return 'Geschätzte Lesezeit: ~'+m+' Min.'; }, light:'Heller Modus', dark:'Dunkler Modus', ariaToDark:'Dunkler Modus – aktivieren', ariaToLight:'Heller Modus – aktivieren', enlarged:'Vergrössertes Bild', close:'Schliessen', mobileNav:'Mobile Berichtsnavigation', calcSPLTitle:'SPL- & Leistungsbedarfsrechner', sens:'Empfindlichkeit (dB/W/m)', dist:'Hörabstand (m)', spl:'Ziel-SPL (Peak) dB', gain:'Akustischer Korrekturfaktor', gainOpts:['0 dB - Mono / Freifeld','3 dB - Stereo dekorreliert','6 dB - Stereo kohärent / trockener Raum','8 dB - Stereo kohärent + halliger Raum'], zoutTitle:'Rechner für Pegelabweichung durch Zout', zout:'Verstärker Zout (Ω)', zmin:'Lautsprecher Zmin (Ω)', znom:'Lautsprecher Znom (Ω)', attZmin:'Dämpfung @Zmin', attZnom:'Dämpfung @Znom', varLevel:'Pegelabweichung zwischen Zmin und Znom', scenario:'Aktives Szenario (nach Reglern)', spl1w:'SPL @ 1 W bei', splTarget:'Ziel-SPL', factor:'aktiver Faktor', power:'Leistung', perChannel:'pro Kanal', fixedCompare:'Vergleich fester Szenarien', reference:'Referenz', marginsNote:'Margen vs Nennleistung, nicht vs P@1% THD.', liveSPL:function(spl,gain,power){ return 'Ziel-SPL '+spl+' dB, Faktor '+gain+' dB. Benötigte Leistung: '+power+' W pro Kanal.'; }, liveZ:function(delta,df){ return 'Pegelabweichung '+delta+' dB. Dämpfungsfaktor '+df+'.'; } },
    ca: { skip:'Anar al contingut principal', home:'Portada', audioIdx:'Àudio', histIdx:'Història i Economia', breadcrumbAria:'Ruta de navegació', readTime:function(m){ return 'Lectura estimada: ~'+m+' min'; }, light:'Mode clar', dark:'Mode fosc', ariaToDark:'Canviar a mode fosc', ariaToLight:'Canviar a mode clar', enlarged:'Imatge ampliada', close:'Tancar', mobileNav:'Navegació mòbil de l\'informe', calcSPLTitle:'Calculadora SPL i potència necessària', sens:'Sensibilitat (dB/W/m)', dist:'Distància d\'escolta (m)', spl:'SPL objectiu (pic) dB', gain:'Factor de correcció acústica', gainOpts:['0 dB - mono / camp lliure','3 dB - estèreo energètic','6 dB - estèreo coherent / sala seca','8 dB - estèreo coherent + sala viva'], zoutTitle:'Calculadora de variació de resposta per Zout', zout:'Zout de l\'amplificador (Ω)', zmin:'Zmin de l\'altaveu (Ω)', znom:'Znom de l\'altaveu (Ω)', attZmin:'Atenuació @Zmin', attZnom:'Atenuació @Znom', varLevel:'Variació de nivell entre Zmin i Znom', scenario:'Escenari actiu (segons controls)', spl1w:'SPL @ 1 W a', splTarget:'SPL objectiu', factor:'factor actiu', power:'potència', perChannel:'per canal', fixedCompare:'Comparació d\'escenaris fixos', reference:'Referència', marginsNote:'Marges respecte a potència nominal declarada, no respecte a P@1 % THD.', liveSPL:function(spl,gain,power){ return 'SPL objectiu '+spl+' dB, factor '+gain+' dB. Potència necessària: '+power+' W per canal.'; }, liveZ:function(delta,df){ return 'Variació de nivell '+delta+' dB. Factor d\'amortiment '+df+'.'; } }
  };
  var prefersReducedMotion = function(){ return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); };

  function initTheme(root){
    var themeBtn = root.querySelector('#p52-theme-toggle');
    var topbar = root.querySelector('.p52-topbar');
    if (topbar) root.style.setProperty('--p52-nbtn', String(topbar.children.length));
    var lang = getLang(root); var t = i18n[lang] || i18n.es;
    var apply = function(light){
      root.classList.toggle('light', light);
      root.classList.remove('dark');
      if(themeBtn){
        themeBtn.textContent = light ? t.dark : t.light;
        themeBtn.setAttribute('aria-label', light ? t.ariaToDark : t.ariaToLight);
        themeBtn.setAttribute('aria-pressed', String(!light));
      }
    };
    var KEY='nauscopio-p52-theme'; var LEGACY='p52-theme'; var saved=null;
    try{ saved=localStorage.getItem(KEY); if(saved===null) saved=localStorage.getItem(LEGACY); }catch(e){}
    var isLight = true;
    if(saved==='dark') isLight=false; else if(saved==='light') isLight=true;
    apply(isLight);
    if(themeBtn && !themeBtn.dataset.p52ThemeBound){
      themeBtn.dataset.p52ThemeBound='1';
      themeBtn.addEventListener('click', function(){
        var next=!root.classList.contains('light');
        apply(next);
        try{ localStorage.setItem(KEY, next ? 'light' : 'dark'); localStorage.removeItem(LEGACY); }catch(e){}
      });
    }
  }

  function initTOC(root){
    var toc=root.querySelector('.toc');
    if(!toc) return;
    var layout=root.querySelector('.layout');
    var mnav=root.querySelector('#mnav-auto');
    if(!mnav){
      mnav=document.createElement('nav');
      mnav.className='mnav';
      mnav.id='mnav-auto';
      mnav.setAttribute('aria-label',(i18n[getLang(root)]||i18n.es).mobileNav);
      if(layout && layout.parentNode) layout.parentNode.insertBefore(mnav, layout);
      else root.insertBefore(mnav, root.firstChild);
    }
    if(!mnav.dataset.filled){
      var frag=document.createDocumentFragment();
      var allLinks=toc.querySelectorAll('a:not(.sub-link)');
      for(var i=0;i<allLinks.length;i++){
        var orig=allLinks[i];
        var href=orig.getAttribute('href');
        var clone=orig.cloneNode(true);
        if(href && href.charAt(0)==='#' && href.length>1){
          var id=href.slice(1);
          var targetEl=root.querySelector('[id="'+CSS.escape(id)+'"]');
          var det=null;
          if(targetEl){
            if(targetEl.tagName==='DETAILS') det=targetEl;
            else if(targetEl.closest) det=targetEl.closest('details');
          }
          if(det){
            // caret giratorio para anexos
            orig.setAttribute('data-anexo-toggle', det.id || id);
            clone.setAttribute('data-anexo-toggle', det.id || id);
            if(!orig.hasAttribute('aria-controls')) orig.setAttribute('aria-controls', det.id || id);
            if(!clone.hasAttribute('aria-controls')) clone.setAttribute('aria-controls', det.id || id);
          }
        }
        frag.appendChild(clone);
      }
      mnav.replaceChildren(frag); mnav.dataset.filled='1';
    }
    var links=root.querySelectorAll('.toc a, #mnav-auto a');
    var seen=new Set(), ordered=[];
    for(var j=0;j<links.length;j++){
      var h=links[j].getAttribute('href');
      if(h&&h.length>1&&h.charAt(0)==='#'){
        try{
          var el0=root.querySelector('[id="'+CSS.escape(h.slice(1))+'"]');
          if(el0&&!seen.has(el0)){ seen.add(el0); ordered.push(el0); }
        }catch(e){
          var el0b=document.getElementById(h.slice(1));
          if(el0b&&!seen.has(el0b)){ seen.add(el0b); ordered.push(el0b); }
        }
      }
    }
    ordered.sort(function(x,y){ return (x.compareDocumentPosition(y)&4)?-1:1; });
    var ticking=false;
    var spy=function(){
      ticking=false;
      var line=window.innerHeight*0.25, cur=null;
      for(var i=0;i<ordered.length;i++){
        var el=ordered[i];
        var d=el.closest ? el.closest('details') : null;
        if(d&&d!==el&&!d.open) continue;
        var r=el.getBoundingClientRect();
        if(!r.height) continue;
        if(r.top<=line) cur=el;
      }
      var id=cur?'#'+cur.id:null;
      for(var k=0;k<links.length;k++){
        var on=id!==null&&links[k].getAttribute('href')===id;
        links[k].classList.toggle('active',on);
        if(on) links[k].setAttribute('aria-current','true'); else links[k].removeAttribute('aria-current');
      }
    };
    var schedule=function(){ if(!ticking){ ticking=true; requestAnimationFrame(spy); } };
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule, {passive:true});
    root.addEventListener('toggle', schedule, true);
    spy();
    function anchor(hash){
      var id=hash.slice(1);
      try{ id=decodeURIComponent(id); }catch(err){}
      var el=document.getElementById(id);
      return el&&root.contains(el)?el:null;
    }
    function reveal(el,jump){
      var p=el;
      while(p&&p!==root){
        if(p.tagName==='DETAILS'&&!p.open) p.open=true;
        p=p.parentElement;
      }
      var target=el.tagName==='DETAILS'?(el.querySelector(':scope > summary')||el):el;
      if(target===el&&!el.hasAttribute('tabindex')&&el.tabIndex<0) el.setAttribute('tabindex','-1');
      try{ target.focus({preventScroll:true}); }catch(err){}
      if(jump) requestAnimationFrame(function(){
        try{ el.scrollIntoView({behavior:prefersReducedMotion()?'auto':'smooth',block:'start'}); }
        catch(err){ el.scrollIntoView(); }
      });
    }
    root.addEventListener('click',function(e){
      if(e.defaultPrevented||e.button!==0||e.altKey||e.shiftKey||e.metaKey||e.ctrlKey) return;
      var a=e.target.closest('a[href^="#"]');
      if(!a||a.hasAttribute('download')||a.hasAttribute('target')) return;
      var hash=a.getAttribute('href'),el=anchor(hash);
      if(!el) return;
      if(anchor(location.hash)!==el){
        try{ history.pushState({naSection:el.id},'',hash); }catch(err){ return; }
      }
      e.preventDefault();
      reveal(el,true);
    });
    window.addEventListener('popstate',function(){
      var el=anchor(location.hash);
      if(!el) return;
      reveal(el,false);
      requestAnimationFrame(function(){
        if(anchor(location.hash)!==el) return;
        var rect=el.getBoundingClientRect();
        if(rect.bottom<=0||rect.top>=innerHeight) el.scrollIntoView({block:'start',behavior:'instant'});
      });
    });
  }

  function initToggles(root){
    var toggleSelector='a[data-guide-toggle],a[data-referencias-toggle],a[data-anexo-toggle],a[data-anexo-prop-toggle],a[data-anexo-nfb-toggle],a[data-glosario-toggle]';
    var toggleLinks=root.querySelectorAll(toggleSelector);
    var detailsByControl=new Map();
    var resolveDetails=function(idOrHref){
      if(!idOrHref || idOrHref.charAt(0)!=='#' || idOrHref.length<2) return null;
      var id=idOrHref.slice(1);
      var target=null;
      try{ target=root.querySelector('[id="'+CSS.escape(id)+'"]'); }catch(e){ target=document.getElementById(id); }
      if(!target) return null;
      if(target.tagName==='DETAILS') return target;
      var p=target.parentElement;
      while(p && p!==root){
        if(p.tagName==='DETAILS') return p;
        p=p.parentElement;
      }
      return null;
    };
    for(var t=0;t<toggleLinks.length;t++){
      var linkEl=toggleLinks[t];
      var ctrlId=linkEl.getAttribute('aria-controls') || linkEl.getAttribute('data-anexo-toggle') || linkEl.getAttribute('data-guide-toggle') || linkEl.getAttribute('data-referencias-toggle');
      var hrefAttr=linkEl.getAttribute('href');
      var detEl=null;
      if(ctrlId) detEl=resolveDetails('#'+ctrlId);
      if(!detEl) detEl=resolveDetails(hrefAttr);
      if(!detEl) continue;
      if(!detailsByControl.has(detEl)){
        detailsByControl.set(detEl,[]);
        (function(det){
          det.addEventListener('toggle', function(){
            var as=detailsByControl.get(det)||[];
            for(var i=0;i<as.length;i++){
              as[i].classList.toggle('open', det.open);
              as[i].setAttribute('aria-expanded', String(det.open));
            }
          });
        })(detEl);
      }
      detailsByControl.get(detEl).push(linkEl);
    }
    requestAnimationFrame(function(){
      detailsByControl.forEach(function(links,det){
        for(var i=0;i<links.length;i++){
          links[i].classList.toggle('open', det.open);
          links[i].setAttribute('aria-expanded', String(det.open));
        }
      });
    });
  }

  function initToTop(root){
    var toTop=root.querySelector('#p52-to-top'); if(!toTop) return;
    var ticking=false;
    var update=function(){
      var y=window.scrollY||document.documentElement.scrollTop;
      toTop.classList.toggle('visible', y>600);
      ticking=false;
    };
    window.addEventListener('scroll', function(){
      if(!ticking){ requestAnimationFrame(update); ticking=true; }
    }, {passive:true});
    update();
    toTop.addEventListener('click', function(){
      if(prefersReducedMotion()) window.scrollTo(0,0);
      else try{ window.scrollTo({top:0, behavior:'smooth'});}catch(e){ window.scrollTo(0,0);}
    });
  }

  // Una sola leyenda. El estado móvil nunca sustituye la preferencia del escritorio.
  function initAdaptiveLegend(root){
    var box=root.querySelector('#p52-legend'), nav=root.querySelector('#mnav-auto');
    if(!box) return;
    if(!nav) return initLegend(root);
    var home=document.createComment('p52-legend'), key='nauscopio-p52-legend-open';
    box.before(home);
    var mq=matchMedia('(max-width: 900px)'), narrow, mobile=false, wide=null, expected;
    try{ wide=localStorage.getItem(key); }catch(e){}
    function arrange(){
      var active=document.activeElement, inside=box.contains(active);
      if(narrow!==mq.matches){
        narrow=mq.matches;
        (narrow?nav:home).after(box);
        box.classList.toggle('p52-inline-legend',narrow);
      }
      expected=narrow?mobile:(wide===null?window.innerHeight>=900:wide==='1');
      if(box.open!==expected) box.open=expected;
      if(inside && (!expected || active!==document.activeElement)){
        (expected?active:box.querySelector('summary')).focus({preventScroll:true});
      }
    }
    arrange();
    box.addEventListener('toggle',function(){
      if(box.open===expected) return;
      expected=box.open;
      if(narrow) mobile=expected;
      else{
        wide=expected?'1':'0';
        try{ localStorage.setItem(key,wide); }catch(e){}
      }
    });
    window.addEventListener('resize',arrange,{passive:true});
    if(mq.addEventListener) mq.addEventListener('change',arrange);
    else mq.addListener(arrange);
  }

  function initScrollAccess(root){
    var selector='.legend-body, .diag pre, .table-wrap';
    var labels={
      es:['Leyenda','Tabla','Ejemplo','Usa las flechas del teclado para desplazarte.'],
      en:['Legend','Table','Example','Use the arrow keys to scroll.'],
      ca:['Llegenda','Taula','Exemple','Fes servir les fletxes del teclat per desplaçar-te.'],
      de:['Legende','Tabelle','Beispiel','Mit den Pfeiltasten scrollen.']
    };
    var words=labels[getLang(root)] || labels.es;
    var hint=document.createElement('span');
    hint.hidden=true;
    hint.id='p52-scroll-hint';
    while(document.getElementById(hint.id)) hint.id+='-1';
    hint.textContent=words[3];
    root.appendChild(hint);
    var initial=new WeakMap(), tracked=new Set(), frame=0;
    var ro=window.ResizeObserver?new ResizeObserver(schedule):null;
    function schedule(){
      if(!frame) frame=requestAnimationFrame(refresh);
    }
    function text(el){ return el?el.textContent.replace(/\s+/g,' ').trim():''; }
    function label(el,number){
      if(el.matches('.legend-body')) return text(el.closest('details').querySelector('summary')) || words[0];
      var table=el.matches('.table-wrap');
      var desc=table?text(el.querySelector('caption')):el.getAttribute('data-download-name');
      var section=el.closest('.p52-card,details,section,article');
      if(!desc && section) desc=text(section.querySelector('summary,h2,h3,h4'));
      var prefix=table?words[1]:words[2];
      return prefix+' '+number+(desc?' · '+desc.slice(0,125):'');
    }
    function attr(el,k,v){
      if(el.getAttribute(k)===v) return;
      if(v===null) el.removeAttribute(k);
      else el.setAttribute(k,v);
    }
    function over(el){
      if(el.closest('details:not([open]),[hidden],[inert]') || !el.clientHeight || !el.clientWidth) return false;
      var s=getComputedStyle(el), scroll=/^(auto|scroll|overlay)$/;
      return s.visibility==='visible' &&
        ((scroll.test(s.overflowX) && el.scrollWidth>el.clientWidth) ||
         (scroll.test(s.overflowY) && el.scrollHeight>el.clientHeight));
    }
    function refresh(){
      frame=0;
      var watch=new Set(), rows=[], tables=0, examples=0;
      root.querySelectorAll(selector).forEach(function(el){
        if(!initial.has(el)){
          if(el.hasAttribute('tabindex') && el.tabIndex!==0) return;
          initial.set(el,{role:el.getAttribute('role'),name:el.getAttribute('aria-label'),
            desc:el.getAttribute('aria-describedby')});
        }
        watch.add(el);
        if(el.matches('.table-wrap')) el.querySelectorAll('table').forEach(function(t){watch.add(t);});
        var num=el.matches('.table-wrap')?++tables:el.matches('pre')?++examples:0;
        rows.push([el,over(el),num]);
      });
      if(ro){
        tracked.forEach(function(el){if(!watch.has(el)) ro.unobserve(el);});
        watch.forEach(function(el){if(!tracked.has(el)) ro.observe(el);});
        tracked=watch;
      }
      rows.forEach(function(row){
        var el=row[0], on=row[1], orig=initial.get(el);
        attr(el,'tabindex',on?'0':null);
        attr(el,'data-p52-scroll',on?'':null);
        if(!orig.role) attr(el,'role',on?(el.matches('.legend-body')?'region':'group'):null);
        if(!orig.name) attr(el,'aria-label',on && !el.hasAttribute('aria-labelledby')?label(el,row[2]):null);
        attr(el,'aria-describedby',on?((orig.desc?orig.desc+' ':'')+hint.id):orig.desc);
      });
    }
    refresh();
    root.addEventListener('toggle',schedule,true);
    window.addEventListener('resize',schedule,{passive:true});
    window.addEventListener('pageshow',schedule);
    root.addEventListener('load',schedule,true);
    if(document.fonts){
      document.fonts.ready.then(schedule);
      if(document.fonts.addEventListener) document.fonts.addEventListener('loadingdone',schedule);
    }
    new MutationObserver(function(records){
      if(records.some(function(m){
        return m.type!=='attributes' || m.target.matches(selector) ||
          m.target.closest(selector) || m.target.querySelector(selector);
      })) schedule();
    }).observe(root,{subtree:true,childList:true,characterData:true,attributes:true,
      attributeFilter:['class','hidden','open','inert','aria-expanded','aria-selected']});
  }

  function initLegend(root){
    var legend=root.querySelector('#p52-legend'); if(!legend) return;
    var KEY='nauscopio-p52-legend-open';
    var read=function(){ try{ return localStorage.getItem(KEY);}catch(e){ return null;}};
    var write=function(v){ try{ localStorage.setItem(KEY,v);}catch(e){}};
    var set=function(open){ legend.open=open;};
    var s0=read();
    set(s0===null?window.innerHeight>=900:s0==='1');
    var suppress=false;
    legend.addEventListener('toggle', function(){
      if(suppress){ suppress=false; return; }
      write(legend.open?'1':'0');
    });
    window.addEventListener('resize', function(){
      if(read()!==null) return;
      var want=window.innerHeight>=900;
      if(legend.open!==want){ suppress=true; set(want); }
    }, {passive:true});
  }

  function initCalculators(root){
    var lang=getLang(root); var tr=i18n[lang]||i18n.es;
    var fmt=function(n,k){ var fixed=n.toFixed(k); return lang==='en'?fixed:fixed.replace('.',','); };
    var sg=function(n){ return (n>=0?'+':'\u2212')+fmt(Math.abs(n),2); };
    var esc=function(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };
    var fLabel=function(f){ return f===0?'0':sg(f).replace(/[.,]00$/,''); };
    function ensureSPL(){
      var out=root.querySelector('#c-out'); if(!out) return null;
      if(root.querySelector('#c-sens')) return out;
      var card=out.closest('.calc-card')||document.createElement('div');
      if(!card.classList.contains('calc-card')){
        card.className='calc-card';
        out.parentNode.insertBefore(card,out); card.appendChild(out);
        var h=document.createElement('h4'); h.textContent=tr.calcSPLTitle;
        card.insertBefore(h,out);
      }
      var grid=card.querySelector('.calc-grid');
      if(!grid){ grid=document.createElement('div'); grid.className='calc-grid'; card.insertBefore(grid,out); }
      grid.innerHTML=''+
        '<div class="calc-row"><label for="c-sens">'+tr.sens+'</label><input id="c-sens" type="range" min="80" max="100" step="0.1" value="89.0" /><span class="calc-val" id="c-sens-val"></span></div>'+
        '<div class="calc-row"><label for="c-dist">'+tr.dist+'</label><input id="c-dist" type="range" min="1" max="6" step="0.1" value="3.0" /><span class="calc-val" id="c-dist-val"></span></div>'+
        '<div class="calc-row"><label for="c-spl">'+tr.spl+'</label><input id="c-spl" type="range" min="80" max="110" step="1" value="95" /><span class="calc-val" id="c-spl-val"></span></div>'+
        '<div class="calc-row"><label for="c-gain">'+tr.gain+'</label><select id="c-gain"><option value="0">'+tr.gainOpts[0]+'</option><option value="3" selected>'+tr.gainOpts[1]+'</option><option value="6">'+tr.gainOpts[2]+'</option><option value="8">'+tr.gainOpts[3]+'</option></select></div>';
      if(!out.getAttribute('data-refs')) out.setAttribute('data-refs','[]');
      if(!out.getAttribute('data-factors')) out.setAttribute('data-factors','0,3,6');
      var live=root.querySelector('#c-out-live');
      if(!live){
        live=document.createElement('div');
        live.id='c-out-live'; live.className='sr-only';
        live.setAttribute('aria-live','polite');
        card.appendChild(live);
      }
      return out;
    }
    function ensureZout(){
      var out=root.querySelector('#z-out'); if(!out) return null;
      if(root.querySelector('#z-zout')) return out;
      var card=out.closest('.calc-card')||document.createElement('div');
      if(!card.classList.contains('calc-card')){
        card.className='calc-card';
        out.parentNode.insertBefore(card,out); card.appendChild(out);
        var h=document.createElement('h4'); h.textContent=tr.zoutTitle;
        card.insertBefore(h,out);
      }
      var grid=card.querySelector('.calc-grid');
      if(!grid){ grid=document.createElement('div'); grid.className='calc-grid'; card.insertBefore(grid,out); }
      grid.innerHTML=''+
        '<div class="calc-row"><label for="z-zout">'+tr.zout+'</label><input id="z-zout" type="range" min="0.1" max="5" step="0.1" value="2.0" /><span class="calc-val" id="z-zout-val"></span></div>'+
        '<div class="calc-row"><label for="z-zmin">'+tr.zmin+'</label><input id="z-zmin" type="range" min="2" max="10" step="0.1" value="4.9" /><span class="calc-val" id="z-zmin-val"></span></div>'+
        '<div class="calc-row"><label for="z-znom">'+tr.znom+'</label><input id="z-znom" type="range" min="2" max="16" step="0.1" value="6.0" /><span class="calc-val" id="z-znom-val"></span></div>';
      var live=root.querySelector('#z-out-live');
      if(!live){
        live=document.createElement('div');
        live.id='z-out-live'; live.className='sr-only';
        live.setAttribute('aria-live','polite');
        card.appendChild(live);
      }
      return out;
    }
    ensureSPL(); ensureZout();
    (function(){
      var sens=root.querySelector('#c-sens'), dist=root.querySelector('#c-dist');
      var spl=root.querySelector('#c-spl'), gain=root.querySelector('#c-gain'), load=root.querySelector('#c-load');
      var sensVal=root.querySelector('#c-sens-val'), distVal=root.querySelector('#c-dist-val'), splVal=root.querySelector('#c-spl-val');
      var out=root.querySelector('#c-out'), live=root.querySelector('#c-out-live');
      if(!sens||!dist||!spl||!gain||!out) return;
      var refs=[], factors=[3,6], last=0;
      try{ refs=JSON.parse(out.getAttribute('data-refs')||'[]'); }catch(e){ refs=[]; }
      (out.getAttribute('data-factors')||'3,6').split(',').forEach(function(f,i){ var v=parseFloat(f); if(!isNaN(v)) factors[i]=v; });
      factors=factors.filter(function(v){ return !isNaN(v); });
      var render=function(){
        var S=parseFloat(sens.value), D=parseFloat(dist.value), L=parseFloat(spl.value), G=parseFloat(gain.value)||0;
        if(sensVal) sensVal.textContent=fmt(S,1)+' dB/W/m';
        if(distVal) distVal.textContent=fmt(D,1)+' m';
        if(splVal) splVal.textContent=L.toFixed(0)+' dB';
        var spl1w=S-20*Math.log10(D);
        last=Math.pow(10,(L-spl1w-G)/10);
        var html='<span class="co-head">'+tr.scenario+'</span>'+
          '<span class="co-line">'+tr.spl1w+' <b>'+fmt(D,2)+' m</b>: <b>'+fmt(spl1w,2)+' dB</b></span>'+
          '<span class="co-line">'+tr.splTarget+': <b>'+L.toFixed(0)+' dB</b> - '+tr.factor+': <b>'+fLabel(G)+' dB</b> - '+tr.power+': <b>'+fmt(last,2)+' W</b> '+tr.perChannel+'</span>';
        if(refs.length){
          var selectedLoad=load ? Number(load.value) : NaN;
          var comparable=refs.filter(function(r){ return (Number(r.z)===4 || Number(r.z)===8) && Number(r.z)===selectedLoad && Number(r.p)>0; });
          if(comparable.length){
            html+='<span class="co-sep"></span><span class="co-head">'+tr.fixedCompare+'</span>';
            factors.forEach(function(f){
              var p=Math.pow(10,(L-spl1w-f)/10);
              var cls=f===0?' co-factor-0':'';
              html+='<span class="co-line'+cls+'"><b>'+tr.reference+' '+fLabel(f)+' dB</b>:</span>';
              comparable.forEach(function(r){ html+='<span class="co-line">  - '+esc(r.n)+': <b>'+sg(10*Math.log10(r.p/p))+' dB</b></span>'; });
            });
            html+='<span class="co-line" style="color:var(--p52-muted2);font-size:11.5px;margin-top:6px">'+tr.marginsNote+' '+(lang==='en'?'Only matching 4/8 ohm loads are compared; test conditions differ.':lang==='de'?'Nur passende 4/8-Ohm-Lasten werden verglichen; Messbedingungen unterscheiden sich.':lang==='ca'?'Només es comparen càrregues coincidents de 4 o 8 ohms; les condicions d\'assaig poden diferir.':'Solo se comparan cargas coincidentes de 4 u 8 ohm; las condiciones de ensayo pueden diferir.')+'</span>';
          }
        }
        out.innerHTML=html;
      };
      var announce=function(){ if(live) live.textContent=tr.liveSPL(spl.value, gain.value, fmt(last,1)); };
      [sens, dist, spl, gain].concat(load?[load]:[]).forEach(function(el){
        el.addEventListener('input', render);
        el.addEventListener('change', function(){ render(); announce(); });
      });
      render();
    })();
    (function(){
      var zout=root.querySelector('#z-zout'), zmin=root.querySelector('#z-zmin'), znom=root.querySelector('#z-znom');
      var zo=root.querySelector('#z-out'), zlive=root.querySelector('#z-out-live');
      if(!zout||!zmin||!znom||!zo) return;
      var zoutVal=root.querySelector('#z-zout-val'), zminVal=root.querySelector('#z-zmin-val'), znomVal=root.querySelector('#z-znom-val');
      var lastDelta=0, lastDf=0, adjustedNominal=false;
      var nominalNotice={es:'Si Znom queda por debajo de Zmin, la calculadora lo iguala a Zmin.', en:'If Znom falls below Zmin, the calculator raises it to Zmin.', de:'Liegt Znom unter Zmin, wird es auf Zmin angehoben.', ca:'Si Znom queda per sota de Zmin, la calculadora l\'iguala a Zmin.'}[lang];
      var nominalAdjusted={es:'Impedancia nominal ajustada a ', en:'Nominal impedance adjusted to ', de:'Nennimpedanz angehoben auf ', ca:'Impedància nominal ajustada a '}[lang];
      var renderZ=function(){
        var zm=parseFloat(zmin.value), zn=parseFloat(znom.value);
        if(zm>zn){ znom.value=zm; zn=parseFloat(znom.value); adjustedNominal=true; }
        var z=parseFloat(zout.value);
        if(zoutVal) zoutVal.textContent=fmt(z,1)+' \u03a9';
        if(zminVal) zminVal.textContent=fmt(zm,1)+' \u03a9';
        if(znomVal) znomVal.textContent=fmt(zn,1)+' \u03a9';
        var aMin=20*Math.log10(zm/(zm+z)), aNom=20*Math.log10(zn/(zn+z));
        var delta=aMin-aNom; lastDelta=Math.abs(delta); lastDf=zn/z;
        zo.innerHTML='<span class="co-line">'+tr.attZmin+' ('+fmt(zm,1)+' \u03a9): <b>'+sg(aMin)+' dB</b></span>'+
          '<span class="co-line">'+tr.attZnom+' ('+fmt(zn,1)+' \u03a9): <b>'+sg(aNom)+' dB</b></span>'+
          '<span class="co-line">'+tr.varLevel+': <b>'+fmt(Math.abs(delta),2)+' dB</b></span>'+
          '<span class="co-sep"></span>'+
          '<span class="co-line">DF @Znom: <b>'+fmt(zn/z,1)+'</b> - DF @8 \u03a9: <b>'+fmt(8/z,1)+'</b></span>'+
          '<span class="co-line">'+nominalNotice+'</span>';
      };
      var announceZ=function(){
        var adjustment=adjustedNominal ? nominalAdjusted+fmt(parseFloat(znom.value),1)+' Ω. ' : '';
        if(zlive) zlive.textContent=adjustment+tr.liveZ(fmt(lastDelta,2), fmt(lastDf,1));
        adjustedNominal=false;
      };
      [zout, zmin, znom].forEach(function(el){
        el.addEventListener('input', renderZ);
        el.addEventListener('change', function(){ renderZ(); announceZ(); });
      });
      renderZ();
      adjustedNominal=false;
    })();
  }

  function initLightbox(root){
    var lang=getLang(root); var tr=i18n[lang]||i18n.es;
    var allImgs=root.querySelectorAll('img');
    var imgs=Array.prototype.filter.call(allImgs, function(img){
      if(img.closest('[data-no-lightbox]')) return false;
      if(img.closest('a.ma-photo-zoom')) return false;
      if(img.classList.contains('no-lightbox') || img.classList.contains('no-zoom')) return false;
      var fig=img.closest('.figure, .exec-img, .x-img');
      if(fig){
        if(fig.dataset.provisional!==undefined) return false;
        if(fig.classList.contains('provisional') || fig.classList.contains('pending') || fig.classList.contains('figure-pending') || fig.classList.contains('is-provisional')) return false;
        var capEl=fig.querySelector('.figure-caption, .x-cap, .cap, figcaption');
        var capText=capEl ? capEl.textContent.toLowerCase() : '';
        if(capText.indexOf('figura pendiente')!==-1 || capText.indexOf('pendiente de imagen')!==-1 || capText.indexOf('fuente prevista')!==-1 || capText.indexOf('marcador')!==-1) return false;
        var src=(img.getAttribute('src')||'').toLowerCase();
        if(src.indexOf('logo')!==-1 && (src.indexOf('nauscopio')!==-1 || src.indexOf('placeholder')!==-1)) return false;
        if(fig.querySelector('[data-provisional]')) return false;
      }
      var link=img.closest('a');
      if(link){
        var href=(link.getAttribute('href')||'').trim();
        if(href==='#' || href==='' || href.charAt(0)==='#') return false;
        // Do not hijack navigation to pages, PDFs or other non-image resources.
        // An explicit data-full URL remains an opt-in for linked thumbnails.
        if(!img.dataset.full && !/\.(?:jpe?g|png|webp|avif|gif)(?:[?#]|$)/i.test(href)) return false;
      }
      return !!(fig || img.classList.contains('zoomable'));
    });
    if(!imgs.length) return;
    var lb=document.createElement('div');
    lb.className='nauscopio-p52-lightbox';
    lb.setAttribute('role','dialog');
    lb.setAttribute('aria-modal','true');
    lb.setAttribute('aria-label', tr.enlarged);
    lb.innerHTML='<button type="button" class="lb-close" aria-label="'+tr.close+'">&times;</button><img alt=""><span class="lb-cap" hidden></span>';
    document.body.appendChild(lb);
    var lbImg=lb.querySelector('img');
    lbImg.addEventListener('error',function(){ lbCap.textContent=(lang==='en'?'Image could not be loaded.':lang==='de'?'Bild konnte nicht geladen werden.':lang==='ca'?'No s\'ha pogut carregar la imatge.':'No se ha podido cargar la imagen.'); lbCap.hidden=false; });
    var lbCap=lb.querySelector('.lb-cap');
    var lbClose=lb.querySelector('.lb-close');
    var lastFocus=null; var scrollCompensated=false; var previousOverflow='', previousPadding='';
    var captionFor=function(img){
      var fig=img.closest('.figure, .x-img, .exec-img');
      if(!fig) return '';
      var cap=fig.querySelector('.figure-caption, .x-cap, .cap, figcaption');
      return cap ? cap.textContent.trim() : '';
    };
    var lockScroll=function(){
      var sw=window.innerWidth-document.documentElement.clientWidth;
      previousOverflow=document.documentElement.style.overflow;
      previousPadding=document.documentElement.style.paddingRight;
      document.documentElement.style.overflow='hidden';
      if(sw>0){ document.documentElement.style.paddingRight=sw+'px'; scrollCompensated=true; }
    };
    var unlockScroll=function(){
      document.documentElement.style.overflow=previousOverflow;
      if(scrollCompensated){ document.documentElement.style.paddingRight=previousPadding; scrollCompensated=false; }
    };
    var open=function(src,alt,cap){
      lbImg.src=src; lbImg.alt=alt||'';
      if(cap){ lbCap.textContent=cap; lbCap.hidden=false; }
      else{ lbCap.textContent=''; lbCap.hidden=true; }
      lockScroll();
      lb.classList.add('open');
      lastFocus=document.activeElement;
      try{ lbClose.focus(); }catch(e){}
    };
    var close=function(){
      lb.classList.remove('open');
      lbImg.removeAttribute('src');
      unlockScroll();
      if(lastFocus&&lastFocus.focus){ try{ lastFocus.focus(); }catch(e){} }
    };
    imgs.forEach(function(img){
      img.classList.add('zoomable');
      var link=img.closest('a');
      var trigger=function(e){
        e.preventDefault(); e.stopPropagation();
        var isImgLink=link && /\.(jpe?g|png|webp|avif|gif)(\?|$)/i.test(link.href);
        var src=img.dataset.full || (isImgLink ? link.href : null) || img.currentSrc || img.src;
        open(src, img.alt, captionFor(img));
      };
      if(link){
        link.addEventListener('click', trigger);
      } else {
        if(!img.hasAttribute('tabindex')) img.setAttribute('tabindex','0');
        img.setAttribute('role','button');
        img.addEventListener('click', trigger);
        img.addEventListener('keydown', function(e){
          if(e.key==='Enter'||e.key===' '||e.key==='Spacebar') trigger(e);
        });
      }
    });
    lbClose.addEventListener('click', close);
    lb.addEventListener('click', function(e){ if(e.target===lb) close(); });
    document.addEventListener('keydown', function(e){
      if(!lb.classList.contains('open')) return;
      if(e.key==='Escape') close();
      else if(e.key==='Tab'){ e.preventDefault(); try{ lbClose.focus(); }catch(err){} }
    });
  }

  function initResponsiveTables(root){
    var tables=root.querySelectorAll('.table-wrap.responsive-cards table');
    for(var i=0;i<tables.length;i++){
      var table=tables[i];
      var headRows=table.querySelectorAll('thead tr');
      if(!headRows.length) continue;
      var headCells=headRows[headRows.length-1].children;
      var headers=[];
      for(var h=0;h<headCells.length;h++){
        var txt=(headCells[h].textContent||'').replace(/\s+/g,' ').trim();
        var span=headCells[h].colSpan||1;
        for(var s=0;s<span;s++) headers.push(txt);
      }
      if(!headers.length) continue;
      var bodyRows=table.querySelectorAll('tbody tr');
      for(var r=0;r<bodyRows.length;r++){
        var cells=bodyRows[r].children;
        var col=0;
        for(var c=0;c<cells.length;c++){
          var cell=cells[c];
          var cspan=cell.colSpan||1;
          if(cell.tagName==='TD' && cspan===1 && !cell.getAttribute('data-label') && headers[col]){
            cell.setAttribute('data-label', headers[col]);
          }
          col+=cspan;
        }
      }
    }
  }

  function initPrint(root){
    window.addEventListener('beforeprint', function(){
      var dts=root.querySelectorAll('details:not(.legend)');
      for(var q=0;q<dts.length;q++){ dts[q].dataset.wasOpen=dts[q].open?'1':'0'; dts[q].open=true; }
    });
    window.addEventListener('afterprint', function(){
      var dts=root.querySelectorAll('details:not(.legend)');
      for(var r=0;r<dts.length;r++) if(dts[r].dataset.wasOpen==='0') dts[r].open=false;
    });
  }

  function initSkipLink(root){
    if(root.querySelector('.p52-skip-link, .skip-link')) return;
    var target=root.querySelector('main, [role="main"], .main, h1');
    if(!target) return;
    if(!target.id) target.id='p52-main-content';
    if(!target.hasAttribute('tabindex')) target.setAttribute('tabindex','-1');
    var tr=i18n[getLang(root)]||i18n.es;
    var a=document.createElement('a');
    a.className='p52-skip-link';
    a.href='#'+target.id;
    a.textContent=tr.skip;
    root.insertBefore(a, root.firstChild);
  }

  function initBreadcrumbsAndReadTime(root){
    if(root.querySelector('.p52-meta-bar')) return;
    var path=(location.pathname||'').toLowerCase();
    if(/\/p\/(?:portada|front-page|indice-|index-|sobre-maty|about-maty|kiosko)/.test(path)) return;
    var lang=getLang(root); var tr=i18n[lang]||i18n.es;
    var isEs=(lang==='es'||lang==='ca');
    var homeUrl=isEs?'https://nauscopio.blogspot.com/p/portada.html':'https://nauscopio.blogspot.com/p/front-page.html';
    var histEs='https://nauscopio.blogspot.com/p/indice-de-historia-y-economia.html';
    var histEn='https://nauscopio.blogspot.com/p/index-history-and-economy.html';
    var bodyClasses=document.body && document.body.classList;
    var isHist=(bodyClasses && (bodyClasses.contains('historia') || bodyClasses.contains('economy-page'))) ||
      /historia|economia|economy|nazi|tarragona|pension/i.test(path);
    // Las vistas previas de Blogger no llevan el slug ni la clase de la página publicada.
    var route=document.querySelector('script#et-ruta[type="application/ld+json"]');
    if(!isHist && route){
      try{
        var trail=JSON.parse(route.textContent);
        isHist=trail && trail['@type']==='BreadcrumbList' && Array.isArray(trail.itemListElement) &&
          trail.itemListElement.some(function(step){
            return step && (step.position===2 || step.position==='2') &&
              (step.item===histEs || step.item===histEn);
          });
      }catch(err){ /* Si el JSON no es válido, se conserva la clasificación anterior. */ }
    }
    var idxUrl=isHist ? (isEs?histEs:histEn) : (isEs?'https://nauscopio.blogspot.com/p/indice-informes-tecnicos.html':'https://nauscopio.blogspot.com/p/index-of-audio-technical-reports.html');
    var idxName=isHist?tr.histIdx:tr.audioIdx;
    var h1=root.querySelector('h1');
    var anchor=root.querySelector('.header')||h1;
    if(!anchor||!anchor.parentNode) return;
    var title=(h1&&h1.textContent.trim())||document.title.replace(/^Nauscopio Scipiorum:\s*/i,'').trim();
    var bar=document.createElement('div');
    bar.className='p52-meta-bar';
    var nav=document.createElement('nav');
    nav.className='p52-breadcrumb';
    nav.setAttribute('aria-label', tr.breadcrumbAria);
    var mkLink=function(href,txt){ var a=document.createElement('a'); a.href=href; a.textContent=txt; return a; };
    var mkSep=function(){ var s=document.createElement('span'); s.className='p52-breadcrumb-sep'; s.setAttribute('aria-hidden','true'); s.textContent='\u203A'; return s; };
    var cur=document.createElement('span'); cur.className='p52-breadcrumb-cur'; cur.setAttribute('aria-current','page'); cur.textContent=title;
    nav.appendChild(mkLink(homeUrl, tr.home));
    nav.appendChild(mkSep());
    nav.appendChild(mkLink(idxUrl, idxName));
    nav.appendChild(mkSep());
    nav.appendChild(cur);
    bar.appendChild(nav);
    var candidates=root.querySelectorAll('main, [role="main"], .main, article');
    var bestWords=0;
    for(var c=0;c<candidates.length;c++){
      var ct=(candidates[c].innerText||candidates[c].textContent||'').trim();
      var cw=ct?ct.split(/\s+/).length:0;
      if(cw>bestWords) bestWords=cw;
    }
    if(bestWords<200){
      var rtTxt=(root.innerText||root.textContent||'').trim();
      bestWords=rtTxt?rtTxt.split(/\s+/).length:0;
    }
    if(bestWords>=150){
      var mins=Math.max(1, Math.round(bestWords/220));
      var rt=document.createElement('span');
      rt.className='p52-readtime';
      rt.textContent=tr.readTime(mins);
      bar.appendChild(rt);
    }
    anchor.parentNode.insertBefore(bar, anchor);
    var hasBreadcrumbLD=false;
    var lds=document.querySelectorAll('script[type="application/ld+json"]');
    for(var i=0;i<lds.length;i++){
      if((lds[i].textContent||'').indexOf('BreadcrumbList')!==-1){ hasBreadcrumbLD=true; break; }
    }
    if(!hasBreadcrumbLD){
      var ld=document.createElement('script');
      ld.type='application/ld+json';
      ld.text=JSON.stringify({
        '@context':'https://schema.org',
        '@type':'BreadcrumbList',
        itemListElement:[
          { '@type':'ListItem', position:1, name:tr.home, item:homeUrl },
          { '@type':'ListItem', position:2, name:idxName, item:idxUrl },
          { '@type':'ListItem', position:3, name:title, item:location.href.split('#')[0] }
        ]
      });
      document.head.appendChild(ld);
    }
  }

  function init(){
    var root=document.getElementById(REPORT_ID);
    if(!root||root.dataset.p52init) return;
    root.dataset.p52init='1';
    initSkipLink(root);
    initBreadcrumbsAndReadTime(root);
    initTheme(root);
    initTOC(root);
    initToggles(root);
    initToTop(root);
    // Accesibilidad común. El diseño de la barra superior se decide en el tema.
    root.setAttribute('data-p52-access','8.3');
    initAdaptiveLegend(root);
    initCalculators(root);
    initLightbox(root);
    initResponsiveTables(root);
    initScrollAccess(root);
    initPrint(root);
    // hash -> abrir anexo si viene con #anexo
    if(location.hash){
      try{
        var rawHash=location.hash.slice(1);
        var hashId=rawHash;
        try{ hashId=decodeURIComponent(rawHash); }catch(err){}
        var t=document.getElementById(hashId);
        var d=t ? (t.tagName==='DETAILS'?t:t.closest('details')) : null;
        if(d) d.open=true;
      }catch(e){}
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
