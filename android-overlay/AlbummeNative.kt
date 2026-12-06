package __PKG__

import android.Manifest
import android.content.ContentUris
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Address
import android.location.Geocoder
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.ExifInterface
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.Bundle
import android.util.Base64
import android.util.Size
import android.os.Handler
import android.os.Looper
import android.provider.DocumentsContract
import android.provider.MediaStore
import android.webkit.JavascriptInterface
import android.webkit.MimeTypeMap
import android.webkit.WebView
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/** Own provider so we never clash with the file provider Tauri generates. */
class AlbummeFileProvider : FileProvider()

/**
 * Camera, GPS and Gallery for the web UI. Kotlin only fetches a temp file (+ GPS);
 * the Rust `import_photo` command moves it into app storage and records it.
 * Results go to the page through [drain], so a photo taken while Android killed
 * the app in the background is still delivered after restart.
 */
private const val TRANSPARENT_PIXEL = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="

class AlbummeNative(private val act: ComponentActivity) {
    private var web: WebView? = null
    private val io = Executors.newSingleThreadExecutor()
    private val thumbIo = Executors.newSingleThreadExecutor { r -> Thread(r).apply { priority = Thread.MIN_PRIORITY } } // own queue: thousands of thumbs must not delay camera/backup work
    private val ui = Handler(Looper.getMainLooper())
    private val outbox = ArrayList<JSONObject>()
    private val prefs get() = act.getSharedPreferences("albumme_pending", Context.MODE_PRIVATE)

