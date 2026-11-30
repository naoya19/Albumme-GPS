"""Run after `tauri android init`: wires AlbummeNative into the generated Android project.
Idempotent. Fails loudly if the generated template changed shape."""
import pathlib, re, sys

root = pathlib.Path("src-tauri/gen/android/app/src/main")
here = pathlib.Path(__file__).parent
main = next(root.rglob("MainActivity.kt"))
src = main.read_text()
pkg = re.search(r"^package\s+([\w.]+)", src, re.M).group(1)

# 1. Kotlin class
(main.parent / "AlbummeNative.kt").write_text((here / "AlbummeNative.kt").read_text().replace("__PKG__", pkg))

# 2. MainActivity hook
members = """
    private val albummeNative = AlbummeNative(this)

    override fun onWebViewCreate(webView: android.webkit.WebView) {
        super.onWebViewCreate(webView)
        albummeNative.attach(webView)
    }
"""
if "albummeNative" not in src:
    m = re.search(r"class\s+MainActivity\s*:\s*TauriActivity\(\)\s*(\{)?", src)
    if not m:
        sys.exit("MainActivity.kt: class declaration not recognised")
    if m.group(1):
        src = src[:m.end()] + members + src[m.end():]
    else:
        src = src[:m.end()] + " {" + members + "}\n" + src[m.end():]
    main.write_text(src)

# 3. file paths for camera output (own provider authority)
xml = root / "res/xml"
xml.mkdir(parents=True, exist_ok=True)
(xml / "albumme_paths.xml").write_text('<?xml version="1.0" encoding="utf-8"?>\n<paths><files-path name="pending" path="pending/" /><cache-path name="share" path="share/" /></paths>\n')

# 4. manifest: permissions, optional hardware, camera query, provider
mf = root / "AndroidManifest.xml"
t = mf.read_text()
if "albummefiles" not in t:
    head = """
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
    <uses-permission android:name="android.permission.ACCESS_MEDIA_LOCATION" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.location.gps" android:required="false" />
    <queries><intent><action android:name="android.media.action.IMAGE_CAPTURE" /></intent></queries>
    """
    prov = f"""
        <provider android:name="{pkg}.AlbummeFileProvider" android:authorities="${{applicationId}}.albummefiles"
            android:exported="false" android:grantUriPermissions="true">
            <meta-data android:name="android.support.FILE_PROVIDER_PATHS" android:resource="@xml/albumme_paths" />
        </provider>
    """
    if "<application" not in t or "</application>" not in t:
        sys.exit("AndroidManifest.xml: no <application> element")
    t = t.replace("<application", head + "<application", 1)
    t = t.replace("</application>", prov + "</application>", 1)
    mf.write_text(t)

# 5. Google Play Billing library
gradle = root.parents[1] / "build.gradle.kts"
g = gradle.read_text()
if "billingclient" not in g:
    m = re.search(r"dependencies\s*\{", g)
    if not m:
        sys.exit("app/build.gradle.kts: no dependencies block")
    g = g[:m.end()] + '\n    implementation("com.android.billingclient:billing:7.1.1")' + g[m.end():]
    gradle.write_text(g)
print("overlay applied for", pkg)
