"""Nauscopio V9.0.147. Validación de publicación, rótulos, enlaces e historial.

Python 3.10+ y Playwright. Instalar Chromium y facilitar el JS de axe-core 4.14.1.
python report-navigation-v8.3.py --axe axe.min.js --interval 90
Solo lee páginas públicas. Dos rondas sin añadir parámetros para forzar la caché.
"""
import argparse
import hashlib
import re
import time
from pathlib import Path
from urllib.request import urlopen
from xml.etree import ElementTree
from playwright.sync_api import sync_playwright

SITE='https://nauscopio.blogspot.com/'
RULES=['label-content-name-mismatch','link-in-text-block','button-name','aria-valid-attr-value','link-name','image-alt','scrollable-region-focusable']
CHECK=r"""async rules=>{
 const root=document.querySelector('#p52-report')||document.querySelector('.post-body')||document.body;
 const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
 const labels=[...root.querySelectorAll('button[data-tm-svg][aria-label],button.barb-zoom,[data-slope],#sb-use-rt,.p52-topbar a[aria-label],.p52-topbar button[aria-label]')];
 const bad=labels.filter(e=>!clean(e.ariaLabel||e.getAttribute('aria-label')||'').includes(clean(e.textContent))).map(e=>e.outerHTML.slice(0,200));
 const crumbs=[...root.querySelectorAll('.p52-meta-bar a,.p52-topbar a')].filter(e=>getComputedStyle(e).textDecorationLine.includes('underline')).map(e=>e.id);
 const a=await axe.run(root,{runOnly:{type:'rule',values:rules}});
 const errors=[],review=[];
 for(const v of a.violations)for(const item of v.nodes){
  const el=document.querySelector(item.target[0]);
  const svg=el?.matches('svg a[transform]') && clean(el.getAttribute('aria-label')||'')===clean([...el.querySelectorAll('text')].map(e=>e.textContent).join(' '));
  const markers=el?.matches('a[data-tm-photo]') && el.querySelector('img[alt]') && el.getAttribute('aria-label') && el.querySelectorAll('.tm-n').length===10 && [...el.querySelectorAll('.tm-n')].every((x,i)=>x.getAttribute('aria-hidden')==='true'&&x.textContent.trim()===String(i+1));
  const documented=v.id==='label-content-name-mismatch'&&(svg||markers);
  (documented?review:errors).push([v.id,item.target[0]]);
 }
 return {bad,crumbs,errors,review,labels:labels.length}
}"""
def audit(tab,axe):
 tab.add_script_tag(content=axe)
 out=tab.evaluate(CHECK,RULES)
 assert not any(out[k] for k in ('bad','errors','crumbs')),out
 return out

def history_test(tab,a,b,folded,mobile):
 def follow(id):
  el=tab.locator('#p52-report a[href="#'+id+'"]:visible').first
  if mobile:el.tap()
  else:el.click()
  tab.wait_for_url(lambda url:url.endswith('#'+id))
 def check(id):
  tab.wait_for_function("""id=>{const el=document.getElementById(id),r=el.getBoundingClientRect();return location.hash==='#'+id&&(el===document.activeElement||el.contains(document.activeElement))&&r.top<innerHeight&&r.bottom>0}""",arg=id)
 follow(a);follow(b);follow(b)
 tab.go_back();check(a)
 tab.go_forward();check(b)
 tab.evaluate("""id=>document.querySelector('a[href="#'+id+'"]').click()""",folded)
 check(folded)
 tab.go_back();check(b)
 tab.evaluate("id=>document.getElementById(id).closest('details').open=false",folded)
 tab.go_forward();check(folded)

def fetch(url):
 with urlopen(url,timeout=40) as r:
  assert r.status==200 and r.geturl()==url,url
  return r.read()
def snapshot(urls):
 result={}
 for u in urls:
  for suffix in ('','?m=1'):
   url=u+suffix
   src=fetch(url).decode('utf-8')
   assert 'Tema V9.0.147' in src,url
   pins=re.findall(r'nauscopio-assets@([a-f0-9]{40})/v8\.3/(initP52\.js|report-core\.min\.css)',src)
   assert not pins or len(pins)==2 and len({p[0]for p in pins})==1 and len({p[1]for p in pins})==2,url
   if 'id="p52-report"'in src:assert pins,url
   body=src.split("<div class='post-body entry-content'",1)
   value=body[1].split('>',1)[1].split("<div style='clear: both;'>",1)[0].strip() if len(body)>1 else ''
   result[url]=(pins,hashlib.sha256(value.encode()).hexdigest())
   print(url,*result[url],flush=True)
   if suffix:assert result[url]==result[u],url
 return result
def main():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('--axe',required=True,type=Path)
 parser.add_argument('--interval',type=int,default=90)
 opts=parser.parse_args()
 axe=opts.axe.read_text(encoding='utf-8')
 urls=[SITE]+[e.text for e in ElementTree.fromstring(fetch(SITE+'sitemap-pages.xml')).findall('.//{*}loc')]
 first=snapshot(urls)
 start=time.monotonic()
 with sync_playwright()as pw:
  br=pw.chromium.launch()
  for u in urls:
   for width in (1280,375):
    mobile=width==375
    t=br.new_page(viewport=dict(width=width,height=812),is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
    try:
     t.goto(u+('?m=1'if mobile else ''),wait_until='domcontentloaded')
     t.wait_for_timeout(300)
     print(u,width,audit(t,axe),flush=True)
     switch=t.locator('#p52-theme-toggle,#kk-mode').first
     if switch.count():
      switch.click();t.wait_for_timeout(350)
      z=t.evaluate(CHECK,RULES);print(u,width,'dark',z,flush=True);assert not any(z[k] for k in ('bad','errors','crumbs')),z
      switch.click()
     for slug,ids in [('magnat-ma-900-',('s1-2','s-digital','ma-previo-topologias')),('purifi-eigendac-',('arquitectura','picos','r15'))]:
      if slug in u:history_test(t,*ids,mobile)
    finally:t.close()
  br.close()
 time.sleep(max(0,opts.interval-(time.monotonic()-start)))
 second=snapshot(urls)
 assert first==second,[u for u in second if first.get(u)!=second[u]]
 print('OK',len(urls))
if __name__=='__main__':main()
