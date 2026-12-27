"""Verifica en Chromium las 62 celdas del anexo B de Tarragona en ES y CA.
python -m pip install playwright pymupdf
python -m playwright install chromium
python tarragona-print-v8.2.py
"""
import re
import unicodedata
import fitz
from playwright.sync_api import sync_playwright

URLS=['https://nauscopio.blogspot.com/p/'+slug+'.html' for slug in
      ('tarragona-y-camp-de-tarragona-dos','tarragona-i-el-camp-de-tarragona-pib')]

def compact(s):
    # Se ignoran espacios de maquetación y diferencias tipográficas del PDF.
    return re.sub(r'\s+','',unicodedata.normalize('NFKC',s).casefold()).replace('−','-').replace('–','-')

def check_pdf(data, tables):
    results=[]
    assert [len(r) for r in tables]==[6,8]
    with fitz.open(stream=data,filetype='pdf') as pdf:
        pages=[(p.number+1,p.get_text('words')) for p in list(pdf)[-10:]]
        for num,rows in enumerate(tables,1):
            assert all(len(row)==6-num for row in rows)
            # La fila de cabecera se identifica en sus coordenadas reales.
            candidates=[]
            for page,words in pages:
                for word in words:
                    if word[4]!=rows[0][0].upper():continue
                    y=word[1]
                    line=sorted([w for w in words if abs(w[1]-y)<1.5])
                    if compact(''.join(w[4] for w in line))==compact(''.join(rows[0])):
                        candidates.append((page,words,line,y))
            assert len(candidates)==1,(num,'cabecera cortada o tabla partida',len(candidates))
            page,words,line,y=candidates[0]
            assert any(w[4]=='B.'+str(num) and w[1]<y for w in words),(num,'título separado')
            left=[next(w[0] for w in line if compact(w[4])==compact(h.split()[0])) for h in rows[0]]
            assert left==sorted(left) and len(set(left))==len(left)
            body=[w for w in words if w[1]>y+2]
            end=min([w[1] for w in body if w[4] in ['B.2','B.3']]+[10000])
            for i,x in enumerate(left):
                right=left[i+1]-3 if i+1<len(left) else 600
                col=sorted([w for w in body if x-3<=w[0]<right and w[1]<end],key=lambda w:(round(w[1]),w[0]))
                value=compact(''.join(w[4] for w in col))
                for row in rows[1:]:
                    expected=compact(row[i])
                    assert expected and value.startswith(expected),(num,page,i,expected[:80],value[:80])
                    value=value[len(expected):]
            results.append((num,page,len(rows)*len(left)))
        return len(pdf),results

def read_tables(tab):
    return tab.locator('#anexo-b-details .table-wrap table').evaluate_all(
        'tables=>tables.map(t=>[...t.rows].map(r=>[...r.cells].map(c=>c.textContent.trim())))')

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        for url in URLS:
            for width in (1280,375):
                tab=browser.new_page(viewport=dict(width=width,height=820),is_mobile=width==375)
                tab.goto(url+('?m=1' if width==375 else ''),wait_until='load')
                tab.evaluate('document.fonts.ready')
                tables=read_tables(tab)
                data=tab.pdf(format='A4',print_background=width==1280)
                print(url,width,check_pdf(data,tables))
                tab.close()
        browser.close()
