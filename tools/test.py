"""Functional browser checks against local preview."""
from playwright.sync_api import sync_playwright
import sys,os,struct
with sync_playwright() as pw:
    wk='webkit' in sys.argv
    b=pw.webkit.launch() if wk else pw.chromium.launch(**({'executable_path':'/usr/bin/chromium'} if os.path.exists('/usr/bin/chromium') else {}))
    c=b.new_context(viewport={'width':1024,'height':768},has_touch=True,reduced_motion='reduce',accept_downloads=True)
    t=c.new_page()
    t.set_default_timeout(10000)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.on('console',lambda e:print(e.text) if e.type=='error' else None)
    root='http://localhost:3000/'
    t.goto(root)
    def tap(s):t.locator(s).first.tap()
    def click(s):t.get_by_text(s,exact=True).first.tap()
    def route(s):
        t.goto(root+'#'+s)
        t.wait_for_function('s=>document.body.classList.contains(s)',arg=s.split('/')[0] or 'home')
        t.wait_for_timeout(80)
        assert t.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),s
        assert not errors,errors
    tap('.o0');tap('.tile')
    t.wait_for_selector('.white')
    assert t.locator('.note').count()==13
    tap('.white')
    t.evaluate("async()=>{const a=await import('./src/audio.js');await a.load('piano');if(a.ctx.state!=='running')throw Error('audio')}")
    if not wk:
        cd=c.new_cdp_session(t)
        keys=[t.locator('.white').nth(i).bounding_box() for i in [0,2,4]]
        points=[dict(x=k['x']+16,y=k['y']+k['height']-22,id=i+1) for i,k in enumerate(keys)]
        cd.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=points))
        assert t.locator('.lit').count()==3
        cd.send('Input.dispatchTouchEvent',dict(type='touchCancel',touchPoints=[]))
        t.wait_for_function("!document.querySelector('.lit')")
    for i in range(12):
        route('play/'+str(i))
        tap('[data-n]')
        click('Wissen');click('Mehr erfahren');click('Klang');tap('.close')
    print('12 instruments OK')
    for s in ['duet','theory','stories','story/1/1','school','lesson/1','songs','pass','all','settings','orchestra']:
        route(s)
    click('▶ Dirigieren');click('■ Stopp')
    for i in range(12):
        route('quiz/'+str(i));click('Anhören')
    for i in range(9):
        route('song/'+str(i));click('▶ Vorhören')
    route('song/0')
    song=t.evaluate("async()=> (await import('./src/school.js')).melody(0)")
    for e in song:tap('[data-n="'+str(e['n'])+'"]')
    print('learning OK')
    route('play/4');click('Griffbrett');tap('.fret')
    route('play/9');click('Ventile');tap('.valve');tap('.blow')
    route('play/1');click('Effekte');tap('.close')
    route('play/0');click('Akkorde');click('C-Dur')
    assert t.locator('.target').count()==3
    route('studio')
    tap('.cell');click('▶ Abspielen');t.wait_for_selector('.now');tap('.cell');assert t.locator('.now').count();click('■ Stopp')
    click('● Aufnahme');t.wait_for_selector('.now');tap('.white');click('● Aufnahme · Stopp')
    with t.expect_download() as dl:click('WAV speichern')
    data=dl.value.path().read_bytes()
    assert data[:4]==b'RIFF' and len(data)>100000 and max(data[10000:])>0
    with t.expect_download() as dl:click('Projektdatei')
    with t.expect_file_chooser() as fc:click('Import')
    fc.value.set_files(dl.value.path())
    t.wait_for_function("JSON.parse(localStorage['klangwerk-1']).users[0].projects.length===2")
    t.reload()
    data=t.evaluate('JSON.parse(localStorage["klangwerk-1"])')
    assert data['users'][0]['songs']==[0] and len(data['users'][0]['seen'])==12
    tap('.profile');tap('dialog button:has-text("Leni")')
    t.wait_for_function("JSON.parse(localStorage['klangwerk-1']).current===1")
    route('settings')
    with t.expect_download() as dl:click('Alle Profile sichern')
    t.once('dialog',lambda d:d.accept())
    with t.expect_file_chooser() as fc:click('Sicherung laden')
    with t.expect_navigation():
        fc.value.set_files(dl.value.path())
    t.wait_for_selector('#offline')
    print('studio and profiles OK')
    if not wk:
        click('Alles herunterladen')
        t.wait_for_function('document.querySelector("#offline").textContent.includes("Offline bereit")',timeout=30000)
        print(t.inner_text('#offline'))
        c.set_offline(True)
        t.reload()
        t.wait_for_selector('h1')
        route('play/0');tap('.white')
        t.evaluate("async()=>{const a=await import('./src/audio.js');for(let id of Object.keys((await import('./src/samples.js')).samples))await a.load(id)}")
    t.set_viewport_size(dict(width=768,height=1024))
    for s in ['','play/0','play/2','studio','duet','orchestra','school']:route(s)
    assert not errors,errors
    print('OK')
    b.close()
