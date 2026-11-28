"""Back button, swipe and tap-for-full-screen, run in a plain browser (sample data)."""
import sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
fail = []
def ok(msg, cond):
    print("ok  " if cond else "FAIL", msg); cond or fail.append(msg)

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 420, "height": 860}, has_touch=True)
    pg.goto("about:blank"); pg.goto((root / "ui/index.html").as_uri()); pg.wait_for_timeout(400)
    pg.evaluate("window.__exit = 0; window.AndroidNative = { exitApp(){ window.__exit++ } }")
    scr = lambda: pg.evaluate("state.currentScreen")
    def back(): pg.go_back(); pg.wait_for_timeout(200)
    toast = lambda: pg.evaluate("document.getElementById('toast').textContent")

    top = pg.evaluate("state.albums.find(a=>!a.parentId).id")
    pg.evaluate("id=>openAlbum(id)", top); ok("album opens", scr() == "screen-album")
    pg.evaluate("toggleMultiSelect()"); back(); ok("back leaves multi-select", scr() == "screen-album" and not pg.evaluate("state.multiSelectMode"))
    pg.evaluate("openModal('<p>x</p>')"); back(); ok("back closes modal", not pg.evaluate("document.getElementById('modal-backdrop').classList.contains('open')"))

    ids = pg.evaluate("state.photos.filter(p=>!p.inTrash&&p.albumId===state.currentAlbumId).map(p=>p.id)")
    ok("sample album has >=2 photos", len(ids) >= 2)
    pg.evaluate("([a,l])=>openViewer(a,l)", [ids[0], ids])
    idx = lambda: pg.evaluate("state.viewerIndex")
    def swipe(dx, dy=0):
        pg.evaluate("""([dx,dy])=>{const s=document.getElementById('viewer-stage');
          const t=(type,x,y)=>s.dispatchEvent(new TouchEvent(type,{bubbles:true,touches:type==='touchend'?[]:[new Touch({identifier:1,target:s,clientX:x,clientY:y})],changedTouches:[new Touch({identifier:1,target:s,clientX:x,clientY:y})]}));
          t('touchstart',200,300); t('touchend',200+dx,300+dy)}""", [dx, dy])
    swipe(-120); ok("swipe left -> next photo", idx() == 1)
    swipe(120); ok("swipe right -> previous photo", idx() == 0)
    swipe(120); ok("no swipe past first photo", idx() == 0)
    swipe(-120, 200); ok("mostly-vertical drag does not change photo", idx() == 0)

    pg.click("#viewer-image"); ok("tap photo -> full screen", pg.evaluate("document.getElementById('screen-viewer').classList.contains('viewer-full')"))
    ok("bars hidden in full screen", not pg.is_visible(".viewer-topbar"))
    back(); ok("back leaves full screen first", scr() == "screen-viewer" and not pg.evaluate("document.getElementById('screen-viewer').classList.contains('viewer-full')"))
    back(); ok("back viewer -> album", scr() == "screen-album")
    back(); ok("back album -> home", scr() == "screen-home")
    pg.evaluate("navigateTo('screen-trash')"); back(); ok("back trash -> home", scr() == "screen-home")

    back(); ok("home: first back asks to confirm, app stays", "กดย้อนกลับอีกครั้ง" in toast() and pg.evaluate("window.__exit") == 0)
    back(); ok("home: second back closes app", pg.evaluate("window.__exit") == 1)
    pg.wait_for_timeout(2700); back(); ok("confirmation expires after 2.5 s", pg.evaluate("window.__exit") == 1)
    b.close()
sys.exit(1 if fail else 0)
