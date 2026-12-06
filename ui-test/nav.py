"""Back button, swipe and tap-for-full-screen, run in a plain browser (sample data)."""
import sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
fail = []
def ok(msg, cond):
    print("ok  " if cond else "FAIL", msg); cond or fail.append(msg)

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 420, "height": 860}, has_touch=True)
    pg.goto((root / "ui/index.html").as_uri()); pg.wait_for_timeout(400)
    pg.evaluate("window.__exit = 0; window.AndroidNative = { exitApp(){ window.__exit++ } }")
    scr = lambda: pg.evaluate("state.currentScreen")
    def back(): pg.evaluate("nativeBack()"); pg.wait_for_timeout(100)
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
          const ev=(type,x,y)=>s.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[new Touch({identifier:1,target:s,clientX:x,clientY:y})],changedTouches:[new Touch({identifier:1,target:s,clientX:x,clientY:y})]}));
          ev('touchstart',200,300); ev('touchmove',200+dx/2,300+dy/2); ev('touchmove',200+dx,300+dy); ev('touchend',200+dx,300+dy)}""", [dx, dy])
        pg.wait_for_timeout(450)
    ok("neighbour photo preloaded on the right", pg.evaluate("document.getElementById('viewer-next').getAttribute('src')") is not None)
    pg.evaluate("""(()=>{const s=document.getElementById('viewer-stage'); const T=(x)=>new Touch({identifier:1,target:s,clientX:x,clientY:300});
      s.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(200)],changedTouches:[T(200)]}));
      s.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[T(120)],changedTouches:[T(120)]}))})()""")
    ok("photo follows the finger while dragging", "translateX(-80px)" in pg.evaluate("document.getElementById('viewer-image').style.transform")
       and "translateX(" in pg.evaluate("document.getElementById('viewer-next').style.transform"))
    pg.wait_for_timeout(400)  # a slow, short drag is not a flick
    pg.evaluate("""(()=>{const s=document.getElementById('viewer-stage'); const T=(x)=>new Touch({identifier:1,target:s,clientX:x,clientY:300});
      s.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(195)]}))})()"""); pg.wait_for_timeout(450)
    ok("short drag snaps back", idx() == 0 and pg.evaluate("document.getElementById('viewer-image').style.transform") == "")
    swipe(-120); ok("swipe left -> next photo", idx() == 1)
    swipe(120); ok("swipe right -> previous photo", idx() == 0)
    swipe(120); ok("no swipe past first photo", idx() == 0)
    swipe(-120, 200); ok("mostly-vertical drag does not change photo", idx() == 0)

    def touch(type, pts):
        pg.evaluate("""([type,pts])=>{const s=document.getElementById('viewer-stage');
          const T=pts.map((p,i)=>new Touch({identifier:i+1,target:s,clientX:p[0],clientY:p[1]}));
          s.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:T,changedTouches:T}))}""", [type, pts])
    scale = lambda: pg.evaluate("vz.s")
    touch("touchstart", [[150, 400], [250, 400]]); touch("touchmove", [[100, 400], [300, 400]]); touch("touchend", [[100, 400], [300, 400]])
    ok(f"pinch out zooms the photo (x{scale():.1f})", scale() > 1.5)
    swipe(-120); ok("no photo change while zoomed", idx() == 0)
    pg.evaluate("vz.x = 0; vz.y = 0; applyViewerZoom()")
    touch("touchstart", [[200, 400]]); touch("touchmove", [[230, 420]]); touch("touchend", [[230, 420]])
    ok("one finger drags zoomed photo", pg.evaluate("vz.x") > 0)
    pg.evaluate("resetViewerZoom()"); ok("zoom reset", scale() == 1)
    ok("page itself cannot pinch-zoom", "user-scalable=no" in pg.evaluate("document.querySelector('meta[name=viewport]').content"))

    pg.click("#viewer-image"); ok("tap photo -> full screen", pg.evaluate("document.getElementById('screen-viewer').classList.contains('viewer-full')"))
    ok("bars hidden in full screen", not pg.is_visible(".viewer-topbar"))
    back(); ok("back leaves full screen first", scr() == "screen-viewer" and not pg.evaluate("document.getElementById('screen-viewer').classList.contains('viewer-full')"))
    back(); ok("back viewer -> album", scr() == "screen-album")
    back(); ok("back album -> home", scr() == "screen-home")
    pg.evaluate("navigateTo('screen-settings'); navigateTo('screen-trash')"); back(); ok("back trash -> settings", scr() == "screen-settings")
    back(); ok("back settings -> home", scr() == "screen-home")
    ok("viewer has no slide arrows", pg.evaluate("document.querySelectorAll('.viewer-nav-arrow').length") == 0)

    # in-app gallery picker (grid) with mocked Kotlin side
    pg.evaluate("""window.__imp = null; window.__lists = 0;
      const px = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
      window.AndroidNative.listImageIndex = () => setTimeout(() => window.onImageIndex(JSON.stringify(
        Array.from({length: 400}, (_, i) => [i + 1, Date.UTC(2026, 10, 29) - i * 3600e3 * 6, i < 300 ? 'DCIM/Camera/' : 'Download/Line/']))), 10);
      window.AndroidNative.loadThumbs = (ids) => { window.__asked = (window.__asked || 0) + JSON.parse(ids).length;
        const m = {}; JSON.parse(ids).forEach(i => m[i] = px); setTimeout(() => window.onThumbs(JSON.stringify(m)), 10) };
      window.AndroidNative.importImages = (a, ids) => { window.__imp = [a, JSON.parse(ids)] }; 0""")
    pg.evaluate("id=>openAlbum(id)", top); pg.evaluate("openGalleryPicker('A1')"); pg.wait_for_timeout(300)
    ok("picker shows a grid of thumbnails", scr() == "screen-picker" and pg.locator("#picker-grid .photo-tile").count() == 300)
    ok("only visible tiles load thumbnails", 0 < pg.evaluate("window.__asked") < 200 and pg.locator("#picker-grid img").count() > 0)
    pg.evaluate("document.getElementById('picker-scroll').scrollTop = 1e6"); pg.wait_for_timeout(400)
    ok("scrolling to the end loads its thumbnails", pg.evaluate("!!document.querySelector('#picker-grid [data-id=\"300\"] img')"))
    ok("scroll bar + date bubble show while scrolling", pg.evaluate("document.getElementById('picker-track').classList.contains('show')") and len(pg.inner_text("#picker-bubble")) > 4)
    pg.evaluate("document.getElementById('picker-scroll').scrollTop = 0"); pg.wait_for_timeout(300)
    ok("top of list = newest date (29 Nov 2026 = 2569)", "2569" in pg.inner_text("#picker-bubble") and "พ.ย." in pg.inner_text("#picker-bubble"))
    pg.evaluate("document.getElementById('picker-scroll').scrollTop = 0"); pg.wait_for_timeout(100)
    ok("default folder = camera photos only", pg.locator("#picker-grid .photo-tile").count() == 300)
    pg.click("#picker-folder"); pg.locator(".folder-row", has_text="Download/Line").click(); pg.wait_for_timeout(300)
    ok("pick another folder -> only its photos", pg.locator("#picker-grid .photo-tile").count() == 100 and "Download/Line" in pg.inner_text("#picker-folder"))
    pg.click("#picker-folder"); pg.locator(".folder-row", has_text="ทั้งหมด").click(); pg.wait_for_timeout(300)
    ok("all folders", pg.locator("#picker-grid .photo-tile").count() == 400)
    pg.locator("#picker-grid .photo-tile").nth(2).click(); pg.locator("#picker-grid .photo-tile").nth(0).click()
    ok("picker counts selection", "2" in pg.inner_text("#picker-count") and not pg.is_disabled("#picker-ok"))
    pg.locator("#picker-grid .photo-tile").nth(2).click(); ok("tap again unselects", "1" in pg.inner_text("#picker-count"))
    pg.locator("#picker-grid .photo-tile").nth(2).click()
    back(); ok("back leaves picker to the album", scr() == "screen-album")
    pg.evaluate("openGalleryPicker('A1')"); pg.wait_for_timeout(200); pg.locator("#picker-grid .photo-tile").nth(1).click()
    pg.click("#picker-ok"); pg.wait_for_timeout(100)
    ok("confirm sends chosen ids + album to Kotlin", pg.evaluate("window.__imp") == ["A1", [2]] and scr() == "screen-album")
    pg.evaluate("navigateTo('screen-home')")

    # free plan limits + paywall
    pg.evaluate("while (state.albums.filter(a=>!a.parentId).length < 3) state.albums.push({id:'x'+state.albums.length, parentId:null, name:'x'})")
    modal = lambda: pg.evaluate("document.getElementById('modal-content').innerHTML")
    pg.evaluate("openCreateAlbumModal(null)"); ok("4th main album -> paywall", 'id="plan-list"' in modal() and "3 อัลบั้ม" in modal())
    pg.locator(".plan-row", has_text="14 วัน").click()
    ok("plan can be chosen", pg.evaluate("premium.plan") == "premium_14d" and "฿33" in pg.inner_text(".plan-row.on"))
    r = pg.evaluate("(() => { const b = document.querySelector('.modal-sheet').getBoundingClientRect(); return [b.top, b.bottom, innerHeight]; })()")
    ok("paywall fits the screen without scrolling", r[0] >= 0 and r[1] <= r[2] + 1)
    pg.screenshot(path="/tmp/paywall.png")
    pg.evaluate("document.getElementById('more-box').open = true")
    pg.click("#activate-btn"); ok("empty code is refused", "รหัส" in toast())
    back(); ok("back closes paywall", not pg.evaluate("document.getElementById('modal-backdrop').classList.contains('open')"))
    pg.evaluate("openCreateAlbumModal('%s')" % top); ok("sub-album allowed while under 3", "new-album-name-input" in modal()); back()
    pg.evaluate("for (let i = 0; i < 3; i++) state.albums.push({id:'s'+i, parentId:'%s', name:'s'})" % top)
    pg.evaluate("openCreateAlbumModal('%s')" % top); ok("4th sub-album -> paywall", "3 อัลบั้มย่อย" in modal()); back()
    pg.evaluate("state.albums = state.albums.filter(a => !a.id.startsWith('s'))")
    pg.evaluate("state.locked = new Set(['%s'])" % top)
    pg.evaluate("openCreateAlbumModal('%s')" % top); ok("sub-album in locked album -> paywall", "นอก 3 อัลบั้มฟรี" in modal()); back()
    pg.evaluate("state.photos.push({id:'lk', albumId:'%s', inTrash:false, path:'p'}); AndroidBridge.shareGeneral(['lk'])" % top)
    ok("share locked photo -> paywall", "นอก 3 อัลบั้มฟรี" in modal()); back()
    pg.evaluate("startRestore()"); ok("restore -> paywall on free plan", "กู้คืน" in modal()); back()
    pg.evaluate("state.locked = new Set(); state.photos = state.photos.filter(p => p.id !== 'lk')")
    # update banner: a newer GitHub release shows it, the same build does not
    pg.evaluate("window.AndroidNative.appBuild = () => '130'; window.AndroidNative.openExternalUrl = (u) => { window.__opened = u }")
    for tag, shown in (("build-131", True), ("build-130", False)):
        pg.evaluate("window.fetch = async () => ({ json: async () => ({ tag_name: '%s', assets: [{ name: 'a.apk', browser_download_url: 'https://x/a.apk' }] }) }); checkForUpdate()" % tag)
        pg.wait_for_timeout(100)
        ok("settings red dot for " + tag, pg.evaluate("!document.getElementById('settings-dot').hidden && getComputedStyle(document.getElementById('settings-dot')).display !== 'none'") == shown)
    pg.evaluate("window.fetch = async () => ({ json: async () => ({ tag_name: 'build-131', assets: [{ name: 'a.apk', browser_download_url: 'https://x/a.apk' }] }) }); checkForUpdate()")
    pg.wait_for_timeout(100)
    pg.evaluate("openAbout()"); ok("about shows build number", "build 130" in modal())
    pg.evaluate("document.getElementById('about-update').click()"); ok("about opens the apk link", pg.evaluate("window.__opened") == "https://x/a.apk")
    back()
    # home multi-select delete + long-press photo
    pg.evaluate("state.albums.push({id:'h1',parentId:null,name:'h1'},{id:'h2',parentId:null,name:'h2'}); toggleHomeSelect(); toggleHomeAlbum('h1'); toggleHomeAlbum('h2')")
    ok("home select counts 2", pg.evaluate("state.homeSelected.size") == 2)
    pg.evaluate("deleteSelectedAlbumsNow()"); pg.wait_for_timeout(100)
    ok("selected albums deleted, mode off", pg.evaluate("!state.albums.some(a => a.id==='h1'||a.id==='h2') && !state.homeSelectMode"))
    pg.evaluate("state.albums.push({id:'lp',parentId:null,name:'lp'}); state.currentAlbumId='lp'; state.photos.push({id:'lpp',albumId:'lp',inTrash:false}); longPressPhoto('lpp')")
    ok("long-press selects photo", pg.evaluate("state.multiSelectMode && state.selectedPhotoIds.has('lpp')"))
    pg.evaluate("state.multiSelectMode=false; state.selectedPhotoIds.clear(); state.albums=state.albums.filter(a=>a.id!=='lp'); state.photos=state.photos.filter(p=>p.id!=='lpp')")
    # sub-album multi-select delete, gallery-copy delete, search button, no zoom button, move icons
    pg.evaluate("window.__gal = []; window.__fold = []; window.AndroidNative.deleteGalleryFolder = (j) => { window.__fold.push(j) }; window.AndroidNative.deleteGalleryCopies = (j) => { window.__gal.push(...JSON.parse(j)) }; 0")
    pg.evaluate("state.albums.push({id:'mp',parentId:null,name:'mp'},{id:'sa',parentId:'mp',name:'sa'},{id:'sb',parentId:'mp',name:'sb'}); state.photos.push({id:'sp',albumId:'sa',inTrash:false,path:'/x/photos/cam-1.jpg'}); openAlbum('mp'); toggleSubSelect(); toggleSubAlbum('sa'); toggleSubAlbum('sb')")
    ok("sub-album select counts 2", pg.evaluate("state.subSelected.size") == 2 and "(2)" in pg.inner_text("#btn-delete-subs"))
    ok("search button inside album", pg.evaluate("!!document.querySelector('#screen-album [onclick=\"openSearch()\"]')"))
    pg.evaluate("deleteSelectedSubsNow()"); pg.wait_for_timeout(100)
    ok("sub-albums deleted + gallery copy dropped", pg.evaluate("!state.albums.some(a => a.parentId==='mp') && !state.subSelectMode && window.__gal.join()==='cam-1.jpg'"))
    ok("sub-album folders dropped", pg.evaluate("window.__fold.join('|')") == '["mp","sa"]|["mp","sb"]')
    pg.evaluate("window.__ren = []; window.AndroidNative.renameGalleryFolder = (o, n) => { window.__ren.push(o + '>' + n) }; 0")
    pg.evaluate("state.albums.push({id:'rn',parentId:null,name:'old'}); openAlbum('rn'); document.body.insertAdjacentHTML('beforeend','<input id=rename-album-input value=new>'); executeRenameAlbum('rn')")
    ok("rename moves gallery folder", pg.evaluate("window.__ren.join()") == '["old"]>["new"]')
    pg.evaluate("document.getElementById('rename-album-input').remove(); state.albums = state.albums.filter(a => a.id !== 'rn'); navigateTo('screen-home'); openAlbum(state.albums[0].id)")
    ok("embed checkbox default off", pg.evaluate("state.embedComment === false && [...document.querySelectorAll('.embed-cb')].length >= 2 && [...document.querySelectorAll('.embed-cb')].every(c => !c.checked)"))
    pg.evaluate("window.__sh = null; window.AndroidNative.share = (j) => { window.__sh = JSON.parse(j) }; setEmbed(true); state.photos.push({id:'em',albumId:state.currentAlbumId,inTrash:false,path:'/x/em.jpg',comment:'hello'}); AndroidBridge.shareGeneral(['em'], true); 0")
    ok("share carries embed flag + comment", pg.evaluate("window.__sh && window.__sh.embed === true && window.__sh.comments[0] === 'hello'") and pg.evaluate("[...document.querySelectorAll('.embed-cb')].every(c => c.checked)"))
    pg.evaluate("setEmbed(false); state.photos = state.photos.filter(p => p.id !== 'em')")
    pg.evaluate("state.photos.push({id:'t1',albumId:state.currentAlbumId,inTrash:false,path:'/d/photos/a.jpg',src:'s',thumb:'/d/photos/thumbs/a.jpg.jpg',dateLabel:'x',lat:null,lng:null}); state.multiSelectMode=true; renderAlbumDetail()")
    ok("tile uses thumbnail with original fallback", pg.evaluate("(() => { const i = document.querySelector('#album-photos-grouped img[src=\"/d/photos/thumbs/a.jpg.jpg\"]'); return !!i && i.getAttribute('onerror').includes(\"'s'\") })()"))
    pg.evaluate("window.__tile = [...document.querySelectorAll('#album-photos-grouped .photo-tile')].pop(); togglePhotoSelection('t1')")
    ok("select toggles tile in place (no full re-render)", pg.evaluate("window.__tile.isConnected && window.__tile.classList.contains('selected') && state.selectedPhotoIds.has('t1')"))
    pg.evaluate("state.multiSelectMode=false; state.selectedPhotoIds.clear(); state.photos = state.photos.filter(p => p.id !== 't1'); renderAlbumDetail()")
    pg.evaluate("openSearch()"); ok("search opens", scr() == "screen-search")
    back(); ok("back from search -> album", scr() == "screen-album")
    ok("no zoom button in viewer", pg.evaluate("document.querySelector('.viewer-topbar').innerText.includes('ซูม') === false"))
    pg.evaluate("state.albums = state.albums.filter(a => a.id !== 'mp'); navigateTo('screen-home')")
    pg.evaluate("state.currentAlbumId = '%s'; for (let i = 0; i < 30; i++) state.photos.push({id:'f'+i, albumId:state.currentAlbumId, inTrash:false})" % top)
    pg.evaluate("triggerTakePhoto()"); ok("31st photo -> paywall", "30 รูป" in modal()); back()
    pg.evaluate("setUntil(Date.now() + 1e7)"); pg.evaluate("openCreateAlbumModal(null)")
    ok("premium lifts the album limit", "new-album-name-input" in modal()); back()
    pg.evaluate("setUntil(0)")

    back(); ok("home: first back asks to confirm, app stays", "กดย้อนกลับอีกครั้ง" in toast() and pg.evaluate("window.__exit") == 0)
    back(); ok("home: second back closes app", pg.evaluate("window.__exit") == 1)
    pg.wait_for_timeout(2700); back(); ok("confirmation expires after 2.5 s", pg.evaluate("window.__exit") == 1)
    b.close()
sys.exit(1 if fail else 0)