    private val camera = act.registerForActivityResult(ActivityResultContracts.TakePicture()) { ok -> onCamera(ok) }
    // System photo picker = thumbnail grid. It hides the photo's GPS by default, so [onGallery]
    // reads the original through MediaStore (needs the media-location permission asked in pickGallery).
    private val gallery = act.registerForActivityResult(ActivityResultContracts.PickMultipleVisualMedia()) { uris -> onGallery(uris) }
    private val galleryPerm = act.registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { openPicker() }
    private fun canReadPhotos() = ContextCompat.checkSelfPermission(act,
        if (Build.VERSION.SDK_INT >= 33) Manifest.permission.READ_MEDIA_IMAGES else Manifest.permission.READ_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED

    private fun openPicker() {
        // shortcut: without photo permission (or Android 9-) use the system picker, whose photos carry no GPS
        if (!canReadPhotos() || Build.VERSION.SDK_INT < 29) return launchGallery()
        val album = prefs.getString("galleryAlbum", "") ?: ""
        js("window.openGalleryPicker(" + JSONObject.quote(album) + ")")
    }

    private fun launchGallery() = gallery.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
    // Backup / restore: the customer picks a folder (SAF); [onTree] does the work for the pending mode.
    private val tree = act.registerForActivityResult(ActivityResultContracts.OpenDocumentTree()) { uri -> onTree(uri) }
    private val locationPerm = act.registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { launchCamera() }


    fun attach(w: WebView) {
        web = w
        // Registered here (after Tauri's own AppPlugin callback, which would call webView.goBack()
        // or close the app) because the newest callback runs first.
        act.onBackPressedDispatcher.addCallback(act, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                w.evaluateJavascript("(window.nativeBack ? (window.nativeBack(), 1) : 0)") { r -> if (r != "1") act.finish() }
            }
        })
        w.addJavascriptInterface(Bridge(), "AndroidNative")
    }

    inner class Bridge {
        @JavascriptInterface fun takePhoto(albumId: String, albumNames: String) = act.runOnUiThread {
            prefs.edit().putString("album", albumId).putString("names", albumNames).apply()
            if (hasLocationPermission()) launchCamera()
            else locationPerm.launch(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION))
        }

        @JavascriptInterface fun pickGallery(albumId: String) = act.runOnUiThread {
            prefs.edit().putString("galleryAlbum", albumId).apply()
            val need = mediaPermissions().filter { ContextCompat.checkSelfPermission(act, it) != PackageManager.PERMISSION_GRANTED }
            if (need.isEmpty()) openPicker() else galleryPerm.launch(need.toTypedArray())
        }

        /** All photos as [[id, takenMillis, folder]...], newest taken first, to window.onImageIndex (the UI filters by folder). Sorted here, not by the provider. */
        @JavascriptInterface fun listImageIndex() {
            io.execute {
                val rows = ArrayList<Pair<LongArray, String>>()
                try {
                    act.contentResolver.query(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, arrayOf(MediaStore.Images.Media._ID, MediaStore.Images.Media.DATE_TAKEN, MediaStore.Images.Media.DATE_ADDED, MediaStore.Images.Media.DATE_MODIFIED, MediaStore.Images.Media.RELATIVE_PATH),
                        null, null, null)?.use { c ->
                        while (c.moveToNext()) {
                            // DATE_TAKEN is often 0/null (copied files): fall back to added, then modified (seconds -> ms)
                            val t = c.getLong(1).takeIf { it > 0 } ?: (c.getLong(2) * 1000).takeIf { it > 0 } ?: (c.getLong(3) * 1000)
                            rows.add(Pair(longArrayOf(c.getLong(0), t), c.getString(4) ?: ""))
                        }
                    }
                } catch (_: Exception) {}
                rows.sortWith(compareByDescending<Pair<LongArray, String>> { it.first[1] }.thenByDescending { it.first[0] })
                val out = JSONArray()
                rows.forEach { out.put(JSONArray().put(it.first[0]).put(it.first[1]).put(it.second)) }
                js("window.onImageIndex(" + JSONObject.quote(out.toString()) + ")")
            }
        }

        /** Thumbnails for the given MediaStore ids as {id: dataUri} to window.onThumbs; a failed one becomes a blank pixel. */
        @JavascriptInterface fun loadThumbs(idsJson: String) {
            io.execute {
                val out = JSONObject()
                try {
                    val base = MediaStore.Images.Media.EXTERNAL_CONTENT_URI
                    val ids = JSONArray(idsJson)
                    for (i in 0 until ids.length()) {
                        val id = ids.getLong(i)
                        val thumb = try {
                            val bmp = act.contentResolver.loadThumbnail(ContentUris.withAppendedId(base, id), Size(256, 256), null)
                            val bos = java.io.ByteArrayOutputStream()
                            bmp.compress(Bitmap.CompressFormat.JPEG, 70, bos)
                            "data:image/jpeg;base64," + Base64.encodeToString(bos.toByteArray(), Base64.NO_WRAP)
                        } catch (_: Exception) { TRANSPARENT_PIXEL }
                        out.put(id.toString(), thumb)
                    }
                } catch (_: Exception) {}
                js("window.onThumbs(" + JSONObject.quote(out.toString()) + ")")
            }
        }

        /** Imports the chosen photos (MediaStore ids) as originals, GPS included. */
        @JavascriptInterface fun importImages(albumId: String, idsJson: String) {
            prefs.edit().putString("galleryAlbum", albumId).apply()
            val ids = JSONArray(idsJson)
            onGallery((0 until ids.length()).map { ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, ids.getLong(it)) })
        }

        /** Backup: Rust already wrote the manifest at [manifestPath]; ask for a target folder, then copy. */
        @JavascriptInterface fun deleteGalleryFolder(namesJson: String) { io.execute { this@AlbummeNative.deleteGalleryFolder(namesJson) } }

        @JavascriptInterface fun deleteGalleryCopies(namesJson: String) { io.execute { this@AlbummeNative.deleteGalleryCopies(namesJson) } }

        @JavascriptInterface fun renameGalleryFolder(o: String, n: String) { io.execute { this@AlbummeNative.renameGalleryFolder(o, n) } }

        @JavascriptInterface fun makeThumbs(json: String) { thumbIo.execute { this@AlbummeNative.makeThumbs(json) } }

        @JavascriptInterface fun exportPhotos(json: String) { io.execute { this@AlbummeNative.exportPhotos(json) } }

        @JavascriptInterface fun galleryGranted(): Boolean = prefs.getString("galtree", null) != null

        /** One-time grant for Pictures/Albumme GPS so empty album folders can be removed. */
        @JavascriptInterface fun grantGalleryFolder() = act.runOnUiThread {
            prefs.edit().putString("treeMode", "gal").apply()
            tree.launch(DocumentsContract.buildDocumentUri("com.android.externalstorage.documents", "primary:Pictures/Albumme GPS"))
        }

        @JavascriptInterface fun startBackup(manifestPath: String) = act.runOnUiThread {
            prefs.edit().putString("treeMode", "backup").putString("manifest", manifestPath).apply()
            tree.launch(null)
        }

        /** Restore: ask for the backup folder (or the folder that holds Albummy_Backup_*), copy it for Rust. */
        @JavascriptInterface fun startRestore() = act.runOnUiThread {
            prefs.edit().putString("treeMode", "restore").apply()
            tree.launch(null)
        }

        /** Returns finished results as a JSON array and empties the outbox. */
        @JavascriptInterface fun drain(): String = synchronized(outbox) {
            val a = JSONArray(outbox); outbox.clear(); a.toString()
        }

        /** Same behaviour as Albummy v1.1.8: system chooser with image(s) + text; see doShare. */
        @JavascriptInterface fun share(json: String) {
            io.execute {
                try { doShare(JSONObject(json)) }
                catch (e: Exception) { js("showToast(" + JSONObject.quote("แชร์ไม่สำเร็จ: " + (e.message ?: "")) + ")") }
            }
        }

        /** Installed build number (versionCode), shown on the home screen so we can tell which APK is running. */
        @JavascriptInterface fun appBuild(): String = try {
            androidx.core.content.pm.PackageInfoCompat.getLongVersionCode(act.packageManager.getPackageInfo(act.packageName, 0)).toString()
        } catch (_: Exception) { "?" }

        /** Stable per-device id (survives reinstall while the app signing key stays the same); licenses are bound to it. */
        @JavascriptInterface fun deviceId(): String =
            (android.provider.Settings.Secure.getString(act.contentResolver, android.provider.Settings.Secure.ANDROID_ID) ?: "UNKNOWN").uppercase()

        @JavascriptInterface fun exitApp() = act.runOnUiThread { act.finish() }

        @JavascriptInterface fun openExternalUrl(url: String) {
            if (!url.startsWith("https://") && !url.startsWith("http://")) return
            act.runOnUiThread {
                act.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            }
        }
    }

    /** Photo access + permission to read the location stored inside photos. */
    private fun mediaPermissions(): List<String> = buildList {
        add(if (Build.VERSION.SDK_INT >= 33) Manifest.permission.READ_MEDIA_IMAGES else Manifest.permission.READ_EXTERNAL_STORAGE)
        if (Build.VERSION.SDK_INT >= 29) add(Manifest.permission.ACCESS_MEDIA_LOCATION)
    }

    private fun openOriginal(u: Uri): java.io.InputStream? {
        if (Build.VERSION.SDK_INT >= 29) try {
            val media = try { MediaStore.getMediaUri(act, u) } catch (_: Exception) { null } ?: u
            act.contentResolver.openInputStream(MediaStore.setRequireOriginal(media))?.let { return it }
        } catch (_: Exception) {} // no permission / not a media URI: fall back to the (location-stripped) stream
        return act.contentResolver.openInputStream(u)
    }

    private fun hasLocationPermission() =
        ContextCompat.checkSelfPermission(act, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED ||
            ContextCompat.checkSelfPermission(act, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

    private fun pendingDir() = File(act.filesDir, "pending").apply { mkdirs() }

    private fun launchCamera() {
        val f = File(pendingDir(), "cam-${System.currentTimeMillis()}.jpg")
        prefs.edit().putString("file", f.absolutePath).apply()
        val uri = FileProvider.getUriForFile(act, act.packageName + ".albummefiles", f)
        startWarmup()
        camera.launch(uri)
    }

    private fun onCamera(ok: Boolean) {
        val f = File(prefs.getString("file", "") ?: "")
        val album = prefs.getString("album", "") ?: ""
        val names = prefs.getString("names", "[]") ?: "[]"
        prefs.edit().remove("file").apply()
        stopWarmup()
        val warm = warmBest
        if (!ok || !f.isFile || f.length() == 0L) { f.delete(); return }
        js("showToast('กำลังหาพิกัด GPS...')")
        io.execute {
            val loc = currentFix(warm)
            val addr = loc?.let { geocode(it) }
            if (loc != null) writeGps(f, loc)
            exportToPictures(f, names)
            val item = JSONObject().put("path", f.absolutePath)
            if (loc != null) item.put("lat", loc.latitude).put("lng", loc.longitude)
            if (addr != null) item.put("address", addr)
            deliver(JSONObject().put("albumId", album).put("kind", "camera").put("items", JSONArray().put(item)))
        }
    }

    private fun onGallery(uris: List<Uri>) {
        if (uris.isEmpty()) return
        val album = prefs.getString("galleryAlbum", "") ?: ""
        io.execute {
            val items = JSONArray()
            for (u in uris) try {
                val mime = act.contentResolver.getType(u)
                val ext = MimeTypeMap.getSingleton().getExtensionFromMimeType(mime) ?: "jpg"
                val f = File(pendingDir(), "gal-${System.nanoTime()}.$ext")
                if (!copyFrom(openOriginal(u), f)) continue
                val item = JSONObject().put("path", f.absolutePath)
                // Only photos that carry GPS in their own EXIF get a position; never "where I am now".
                var pos = readGps(f)
                if (pos == null) { // picker URI came back redacted: ask MediaStore for the same photo's original
                    val id = u.lastPathSegment?.toLongOrNull()
                    if (id != null && Build.VERSION.SDK_INT >= 29) {
                        val alt = MediaStore.setRequireOriginal(ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, id))
                        if (copyFrom(try { act.contentResolver.openInputStream(alt) } catch (_: Exception) { null }, f)) pos = readGps(f)
                    }
                }
                if (pos != null) item.put("lat", pos[0].toDouble()).put("lng", pos[1].toDouble())
                items.put(item)
            } catch (_: Exception) {}
            deliver(JSONObject().put("albumId", album).put("kind", "gallery").put("items", items)
                .put("skipped", uris.size - items.length()))
        }
    }

    private fun safeName(n: String): String =
        n.replace(Regex("[^\\w\\sก-๙-]"), "").trim().replace(Regex("\\s+"), "_").ifEmpty { "photo" }

    /** modes: "send" (images + text), "lineImage" (JPEG only), "text" (message only). */
    private fun doShare(o: JSONObject) {
        val mode = o.getString("mode")
        val message = o.optString("message")
        val album = safeName(o.optString("albumName"))
        val dir = File(act.cacheDir, "share").apply { deleteRecursively(); mkdirs() }
        val intent: Intent
        if (mode == "text") {
            intent = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, message)
        } else {
            val paths = o.getJSONArray("paths")
            val files = (0 until paths.length()).map { i ->
                val src = File(paths.getString(i))
                // Albummy v1.1.8 shared ".jpeg" files and Telegram then sent them as files, not photos
                val ext = src.extension.ifEmpty { "jpg" }.lowercase().let { if (it == "jpg") "jpeg" else it }
                val cm = if (o.optBoolean("embed")) o.optJSONArray("comments")?.optString(i, "")?.trim().orEmpty() else ""
                val num = (i + 1).toString().padStart(3, '0')
                if (cm.isNotEmpty()) embedComment(src, cm, File(dir, if (mode == "lineImage") "${album}_LINE_${System.currentTimeMillis()}.jpg" else "${album}_$num.jpeg"))
                else if (mode == "lineImage") lineJpeg(src, File(dir, "${album}_LINE_${System.currentTimeMillis()}.jpg"))
                // Telegram sends any URI ending ".jpg" as a compressed photo; ".jpeg" + a non-image type goes as a file.
                else src.copyTo(File(dir, "${album}_$num.${if (ext == "jpg") "jpeg" else ext}"), true)
            }
            val uris = ArrayList(files.map { FileProvider.getUriForFile(act, act.packageName + ".albummefiles", it) })
            intent = if (uris.size == 1) Intent(Intent.ACTION_SEND).putExtra(Intent.EXTRA_STREAM, uris[0])
                     else Intent(Intent.ACTION_SEND_MULTIPLE).putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris)
            intent.type = if (mode == "lineImage") "image/jpeg" else "*/*" // not "image/*": Telegram/WhatsApp then send the original file, not a recompressed photo
            if (mode == "send" && message.isNotEmpty()) intent.putExtra(Intent.EXTRA_TEXT, message)
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        val chooser = Intent.createChooser(intent, o.optString("title")).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        ui.post { act.startActivity(chooser) }
    }

    /** 400 px JPEG thumbnails in <photo dir>/thumbs/<file>.jpg for the grids (full-size originals made big albums lag). Existing ones are skipped. */
    private fun makeThumbs(json: String) {
        val a = JSONArray(json)
        for (i in 0 until a.length()) try {
            val src = File(a.getString(i))
            val t = File(src.parentFile, "thumbs/${src.name}.jpg")
            if (t.exists() || !src.exists()) continue
            t.parentFile?.mkdirs()
            val b = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            BitmapFactory.decodeFile(src.absolutePath, b)
            var s = 1
            while (minOf(b.outWidth, b.outHeight) / (s * 2) >= 400) s *= 2
            val raw = BitmapFactory.decodeFile(src.absolutePath, BitmapFactory.Options().apply { inSampleSize = s }) ?: continue
            val rot = when (ExifInterface(src.absolutePath).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1)) { 6 -> 90f; 3 -> 180f; 8 -> 270f; else -> 0f }
            val k = 400f / maxOf(raw.width, raw.height)
            val m = android.graphics.Matrix().apply { if (k < 1f) postScale(k, k); postRotate(rot) }
            val bmp = Bitmap.createBitmap(raw, 0, 0, raw.width, raw.height, m, true)
            val tmp = File(t.path + ".tmp") // write then rename: a half-written thumb must never be shown
            tmp.outputStream().use { bmp.compress(Bitmap.CompressFormat.JPEG, 80, it) }
            tmp.renameTo(t)
            if (bmp !== raw) raw.recycle(); bmp.recycle()
        } catch (_: Throwable) {}
    }

    /** Copy of the photo with the comment drawn in a white strip under it, left-aligned (the stored original is untouched; GPS EXIF is not carried over). */
    private fun embedComment(src: File, text: String, dest: File): File {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeFile(src.absolutePath, bounds)
        var sample = 1
        while (maxOf(bounds.outWidth, bounds.outHeight) / sample > 4096) sample *= 2
        val raw = BitmapFactory.decodeFile(src.absolutePath, BitmapFactory.Options().apply { inSampleSize = sample })
            ?: throw IllegalStateException("อ่านรูปไม่ได้")
        // honour the EXIF rotation so the strip goes under what the person sees
        val rot = when (ExifInterface(src.absolutePath).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1)) { 6 -> 90f; 3 -> 180f; 8 -> 270f; else -> 0f }
        val bmp = if (rot == 0f) raw else Bitmap.createBitmap(raw, 0, 0, raw.width, raw.height, android.graphics.Matrix().apply { postRotate(rot) }, true)
        val w = bmp.width
        val pad = w / 36
        val paint = android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply { color = android.graphics.Color.BLACK; textSize = w / 24f }
        val layout = android.text.StaticLayout.Builder.obtain(text, 0, text.length, paint, w - 2 * pad)
            .setAlignment(android.text.Layout.Alignment.ALIGN_NORMAL).build()
        val out = Bitmap.createBitmap(w, bmp.height + layout.height + 2 * pad, Bitmap.Config.ARGB_8888)
        val cv = android.graphics.Canvas(out)
        cv.drawColor(android.graphics.Color.WHITE)
        cv.drawBitmap(bmp, 0f, 0f, null)
        cv.translate(pad.toFloat(), (bmp.height + pad).toFloat())
        layout.draw(cv)
        dest.outputStream().use { out.compress(Bitmap.CompressFormat.JPEG, 95, it) }
        if (bmp !== raw) raw.recycle(); bmp.recycle(); out.recycle()
        return dest
    }

    /** JPEG for LINE. Already-JPEG files are copied untouched (no quality loss, no memory spike). */
    private fun lineJpeg(src: File, dest: File): File {
        if (src.extension.lowercase() in listOf("jpg", "jpeg")) return src.copyTo(dest, true)
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeFile(src.absolutePath, bounds)
        var sample = 1 // shortcut: longest side capped near 4096 px to avoid out-of-memory on non-JPEG sources
        while (maxOf(bounds.outWidth, bounds.outHeight) / sample > 4096) sample *= 2
        val bmp = BitmapFactory.decodeFile(src.absolutePath, BitmapFactory.Options().apply { inSampleSize = sample })
            ?: throw IllegalStateException("อ่านรูปไม่ได้")
        dest.outputStream().use { bmp.compress(Bitmap.CompressFormat.JPEG, 95, it) }
        bmp.recycle()
        return dest
    }

    private fun dms(v: Double): String {
        val a = Math.abs(v); val d = a.toInt(); val m = ((a - d) * 60).toInt()
        val sec = ((a - d) * 60 - m) * 60
        return "$d/1,$m/1,${(sec * 10000).toLong()}/10000"
    }

    /** Puts the position into the JPEG itself, so gallery apps and shared originals carry it. */
    private fun writeGps(f: File, l: Location) {
        try {
            val e = ExifInterface(f.absolutePath)
            e.setAttribute(ExifInterface.TAG_GPS_LATITUDE, dms(l.latitude))
            e.setAttribute(ExifInterface.TAG_GPS_LATITUDE_REF, if (l.latitude >= 0) "N" else "S")
            e.setAttribute(ExifInterface.TAG_GPS_LONGITUDE, dms(l.longitude))
            e.setAttribute(ExifInterface.TAG_GPS_LONGITUDE_REF, if (l.longitude >= 0) "E" else "W")
            e.saveAttributes()
        } catch (_: Exception) {}
    }

    private fun folderName(n: String) = n.replace(Regex("[\\\\/:*?\"<>|]"), "").trim().trimEnd('.').ifEmpty { "album" }

    /**
     * Copy of every camera photo in the phone's Pictures (visible in Gallery, survives uninstall):
     * Pictures/Albumme GPS/<album>/<sub album>/<album>-<sub album>-001.jpg, numbered per folder.
     */
    private fun exportToPictures(f: File, namesJson: String) {
        // shortcut: Android 10+ only (MediaStore RELATIVE_PATH); older phones just skip the copy
        if (Build.VERSION.SDK_INT < 29) return
        try {
            val arr = JSONArray(namesJson)
            val folders = (0 until arr.length()).map { folderName(arr.getString(it)) }
            val rel = ("Pictures/Albumme GPS/" + folders.joinToString("/")).trimEnd('/') + "/"
            val base = folders.joinToString("-").ifEmpty { "Albumme" }
            val cr = act.contentResolver
            var next = 1
            cr.query(
                MediaStore.Images.Media.EXTERNAL_CONTENT_URI, arrayOf(MediaStore.Images.Media.DISPLAY_NAME),
                "${MediaStore.Images.Media.RELATIVE_PATH} = ?", arrayOf(rel), null
            )?.use { c ->
                val re = Regex("^" + Regex.escape(base) + "-(\\d+)\\.jpg$")
                while (c.moveToNext()) re.find(c.getString(0))?.let { next = maxOf(next, it.groupValues[1].toInt() + 1) }
            }
            val values = ContentValues().apply {
                put(MediaStore.Images.Media.DISPLAY_NAME, "$base-${next.toString().padStart(3, '0')}.jpg")
                put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
                put(MediaStore.Images.Media.RELATIVE_PATH, rel)
                put(MediaStore.Images.Media.IS_PENDING, 1)
            }
            val uri = cr.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values) ?: return
            cr.openOutputStream(uri)?.use { o -> f.inputStream().use { it.copyTo(o) } }
            cr.update(uri, ContentValues().apply { put(MediaStore.Images.Media.IS_PENDING, 0) }, null, null)
            // remember which gallery copy belongs to this photo (Rust keeps the file name), so deleting it in the app removes the copy too
            val map = JSONObject(prefs.getString("galmap", "{}") ?: "{}")
            prefs.edit().putString("galmap", map.put(f.name, uri.toString()).toString()).apply()
        } catch (_: Exception) {}
    }

    /** Deletes the whole Pictures/Albumme GPS/<names...> folder: every gallery copy under it, then the emptied directories. */
    private fun deleteGalleryFolder(namesJson: String) {
        if (Build.VERSION.SDK_INT < 29) return
        try {
            val arr = JSONArray(namesJson)
            val parts = (0 until arr.length()).map { folderName(arr.getString(it)) }
            if (parts.isEmpty()) return
            val rel = "Pictures/Albumme GPS/" + parts.joinToString("/") + "/"
            val cr = act.contentResolver
            val ids = ArrayList<Long>()
            cr.query(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, arrayOf(MediaStore.Images.Media._ID, MediaStore.Images.Media.RELATIVE_PATH),
                "${MediaStore.Images.Media.RELATIVE_PATH} LIKE ?", arrayOf("Pictures/Albumme GPS/%"), null)?.use { c ->
                while (c.moveToNext()) if ((c.getString(1) ?: "").startsWith(rel)) ids.add(c.getLong(0))
            }
            for (id in ids) try { cr.delete(ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, id), null, null) } catch (_: Exception) {}
            // shortcut: File.delete on shared storage may be refused by scoped storage; then an empty folder stays (best effort)
            val dir = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES), "Albumme GPS/" + parts.joinToString("/"))
            dir.walkBottomUp().filter { it.isDirectory }.forEach { try { it.delete() } catch (_: Exception) {} }
            sweepEmptyFolders()
        } catch (_: Exception) {}
    }

    /**
     * Android refuses File.delete on shared storage, so empty folders are removed through the one-time folder grant
     * (Settings > pick Pictures/Albumme GPS). Without the grant they stay (harmless; Gallery hides empty folders).
     */
    private fun sweepEmptyFolders() {
        val t = prefs.getString("galtree", null)?.let { Uri.parse(it) } ?: return
        try {
            fun sweep(id: String, isRoot: Boolean): Boolean {
                val kids = children(t, id)
                var left = kids.count { !it.isDir }
                for (d in kids.filter { it.isDir }) if (!sweep(d.id, false)) left++
                if (left == 0 && !isRoot) {
                    DocumentsContract.deleteDocument(act.contentResolver, DocumentsContract.buildDocumentUriUsingTree(t, id))
                    return true
                }
                return left == 0
            }
            sweep(DocumentsContract.getTreeDocumentId(t), true)
        } catch (_: Exception) {}
    }

    /** Moves the gallery copies to the renamed album's folder (and renames the files); same media ids, so the delete map stays valid. */
    private fun renameGalleryFolder(oldJson: String, newJson: String) {
        if (Build.VERSION.SDK_INT < 29) return
        try {
            val o = JSONArray(oldJson).let { a -> (0 until a.length()).map { folderName(a.getString(it)) } }
            val n = JSONArray(newJson).let { a -> (0 until a.length()).map { folderName(a.getString(it)) } }
            val root = "Pictures/Albumme GPS/"
            val oldRel = root + o.joinToString("/") + "/"
            val cr = act.contentResolver
            val rows = ArrayList<Triple<Long, String, String>>()
            cr.query(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, arrayOf(MediaStore.Images.Media._ID, MediaStore.Images.Media.RELATIVE_PATH, MediaStore.Images.Media.DISPLAY_NAME),
                "${MediaStore.Images.Media.RELATIVE_PATH} LIKE ?", arrayOf("$root%"), null)?.use { c ->
                while (c.moveToNext()) if ((c.getString(1) ?: "").startsWith(oldRel)) rows.add(Triple(c.getLong(0), c.getString(1), c.getString(2) ?: ""))
            }
            for ((id, rel, name) in rows) try {
                val parts = rel.removePrefix(root).trim('/').split("/")
                val newParts = n + parts.drop(o.size)
                val oldBase = parts.joinToString("-")
                val v = ContentValues().apply {
                    put(MediaStore.Images.Media.RELATIVE_PATH, root + newParts.joinToString("/") + "/")
                    if (name.startsWith("$oldBase-")) put(MediaStore.Images.Media.DISPLAY_NAME, newParts.joinToString("-") + name.removePrefix(oldBase))
                }
                cr.update(ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, id), v, null, null)
            } catch (_: Exception) {}
            sweepEmptyFolders()
        } catch (_: Exception) {}
    }

    /** Photos brought in by a restore get their gallery copies too: [{path, names:[main, sub?]}]. */
    private fun exportPhotos(json: String) {
        val a = JSONArray(json)
        for (i in 0 until a.length()) try {
            val o = a.getJSONObject(i)
            exportToPictures(File(o.getString("path")), o.getJSONArray("names").toString())
        } catch (_: Exception) {}
    }

    /** Deletes the Pictures copies of the given app photo file names; copies we did not create (or lost after reinstall) are skipped. */
    private fun deleteGalleryCopies(namesJson: String) {
        try {
            val names = JSONArray(namesJson)
            val map = JSONObject(prefs.getString("galmap", "{}") ?: "{}")
            for (i in 0 until names.length()) {
                val n = names.getString(i)
                val u = map.optString(n)
                if (u.isEmpty()) continue
                try { act.contentResolver.delete(Uri.parse(u), null, null) } catch (_: Exception) {}
                map.remove(n)
            }
            prefs.edit().putString("galmap", map.toString()).apply()
        } catch (_: Exception) {}
    }

    /** Copies [input] over [f] (via a temp file, so a failed copy never damages [f]). */
    private fun copyFrom(input: java.io.InputStream?, f: File): Boolean {
        if (input == null) return false
        val tmp = File(f.path + ".part")
        return try {
            input.use { i -> tmp.outputStream().use { o -> i.copyTo(o) } }
            tmp.renameTo(f) || (f.delete() && tmp.renameTo(f))
        } catch (_: Exception) { tmp.delete(); false }
    }

    private fun readGps(f: File): FloatArray? = try {
        val o = FloatArray(2)
        if (ExifInterface(f.absolutePath).getLatLong(o)) o else null
    } catch (_: Exception) { null }

    private class Doc(val id: String, val name: String, val isDir: Boolean)

    private fun children(tree: Uri, parentId: String): List<Doc> {
        val out = ArrayList<Doc>()
        val u = DocumentsContract.buildChildDocumentsUriUsingTree(tree, parentId)
        val cols = arrayOf(DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME, DocumentsContract.Document.COLUMN_MIME_TYPE)
        act.contentResolver.query(u, cols, null, null, null)?.use { c ->
            while (c.moveToNext()) out.add(Doc(c.getString(0), c.getString(1) ?: "", c.getString(2) == DocumentsContract.Document.MIME_TYPE_DIR))
        }
        return out
    }

    /** Files directly in the folder first, then those in sub-folders (depth-limited). */
    private fun filesUnder(tree: Uri, id: String, depth: Int): List<Doc> {
        val all = children(tree, id)
        return all.filter { !it.isDir } + if (depth > 0) all.filter { it.isDir }.flatMap { filesUnder(tree, it.id, depth - 1) } else emptyList()
    }

    private fun progress(kind: String, done: Int, total: Int) = js("window.onBackupProgress && window.onBackupProgress('$kind',$done,$total)")

    private fun onTree(uri: Uri?) {
        val mode = prefs.getString("treeMode", "") ?: ""
        if (uri == null) { if (mode != "gal") deliver(JSONObject().put("kind", mode + "Done").put("cancelled", true)); return }
        if (mode == "gal") {
            act.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
            prefs.edit().putString("galtree", uri.toString()).apply()
            io.execute { sweepEmptyFolders(); deliver(JSONObject().put("kind", "galDone")) }
            return
        }
        io.execute {
            try { if (mode == "backup") doBackup(uri) else if (mode == "restore") doRestore(uri) }
            catch (e: Exception) { deliver(JSONObject().put("kind", mode + "Done").put("error", e.message ?: "เกิดข้อผิดพลาด")) }
        }
    }

    /** Images first, data.json last: a folder that has data.json is a complete backup. */
    private fun doBackup(tree: Uri) {
        val data = JSONObject(File(prefs.getString("manifest", "") ?: "").readText())
        val photos = data.getJSONArray("photos")
        val cr = act.contentResolver
        val root = DocumentsContract.getTreeDocumentId(tree)
        val name = "Albummy_Backup_" + SimpleDateFormat("yyyy-MM-dd_HH-mm-ss", Locale.US).format(Date())
        val dir = DocumentsContract.createDocument(cr, DocumentsContract.buildDocumentUriUsingTree(tree, root), DocumentsContract.Document.MIME_TYPE_DIR, name)
            ?: throw Exception("สร้างโฟลเดอร์สำรองไม่ได้")
        var saved = 0; var failed = 0
        for (i in 0 until photos.length()) {
            val p = photos.getJSONObject(i)
            if (p.optBoolean("hasFile")) try {
                val ext = p.optString("backupExt", "jpg")
                val mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext) ?: "application/octet-stream"
                val dest = DocumentsContract.createDocument(cr, dir, mime, p.getString("id") + "." + ext) ?: throw Exception("create")
                cr.openOutputStream(dest)?.use { out -> File(p.getString("path")).inputStream().use { it.copyTo(out) } } ?: throw Exception("write")
                saved++
            } catch (_: Exception) { failed++ }
            if (i % 5 == 0) progress("backup", i, photos.length())
        }
        val json = DocumentsContract.createDocument(cr, dir, "application/json", "data.json") ?: throw Exception("เขียน data.json ไม่ได้")
        cr.openOutputStream(json)?.use { it.write(data.toString().toByteArray(Charsets.UTF_8)) } ?: throw Exception("เขียน data.json ไม่ได้")
        deliver(JSONObject().put("kind", "backupDone").put("saved", saved).put("failed", failed).put("folder", name))
    }

    /** Copies the backup into a temp folder (Rust cannot read SAF); Rust merges it and deletes the folder. */
    private fun doRestore(tree: Uri) {
        val root = DocumentsContract.getTreeDocumentId(tree)
        var folder = root
        var files = children(tree, root)
        if (files.none { it.name == "data.json" }) {
            val sub = files.filter { it.isDir && it.name.startsWith("Albummy_Backup_") }.maxByOrNull { it.name }
                ?: throw Exception("ไม่พบไฟล์สำรอง (data.json) ในโฟลเดอร์ที่เลือก")
            folder = sub.id
            files = children(tree, folder)
            if (files.none { it.name == "data.json" }) throw Exception("ไม่พบไฟล์สำรอง (data.json) ในโฟลเดอร์ที่เลือก")
        }
        pendingDir().listFiles()?.filter { it.name.startsWith("restore-") }?.forEach { it.deleteRecursively() }
        val tmp = File(pendingDir(), "restore-${System.currentTimeMillis()}").apply { mkdirs() }
        val list = filesUnder(tree, folder, 2).distinctBy { it.name } // images may sit in a sub-folder
        for ((i, d) in list.withIndex()) {
            if (!copyFrom(act.contentResolver.openInputStream(DocumentsContract.buildDocumentUriUsingTree(tree, d.id)), File(tmp, File(d.name.replace('\\', '/')).name)))
                throw Exception("อ่านไฟล์ ${d.name} ไม่ได้")
            if (i % 5 == 0) progress("restore", i, list.size)
        }
        deliver(JSONObject().put("kind", "restoreReady").put("dir", tmp.absolutePath))
    }

    private fun deliver(r: JSONObject) {
        synchronized(outbox) { outbox.add(r) }
        js("window.drainNative && window.drainNative()")
    }

    private fun js(code: String) = ui.post { web?.evaluateJavascript(code, null) }

    // GPS warm-up: starts when the camera opens, so a fix usually exists by the time the shutter is pressed.
    @Volatile private var warmBest: Location? = null
    private val warmListener = LocationListener { l -> val b = warmBest; if (b == null || l.accuracy <= b.accuracy) warmBest = l }

    private fun locationProviders(lm: LocationManager) = listOf(LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER)
        .filter { try { lm.isProviderEnabled(it) } catch (_: Exception) { false } }

    private fun startWarmup() {
        warmBest = null
        if (!hasLocationPermission()) return
        val lm = act.getSystemService(Context.LOCATION_SERVICE) as LocationManager
        try { locationProviders(lm).forEach { lm.requestLocationUpdates(it, 0L, 0f, warmListener, Looper.getMainLooper()) } } catch (_: SecurityException) {}
    }

    private fun stopWarmup() {
        try { (act.getSystemService(Context.LOCATION_SERVICE) as LocationManager).removeUpdates(warmListener) } catch (_: Exception) {}
    }

    /** Warm-up fix if it is good enough (<=100 m); else waits up to 5 s for <=50 m; falls back to the best seen or a fix younger than 2 minutes. */
    private fun currentFix(warm: Location?): Location? {
        if (warm != null && warm.accuracy <= 100f) return warm
        if (!hasLocationPermission()) return null
        val lm = act.getSystemService(Context.LOCATION_SERVICE) as LocationManager
        val providers = locationProviders(lm)
        if (providers.isEmpty()) return null
        var best: Location? = warm
        val done = CountDownLatch(1)
        val listener = object : LocationListener {
            override fun onLocationChanged(l: Location) {
                synchronized(this) { if (best == null || l.accuracy < best!!.accuracy) best = l }
                if (l.hasAccuracy() && l.accuracy <= 50f) done.countDown()
            }
        }
        try {
            providers.forEach { lm.requestLocationUpdates(it, 0L, 0f, listener, Looper.getMainLooper()) }
            done.await(5, TimeUnit.SECONDS)
        } catch (_: SecurityException) {
        } finally {
            try { lm.removeUpdates(listener) } catch (_: Exception) {}
        }
        synchronized(listener) { if (best != null) return best }
        return providers.mapNotNull { try { lm.getLastKnownLocation(it) } catch (_: SecurityException) { null } }
            .filter { System.currentTimeMillis() - it.time < 120_000 }
            .minByOrNull { it.accuracy }
    }

    /** Street address from the phone's geocoder; null when offline or unavailable. */
    private fun geocode(l: Location): String? = try {
        if (!Geocoder.isPresent()) null else {
            val g = Geocoder(act, Locale("th", "TH"))
            val list: List<Address>? = if (Build.VERSION.SDK_INT >= 33) {
                var out: List<Address>? = null
                val latch = CountDownLatch(1)
                g.getFromLocation(l.latitude, l.longitude, 1, object : Geocoder.GeocodeListener {
                    override fun onGeocode(addresses: MutableList<Address>) { out = addresses; latch.countDown() }
                    override fun onError(errorMessage: String?) { latch.countDown() }
                })
                latch.await(3, TimeUnit.SECONDS)
                out
            } else {
                @Suppress("DEPRECATION") g.getFromLocation(l.latitude, l.longitude, 1)
            }
            list?.firstOrNull()?.getAddressLine(0)
        }
    } catch (_: Exception) { null }
}
