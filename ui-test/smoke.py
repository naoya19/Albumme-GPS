"""Smoke test: loads ui/index.html in headless Chromium with a fake Tauri `invoke`
that serves real Rust snapshot JSON and checks that every command the UI sends
exists in src-tauri/src/lib.rs with exactly the argument names Rust expects."""
import json, re, sys, pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
snap = (pathlib.Path(sys.argv[1]).read_text())
src = (root / "src-tauri/src/lib.rs").read_text()

def camel(s):
    h, *t = s.split("_"); return h + "".join(x.title() for x in t)

commands = {}
for m in re.finditer(r"#\[tauri::command\]\s*fn (\w+)\((?:app: State<App>)?(.*?)\) ->", src, re.S):
    commands[m.group(1)] = {camel(p.split(":")[0].strip()) for p in m.group(2).split(",") if ":" in p}
assert len(commands) == 20, commands

init = """
window.__calls = [];
window.__TAURI__ = { core: {
  convertFileSrc: p => 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
  invoke: async (cmd, args) => { window.__calls.push([cmd, args || {}]); return %s; }
}};""" % snap

fail = []
def check(cond, msg):
    print(("ok   " if cond else "FAIL ") + msg)
    if not cond: fail.append(msg)

with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={"width": 420, "height": 860})
    errs = []; page.on("pageerror", lambda e: errs.append(str(e)))
    page.add_init_script(init)
    page.goto((root / "ui/index.html").as_uri()); page.wait_for_timeout(500)

    s = json.loads(snap)
    top = next(a for a in s["albums"] if a["parentId"] is None); sub = next(a for a in s["albums"] if a["parentId"])
    live = [x for x in s["photos"] if not x["inTrash"]]; trashed = [x for x in s["photos"] if x["inTrash"]][0]

    check(page.evaluate("window.__calls[0][0]") == "load", "startup calls load")
    check(page.evaluate("state.albums.length") == 2 and page.evaluate("state.photos.length") == 3, "snapshot loaded into UI state (no sample data)")
    check("ตรวจงาน" in page.inner_text("#screen-home"), "home shows Rust album")
    check("ช่วง 1" not in page.inner_text("#screen-home"), "sub-album hidden at top level")
    page.evaluate(f"openAlbum('{top['id']}')")
    txt = page.text_content("#screen-album")  # not inner_text: content-visibility:auto skips unrendered groups
    check("16 ตุลาคม 2569" in txt, "album groups by Thai date label from Rust" + ("" if "16 ตุลาคม 2569" in txt else " got " + repr(txt[:300])))

    ev = page.evaluate
    ev("openCreateAlbumModal(null)"); page.fill("#new-album-name-input", "อัลบั้มใหม่"); ev("confirmCreateAlbum(null)")
    ev(f"openCreateAlbumModal('{top['id']}')"); page.fill("#new-album-name-input", "ย่อยใหม่"); ev(f"confirmCreateAlbum('{top['id']}')")
    ev(f"openRenameAlbumModal('{sub['id']}')"); page.fill("#rename-album-input", "ชื่อใหม่"); ev(f"executeRenameAlbum('{sub['id']}')")
    ev(f"state.selectedPhotoIds.add('{live[0]['id']}'); state.multiSelectMode=true; executeMovePhotos('{sub['id']}')")
    ev(f"state.selectedPhotoIds.add('{live[0]['id']}'); moveSelectedToTrash()")
    check(not any(c == "trash" for c, _ in page.evaluate("window.__calls")), "trashing photos asks first (nothing sent yet)")
    page.click("#modal-backdrop >> text=ยืนยันการลบ"); page.wait_for_timeout(200)
    ev(f"state.viewerPhotoIds=['{live[1]['id']}']; state.viewerIndex=0; deleteCurrentPhotoToTrash()")
    page.click("#modal-backdrop >> text=ยืนยันการลบ"); page.wait_for_timeout(200)
    ev(f"navigateTo('screen-trash'); state.selectedTrashIds.add('{trashed['id']}'); restoreSelectedTrash()")
    ev(f"state.selectedTrashIds.add('{trashed['id']}'); executeDeleteTrashPermanent()")
    ev("openViewer('%s', ['%s'])" % (live[0]['id'], live[0]['id']))
    page.fill("#viewer-comment-input", "คอมเมนต์ใหม่"); page.evaluate("handleCommentAutoSave()"); page.wait_for_timeout(600)
    ev("navigateTo('screen-trash'); state.photos.forEach(p=>p.inTrash=true); confirmEmptyTrash()")
    page.click("#modal-backdrop >> text=ล้างทั้งหมด"); page.wait_for_timeout(300)
    ev(f"openAlbumContextMenu('{top['id']}')"); ev(f"executeDeleteAlbum('{top['id']}')"); page.wait_for_timeout(300)
    ev("takePhoto = null; AndroidBridge.takePhoto('x')")
    # Kotlin layer present: results are drained and sent to Rust import_photo, share stays honest
    ev("""window.AndroidNative = { takePhoto(a, n){ window.__took = a; window.__names = n }, drain(){ return JSON.stringify([
        {albumId:'%s', kind:'camera', items:[{path:'/tmp/a.jpg', lat:13.8, lng:100.5, address:'ถ.พหลโยธิน'}]},
        {albumId:'%s', kind:'gallery', items:[{path:'/tmp/b.jpg'}], skipped:0}]) } }""" % (top['id'], top['id']))
    ev("AndroidBridge.takePhoto('alb1')"); check(page.evaluate("window.__took") == "alb1", "takePhoto reaches Kotlin bridge")
    sub = page.evaluate("(()=>{const s=state.albums.find(a=>a.parentId); return s && {id:s.id, names:albumNamePath(s.id), parent: state.albums.find(a=>a.id===s.parentId).name, name:s.name}})()")
    if sub: check(sub["names"] == [sub["parent"], sub["name"]], f"album path for folder/file names {sub['names']}")
    ev("AndroidBridge.shareGeneral(['x'])")
    check("ระบบแชร์" not in page.evaluate("document.getElementById('toast').textContent"), "share does not fake success while native share is missing")
    # share: same payloads as Albummy v1.1.8 (chooser, image + comment + maps link)
    ev("""window.__shared = []; window.AndroidNative.share = j => window.__shared.push(JSON.parse(j));
        const P = state.photos.filter(p=>!p.inTrash); P[0].comment=' หมายเหตุ '; P[0].lat=13.5; P[0].lng=100.25; P[1].comment=''; P[1].lat=null; P[1].lng=null;
        window.__ids=[P[0].id,P[1].id];""")
    ev("AndroidBridge.shareGeneral([__ids[0]], true)"); ev("AndroidBridge.shareGeneral(__ids)")
    ev("AndroidBridge.shareLine(__ids[0], 'image_only')"); ev("AndroidBridge.shareLine(__ids[0], 'text')"); ev("AndroidBridge.shareLine(__ids[1], 'text')")
    sh = page.evaluate("window.__shared")
    link = "https://www.google.com/maps/search/?api=1&query=13.5,100.25"
    when = page.evaluate("__ids.map(id => { const p = state.photos.find(x => x.id === id); return `ถ่ายเมื่อ ${p.dateLabel} เวลา ${p.timeLabel}` })")
    check(all("ถ่ายเมื่อ" in w and "None" not in w for w in when), f"photos carry taken-at labels {when}")
    check(len(sh) == 4 and sh[0]["mode"] == "send" and sh[0]["message"] == "หมายเหตุ\n\n" + when[0] + "\n\n" + link and len(sh[0]["paths"]) == 1, f"single share = comment + maps link {sh[0]}")
    check(sh[1]["message"] == "รูปที่ 1\nหมายเหตุ\n\n" + when[0] + "\n\n" + link + "\n\nรูปที่ 2\n" + when[1] and len(sh[1]["paths"]) == 2, f"multi share message {sh[1]['message']!r}")
    check(sh[2]["mode"] == "lineImage" and "message" not in sh[2], "LINE picture-only sends no text")
    check(sh[3]["mode"] == "text" and sh[3]["message"] == "หมายเหตุ\n\n" + when[0] + "\n\n" + link, "LINE text = comment + taken-at + location")
    check("ยังไม่มีคอมเมนต์" in page.evaluate("document.getElementById('toast').textContent"), "LINE text with nothing to send says so")
    ev("drainNative()"); page.wait_for_timeout(300)
    imp = [a for c, a in page.evaluate("window.__calls") if c == "import_photo"]
    check(len(imp) == 2 and imp[0] == {"albumId": top['id'], "src": "/tmp/a.jpg", "lat": 13.8, "lng": 100.5, "address": "ถ.พหลโยธิน"}, f"camera result -> import_photo {imp[:1]}")
    check(imp[1]["lat"] is None and imp[1]["address"] is None, "gallery photo without EXIF has no GPS")

    calls = page.evaluate("window.__calls")
    seen = {c for c, _ in calls}
    for cmd in ["create_album", "rename_album", "move_photos", "trash", "restore", "delete_forever", "set_comment", "empty_trash", "delete_album", "import_photo"]:
        check(cmd in seen, f"UI sent {cmd}")
    for cmd, args in calls:
        check(cmd in commands and set(args) == commands[cmd], f"{cmd}{sorted(args)} matches Rust params {sorted(commands.get(cmd, []))}")
    check("add_photo" not in seen, "camera/gallery never fake-add photos in native mode")
    check(not errs, f"no JS errors {errs}")
    b.close()

# Browser-only demo mode must still work
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(); errs = []; page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto((root / "ui/index.html").as_uri()); page.wait_for_timeout(300)
    check(page.evaluate("state.albums.length") > 0 and not errs, "plain browser still runs the sample-data demo")
    b.close()
sys.exit(1 if fail else 0)
