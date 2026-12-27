"""Prueba de regresión de Nauscopio. Python 3.10+ y Playwright.
python -m pip install playwright
python -m playwright install chromium firefox webkit
python report-accessibility-v8.2.py --browser chromium [URL ...]
Opcional --axe ruta/a/axe.min.js para comprobar scrollable-region-focusable.
"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

DEFAULT = ['https://nauscopio.blogspot.com/p/' + slug + '.html' for slug in (
    'portada','front-page','indice-informes-tecnicos','index-of-audio-technical-reports',
    'indice-de-historia-y-economia','index-history-and-economy','sobre-maty','about-maty',
    'tarragona-y-camp-de-tarragona-dos','tarragona-i-el-camp-de-tarragona-pib',
    'klangton-grand-diamond-2-wege',
    'magnat-ma-900-amplificador-hibrido-con', 'magnat-ma-900-hybrid-amplifier-with-jj',
    'audio-digital-transmision-dac-y-ruido', 'digital-audio-data-transmission-clocks',
    'antigravity-proyecto-nauscopio-eso', 'configuracion-antigravity-nauscopio',
    'antigravity-nauscopio-project-eso-en', 'configuracion-antigravity-nauscopio-en')]
CHECK = r"""() => {
 const root=document.querySelector('#p52-report[data-p52-access]');
 if(!root || root.dataset.p52Access!=='8.2') throw Error('Motor de accesibilidad ausente');
 const bad=[], groups={legend:0,table:0,pre:0}, boxes=root.querySelectorAll('#p52-legend');
 const narrow=innerWidth<=900;
 if(boxes.length>1) bad.push('duplicate');
 if(boxes.length){
   const box=boxes[0];
   if(narrow ? box.previousElementSibling?.id!=='mnav-auto' : !box.closest('.aside,aside')) bad.push('location');
   if(!box.offsetWidth) bad.push('invisible legend');
   if(narrow && box.open && getComputedStyle(box.querySelector('.legend-body')).maxHeight!=='none') bad.push('height');
 }
 const els=root.querySelectorAll('.legend-body,.table-wrap,.diag pre');
 for(const [i,e] of els.entries()){
   const c=getComputedStyle(e), visible=e.clientWidth && e.clientHeight && c.visibility==='visible' &&
      !e.closest('[inert],[hidden],details:not([open])');
   const needed=!!visible && (['auto','scroll','overlay'].includes(c.overflowX) && e.scrollWidth>e.clientWidth ||
         ['auto','scroll','overlay'].includes(c.overflowY) && e.scrollHeight>e.clientHeight);
   if(needed !== (e.tabIndex===0)) bad.push([i,'tab',needed]);
   if(!needed) continue;
   groups[e.matches('pre')?'pre':e.matches('.legend-body')?'legend':'table']++;
   const named=e.getAttribute('aria-label')?.trim() || e.getAttribute('aria-labelledby')?.split(/\s+/).some(id=>document.getElementById(id)?.textContent.trim());
   if(!named || !e.getAttribute('role')) bad.push([i,'name']);
   const msg=document.getElementById((e.getAttribute('aria-describedby')||'').split(' ').pop());
   const lang=(root.lang||document.documentElement.lang).slice(0,2);
   const needle={es:'flechas',en:'arrow keys',ca:'fletxes',de:'Pfeiltasten'}[lang];
   if(!needle || !msg?.textContent.includes(needle)) bad.push([i,'hint']);
 }
 if(document.documentElement.scrollWidth>innerWidth+1) bad.push('page overflow');
 return {bad,groups,count:els.length,legends:boxes.length};
}"""
AXE = """async()=>{const r=await axe.run(document.querySelector('#p52-report'),
 {runOnly:{type:'rule',values:['scrollable-region-focusable']},resultTypes:['violations']});
 return {violations:r.violations.flatMap(v=>v.nodes.map(n=>n.target)),review:r.incomplete.map(i=>i.id)};}"""

def settle(page):
    page.evaluate('''async()=>{await document.fonts.ready;for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)}''')

def audit(page, axe=None, deep=True):
    page.wait_for_selector('#p52-report[data-p52-access]', timeout=15000)
    if axe:
        page.add_script_tag(content=axe)
    legend=page.locator('#p52-legend')
    results={}
    def grab(key, run=False):
        settle(page)
        data=page.evaluate(CHECK)
        if axe and run:
            data.update(page.evaluate(AXE))
        results[key]=data
        assert not data['bad'] and not data.get('violations'), (page.url,key,data)
    def expand():
        if legend.count() and not legend.evaluate('e=>e.open'):
            legend.locator('summary').first.click()
    grab('initial')
    if legend.count() and page.viewport_size['width']<=900:
        assert not legend.evaluate('e=>e.open'),page.url
    expand()
    grab('open',True)
    if deep:
        tech=page.locator('#ia-depth-toggle,#tm-depth-toggle,#ed-details')
        if tech.count():
            tech.first.click()
        theme=page.locator('#p52-theme-toggle')
        if theme.count(): theme.click()
        page.evaluate("document.querySelectorAll('#p52-report details').forEach(e=>e.open=true)")
        grab('expanded',True)
        page.set_viewport_size(dict(width=901,height=680))
        expand()
        grab('desktop')
        page.set_viewport_size(dict(width=320,height=700))
        grab('compact')
        page.set_viewport_size(dict(width=1440,height=1000))
        grab('wide')
    return results

getprev="""e=>{let l=[...document.querySelectorAll('a[href],button:not([disabled]),summary,select,input,[tabindex="0"]')].filter(a=>a.compareDocumentPosition(e)&4&&a.getClientRects().length&&getComputedStyle(a).visibility!='hidden'&&!a.closest('details:not([open]) > :not(summary)'));let a=l.at(-1);a.focus();return [a.tagName,a.innerText.slice(0,30),a===document.activeElement]}"""
stat="""e=>{let a=document.activeElement,s=getComputedStyle(e),r=e.getBoundingClientRect();return [a===e,a.tagName,a.id||a.className,a.innerText?.trim().slice(0,18),e.scrollLeft,e.scrollTop,s.outline,e.matches(':focus-visible'),e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,Math.round(r.top)]}"""
def key(t,sel,axis):
 el=t.locator(sel).first
 el.evaluate("e=>{e.scrollTop=e.scrollLeft=0;e.scrollIntoView({block:'center',behavior:'instant'})}")
 settle(t)
 prev=el.evaluate(getprev)
 t.keyboard.press('Tab')
 settle(t)
 a=el.evaluate(stat)
 assert a[0] and a[7] and 'solid' in a[6] and '3px' in a[6],(prev,a)
 t.keyboard.press('Arrow'+axis)
 t.wait_for_function('s=>document.querySelector(s).scrollTop+document.querySelector(s).scrollLeft>0',arg=sel,timeout=5000)
 c=el.evaluate(stat)
 t.keyboard.press('Tab')
 assert not el.evaluate('e=>e===document.activeElement')
 return (c[4],c[5],c[6])

def keyboard_sample(tab):
    selectors=[('#p52-legend .legend-body[data-p52-scroll]','Down'),
               ('#muestreo > .card > .table-wrap[data-p52-scroll]','Right'),
               ('#ia-evidencia-resultados > .diag > pre[data-p52-scroll]','Right')]
    for selector,axis in selectors:
        if tab.locator(selector).count():
            print(selector, key(tab,selector,axis))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('urls',nargs='*')
    parser.add_argument('--browser',choices=['chromium','firefox','webkit'],default='chromium')
    parser.add_argument('--axe',type=Path)
    opt=parser.parse_args()
    with sync_playwright() as pw:
        browser=getattr(pw,opt.browser).launch()
        for url in opt.urls or DEFAULT:
            for width in (1024,375):
                tab=browser.new_page(viewport=dict(width=width,height=680),has_touch=width<600,reduced_motion='reduce')
                tab.goto(url,wait_until='domcontentloaded')
                print(url,width,audit(tab,opt.axe.read_text() if opt.axe else None))
                tab.set_viewport_size(dict(width=width,height=680))
                settle(tab)
                keyboard_sample(tab)
                tab.close()
        browser.close()
