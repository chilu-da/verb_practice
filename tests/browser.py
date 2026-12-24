"""UI smoke test: pip install playwright; playwright install chromium; python3 tests/browser.py."""
import os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
s=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage'])
    page=b.new_page(viewport={'width':320,'height':680},is_mobile=True,has_touch=True)
    page.route('https://fonts.**',lambda r:r.abort())
    page.route('https://www.googletagmanager.com/**',lambda r:r.abort())
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:'+str(s.server_port),wait_until='domcontentloaded')
    page.wait_for_selector('#meaning:not(:empty)')
    assert page.locator('[data-mode]').count()==6
    assert page.locator('html').get_attribute('data-theme')=='dark'
    page.locator('#theme').click()
    page.reload(wait_until='domcontentloaded')
    assert page.locator('html').get_attribute('data-theme')=='light'
    for mode in ['AAA','ABA','ABB','ABC','random','checked']:
        page.locator('[data-mode="'+mode+'"]').click()
        assert page.locator('[data-mode="'+mode+'"]').get_attribute('aria-pressed')=='true'
    assert 'スター付きの単語はありません' in page.locator('#meaning').inner_text()
    page.locator('#nav-list').click();page.locator('#search').fill('went')
    assert page.locator('.verb-item').count()==1
    page.locator('.star').click();page.locator('.word').click()
    assert page.locator('#d-past').inner_text()=='went'
    page.keyboard.press('Escape'); assert not page.locator('#detail').is_visible()
    page.locator('#nav-quiz').click();page.locator('#in-base').fill('incorrect');page.locator('#submit-base').click()
    assert page.locator('#in-base').get_attribute('aria-invalid')=='true'
    for key,answer in [('base','go'),('past','went'),('pp','gone')]:
        page.locator('#in-'+key).fill(answer);page.locator('#in-'+key).press('Enter')
    assert '3つとも正解' in page.locator('#feedback').inner_text()
    page.locator('#nav-stats').click();page.wait_for_selector('#stats:not([hidden])')
    assert page.locator('#stat-accuracy').inner_text()=='75%'
    assert page.locator('#stat-total').inner_text()=='4'
    page.locator('#reset').click();page.locator('#keep').click();assert page.locator('#stat-total').inner_text()=='4'
    page.locator('#reset').click();page.locator('#clear').click();assert page.locator('#stat-total').inner_text()=='0'
    page.locator('#nav-list').click();page.locator('#search').fill('went');assert page.locator('.star').get_attribute('aria-pressed')=='true'
    page.locator('#search').fill('行く');assert page.locator('.verb-item').count() >= 1
    page.locator('#search').fill('xxxxx');assert '一致する単語はありません' in page.locator('#results').inner_text()
    over=[]
    for width in [320,390,768,1280]:
        page.set_viewport_size({'width':width,'height':760})
        for size in ['100%','200%']:
            page.evaluate('document.documentElement.style.fontSize="'+size+'"')
            for v in ['quiz','list','stats']:
                page.locator('#nav-'+v).click()
                if page.evaluate('document.documentElement.scrollWidth > innerWidth'): over.append((width,size,v))
    print('Layout overflow',over,'; JS errors:',errors)
    assert not over and not errors
    b.close()
s.shutdown()
print('Six modes, bilingual search, word detail, star, all three forms, feedback, statistics/reset, theme persistence and 24 viewport/screen combinations passed')
