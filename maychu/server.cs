// MVTC AI - local encrypted server. Uses only the .NET Framework that ships with Windows.
// The server never sees the password, the encryption key, file names or any document text:
// the browser encrypts (AES-256-GCM) before sending. The server stores opaque blobs.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;

namespace Mvtc
{
    public class Server
    {
        const long MaxBlob = 600L * 1024 * 1024;
        const int MaxJson = 64 * 1024;
        const int AbsoluteHours = 12;
        static readonly Regex Hex64 = new Regex("^[0-9a-f]{64}$", RegexOptions.CultureInvariant);
        static readonly string[] Cdn = {
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js",
            "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js",
            "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js",
            "https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js" };

        readonly string root, data, blobs, metaPath, logPath, host, origin;
        readonly object gate = new object();
        readonly Dictionary<string, KeyValuePair<string, byte[]>> site = new Dictionary<string, KeyValuePair<string, byte[]>>(StringComparer.Ordinal);
        // SHA-256 of every file the app serves, to notice when the app code changed since the last unlock
        readonly Dictionary<string, object> code = new Dictionary<string, object>(StringComparer.Ordinal);
        readonly Dictionary<string, DateTime> blockedLog = new Dictionary<string, DateTime>(StringComparer.Ordinal);
        Dictionary<string, object> meta;

        // One live session at a time. Only its hash is kept.
        byte[] sessHash; DateTime sessStart, sessSeen;

        class Http : Exception { public int Code; public Http(int c, string m) : base(m) { Code = c; } }

        public Server(string root, string data, int port)
        {
            this.root = Path.GetFullPath(root); this.data = Path.GetFullPath(data);
            blobs = Path.Combine(this.data, "kho"); metaPath = Path.Combine(this.data, "khoa.json"); logPath = Path.Combine(this.data, "nhatky.log");
            Directory.CreateDirectory(blobs);
            host = "localhost:" + port; origin = "http://" + host;
            LoadSite();
            // A damaged lock file must stop the server, never look like "first run"
            if (File.Exists(metaPath)) meta = new JavaScriptSerializer().Deserialize<Dictionary<string, object>>(File.ReadAllText(metaPath));
            else if (Directory.GetFiles(blobs).Length > 0) throw new InvalidOperationException("khoa.json is missing but encrypted data exists. Restore khoa.json from a backup.");
            foreach (var t in Directory.GetFiles(this.data, "*.tmp", SearchOption.AllDirectories)) File.Delete(t);
        }

        // Only these files can ever be served; request paths are looked up, never joined to a disk path.
        void LoadSite()
        {
            var types = new Dictionary<string, string> { { ".html", "text/html; charset=utf-8" }, { ".js", "text/javascript; charset=utf-8" }, { ".css", "text/css; charset=utf-8" }, { ".svg", "image/svg+xml" } };
            foreach (var dir in new[] { "brand", "css", "js" })
                foreach (var f in Directory.GetFiles(Path.Combine(root, dir), "*", SearchOption.AllDirectories))
                {
                    string type; if (!types.TryGetValue(Path.GetExtension(f).ToLowerInvariant(), out type)) continue;
                    site["/" + f.Substring(root.Length).TrimStart('\\', '/').Replace('\\', '/')] = new KeyValuePair<string, byte[]>(type, File.ReadAllBytes(f));
                }
            var html = File.ReadAllText(Path.Combine(root, "index.html"), Encoding.UTF8).Replace("<meta charset=\"utf-8\">", "<meta charset=\"utf-8\">\n<meta name=\"mvtc-server\" content=\"1\">");
            site["/"] = new KeyValuePair<string, byte[]>(types[".html"], Encoding.UTF8.GetBytes(html));
            foreach (var kv in site) code[kv.Key] = Hex(Sha(kv.Value.Value));
        }
        static string Hex(byte[] b) { var s = new StringBuilder(b.Length * 2); foreach (var x in b) s.Append(x.ToString("x2")); return s.ToString(); }

        // Files added, changed or removed since the code was last accepted. Old stores without a record accept the current code.
        List<string> Changed()
        {
            var list = new List<string>(); object o;
            if (meta == null || !meta.TryGetValue("code", out o) || !(o is IDictionary)) return list;
            var old = (IDictionary)o;
            foreach (var kv in code) if (!old.Contains(kv.Key) || (old[kv.Key] as string) != (string)kv.Value) list.Add(kv.Key == "/" ? "index.html" : kv.Key.TrimStart('/'));
            foreach (DictionaryEntry e in old) if (!code.ContainsKey((string)e.Key)) list.Add(((string)e.Key).TrimStart('/') + " (đã xoá)");
            list.Sort(StringComparer.Ordinal); return list;
        }

        public void Run(EventWaitHandle stop)
        {
            var l = new HttpListener(); l.Prefixes.Add(origin + "/"); l.IgnoreWriteExceptions = true; l.Start();
            Log("may chu bat");
            try
            {
                while (true)
                {
                    var ar = l.BeginGetContext(null, null);
                    if (WaitHandle.WaitAny(new[] { ar.AsyncWaitHandle, stop }) == 1) break;
                    HttpListenerContext c; try { c = l.EndGetContext(ar); } catch (HttpListenerException) { continue; }
                    ThreadPool.QueueUserWorkItem(_ => Handle(c));
                }
            }
            finally { Log("may chu tat"); l.Abort(); }
        }

        // Requests refused because they came from another page, another machine or a wrong host name: noted once a minute per reason
        void Blocked(string why)
        {
            lock (gate)
            {
                DateTime t; if (blockedLog.TryGetValue(why, out t) && (DateTime.UtcNow - t).TotalSeconds < 60) return;
                blockedLog[why] = DateTime.UtcNow;
            }
            Log("CHAN truy cap la (" + why + ")");
        }

        bool NoSend() { lock (gate) return meta == null || !meta.ContainsKey("send") || !(bool)meta["send"]; }

        void Headers(HttpListenerResponse r)
        {
            // Gửi ra mạng được bật: AI và tìm ảnh có giấy phép trên Wikimedia Commons (chỉ gửi từ khoá)
            var wiki = NoSend() ? "" : " https://commons.wikimedia.org https://upload.wikimedia.org";
            var connect = "'self' blob: data:" + (NoSend() ? "" : " https://api.anthropic.com https://api.openai.com https://generativelanguage.googleapis.com") + wiki;
            r.Headers["Content-Security-Policy"] = "default-src 'none'; script-src 'self' " + string.Join(" ", Cdn) +
                "; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:" + (NoSend() ? "" : " https://upload.wikimedia.org") + "; media-src data: blob:; connect-src " + connect +
                "; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'";
            r.Headers["X-Content-Type-Options"] = "nosniff";
            r.Headers["X-Frame-Options"] = "DENY";
            r.Headers["Referrer-Policy"] = "no-referrer";
            r.Headers["Cross-Origin-Opener-Policy"] = "same-origin";
            r.Headers["Cross-Origin-Resource-Policy"] = "same-origin";
            r.Headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), hid=(), bluetooth=(), midi=(), display-capture=(), clipboard-read=()";
            r.Headers["Origin-Agent-Cluster"] = "?1";
            r.Headers["X-DNS-Prefetch-Control"] = "off";
            r.Headers["X-Permitted-Cross-Domain-Policies"] = "none";
            r.Headers["Cache-Control"] = "no-store";
        }

        void Handle(HttpListenerContext c)
        {
            var q = c.Request; var r = c.Response;
            try
            {
                Headers(r);
                if (q.RemoteEndPoint == null || !IPAddress.IsLoopback(q.RemoteEndPoint.Address)) throw new Http(403, "local only");
                if (!string.Equals(q.Headers["Host"], host, StringComparison.OrdinalIgnoreCase)) throw new Http(421, "host"); // DNS rebinding
                var path = q.Url.AbsolutePath;
                if (path.StartsWith("/api/", StringComparison.Ordinal)) Api(q, r, path.Substring(5));
                else
                {
                    if (q.HttpMethod != "GET") throw new Http(405, "method");
                    if (path == "/index.html") path = "/";
                    KeyValuePair<string, byte[]> f; if (!site.TryGetValue(path, out f)) throw new Http(404, "not found");
                    Send(r, 200, f.Key, f.Value);
                }
            }
            catch (Http e) { if (e.Code == 403 || e.Code == 421) Blocked(e.Message); TryJson(r, e.Code, new Dictionary<string, object> { { "error", e.Message } }); }
            catch (Exception e) { Log("loi " + e.GetType().Name); TryJson(r, 500, new Dictionary<string, object> { { "error", "server" } }); }
            finally { try { r.Close(); } catch { } }
        }

        void Api(HttpListenerRequest q, HttpListenerResponse r, string p)
        {
            // Another web page cannot send this header without a CORS permission, which is never granted.
            if (q.Headers["X-MVTC"] != "1") throw new Http(403, "header");
            var o = q.Headers["Origin"]; if (o != null && o != origin) throw new Http(403, "origin");
            var sfs = q.Headers["Sec-Fetch-Site"]; if (sfs != null && sfs != "same-origin") throw new Http(403, "site");
            var m = q.HttpMethod;

            if (p == "status" && m == "GET")
            {
                lock (gate)
                {
                    if (meta == null) { Json(r, new Dictionary<string, object> { { "setup", false } }); return; }
                    Json(r, new Dictionary<string, object> { { "setup", true }, { "iter", meta["iter"] }, { "salt", meta["salt"] }, { "rsalt", meta["rsalt"] }, { "idle", Idle() }, { "changed", Changed() } });
                }
                return;
            }
            if (p == "setup" && m == "POST")
            {
                var b = Body(q);
                lock (gate)
                {
                    if (meta != null) throw new Http(409, "exists");
                    var n = new Dictionary<string, object> { { "v", 1 }, { "iter", Int(b, "iter", 600000, 10000000) }, { "fails", 0 }, { "until", "" }, { "send", false }, { "idle", 15 }, { "code", new Dictionary<string, object>(code) }, { "last", DateTime.UtcNow.ToString("o") }, { "bad", 0 } };
                    Put(n, "", b, "salt", "auth", "wrap"); Put(n, "r", b, "rsalt", "rauth", "rwrap");
                    SaveMeta(n); Log("tao kho");
                    Json(r, new Dictionary<string, object> { { "token", NewSession() } });
                }
                return;
            }
            if (p == "login" && m == "POST") { Login(Body(q), r); return; }

            Need(q);
            if (p == "ping" && m == "POST") { Json(r, Ok()); return; }
            if (p == "logout" && m == "POST") { lock (gate) sessHash = null; Log("khoa"); Json(r, Ok()); return; }
            if (p == "rekey" && m == "POST")
            {
                var b = Body(q);
                lock (gate)
                {
                    Guard();
                    if (!Check((b.ContainsKey("oldKind") && (b["oldKind"] as string) == "r") ? "r" : "", Str(b, "old", 44))) { Fail(); throw new Http(401, "password"); }
                    var n = new Dictionary<string, object>(meta); var which = b.ContainsKey("rsalt") ? "r" : "";
                    Put(n, which, b, which + "salt", which + "auth", which + "wrap"); n["fails"] = 0; n["until"] = "";
                    SaveMeta(n); Log(which == "r" ? "doi ma khoi phuc" : "doi mat khau");
                    Json(r, new Dictionary<string, object> { { "token", NewSession() } });
                }
                return;
            }
            if (p == "settings")
            {
                lock (gate)
                {
                    if (m == "POST")
                    {
                        var b = Body(q); var n = new Dictionary<string, object>(meta);
                        if (b.ContainsKey("send"))
                        {
                            if (!(b["send"] is bool)) throw new Http(400, "send");
                            // Opening the way out needs the password again, so a stolen session or injected script cannot do it alone
                            if ((bool)b["send"]) { Guard(); if (!Check("", Str(b, "auth", 44))) { Fail(); Log("bat gui ra ngoai: SAI mat khau"); throw new Http(401, "password"); } n = new Dictionary<string, object>(meta); }
                            n["send"] = b["send"]; Log((bool)b["send"] ? "cho phep gui toi AI" : "chan gui ra ngoai");
                        }
                        if (b.ContainsKey("idle")) n["idle"] = Int(b, "idle", 1, 120);
                        SaveMeta(n);
                    }
                    Json(r, new Dictionary<string, object> { { "send", meta["send"] }, { "idle", Idle() } });
                }
                return;
            }
            if (p == "log" && m == "GET")
            {
                string[] lines; lock (gate) lines = File.Exists(logPath) ? File.ReadAllLines(logPath) : new string[0];
                var last = new List<string>(); for (int i = Math.Max(0, lines.Length - 60); i < lines.Length; i++) last.Add(lines[i]);
                Json(r, new Dictionary<string, object> { { "log", last } }); return;
            }
            if (p == "blobs" && m == "GET")
            {
                var names = new List<string>(); foreach (var f in Directory.GetFiles(blobs)) if (Hex64.IsMatch(Path.GetFileName(f))) names.Add(Path.GetFileName(f));
                Json(r, new Dictionary<string, object> { { "names", names } }); return;
            }
            if (p.StartsWith("blob/", StringComparison.Ordinal))
            {
                var name = p.Substring(5); if (!Hex64.IsMatch(name)) throw new Http(400, "name");
                var file = Path.Combine(blobs, name);
                if (m == "GET")
                {
                    if (!File.Exists(file)) throw new Http(404, "not found");
                    using (var s = new FileStream(file, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete))
                    { r.ContentType = "application/octet-stream"; r.ContentLength64 = s.Length; s.CopyTo(r.OutputStream); }
                    return;
                }
                if (m == "DELETE") { lock (gate) if (File.Exists(file)) File.Delete(file); Json(r, Ok()); return; }
                if (m == "PUT")
                {
                    if (q.ContentLength64 > MaxBlob) throw new Http(413, "too large");
                    var tmp = Path.Combine(blobs, Guid.NewGuid().ToString("N") + ".tmp");
                    try
                    {
                        long n = 0; var buf = new byte[81920]; int k;
                        using (var s = new FileStream(tmp, FileMode.CreateNew, FileAccess.Write))
                        {
                            while ((k = q.InputStream.Read(buf, 0, buf.Length)) > 0) { n += k; if (n > MaxBlob) throw new Http(413, "too large"); s.Write(buf, 0, k); }
                            if (n < 30 || (q.ContentLength64 >= 0 && n != q.ContentLength64)) throw new Http(400, "size");
                            s.Flush(true);
                        }
                        lock (gate) { if (File.Exists(file)) File.Replace(tmp, file, null); else File.Move(tmp, file); }
                    }
                    finally { if (File.Exists(tmp)) File.Delete(tmp); }
                    Json(r, Ok()); return;
                }
            }
            throw new Http(404, "not found");
        }

        void Login(Dictionary<string, object> b, HttpListenerResponse r)
        {
            var pre = b.ContainsKey("kind") && (b["kind"] as string) == "r" ? "r" : "";
            lock (gate)
            {
                if (meta == null) throw new Http(409, "setup");
                Guard();
                if (!Check(pre, Str(b, "auth", 44))) { Fail(); Log("mo khoa SAI"); throw new Http(401, "password"); }
                // App code changed since last time: unlock only after the person says they updated it
                var ch = Changed(); var trust = b.ContainsKey("trust") && b["trust"] is bool && (bool)b["trust"];
                if (ch.Count > 0 && !trust) { Log("ma nguon app thay doi, cho xac nhan"); throw new Http(409, "code"); }
                object last, bad; meta.TryGetValue("last", out last); meta.TryGetValue("bad", out bad);
                var n = new Dictionary<string, object>(meta); n["fails"] = 0; n["until"] = ""; n["last"] = DateTime.UtcNow.ToString("o"); n["bad"] = 0;
                if (ch.Count > 0 || !meta.ContainsKey("code")) n["code"] = new Dictionary<string, object>(code);
                SaveMeta(n);
                if (ch.Count > 0) Log("chap nhan ma nguon moi: " + ch.Count + " tep");
                Log(pre == "r" ? "mo khoa bang ma khoi phuc" : "mo khoa");
                Json(r, new Dictionary<string, object> { { "token", NewSession() }, { "wrap", meta[pre + "wrap"] }, { "send", meta["send"] }, { "idle", Idle() }, { "prev", last as string ?? "" }, { "bad", bad == null ? 0 : Convert.ToInt32(bad) } });
            }
        }

        // Wrong passwords: 5 free tries, then 30s, 60s, 120s ... up to 1 hour. Survives a restart.
        void Guard()
        {
            var u = meta["until"] as string; DateTime t;
            if (!string.IsNullOrEmpty(u) && DateTime.TryParse(u, null, System.Globalization.DateTimeStyles.RoundtripKind, out t) && t > DateTime.UtcNow)
                throw new Http(429, ((int)Math.Ceiling((t - DateTime.UtcNow).TotalSeconds)).ToString());
        }
        void Fail()
        {
            var n = new Dictionary<string, object>(meta); int f = Convert.ToInt32(n["fails"]) + 1; n["fails"] = f;
            object bad; n["bad"] = (n.TryGetValue("bad", out bad) && bad != null ? Convert.ToInt32(bad) : 0) + 1; // wrong tries since the last good unlock
            if (f >= 5) n["until"] = DateTime.UtcNow.AddSeconds(Math.Min(3600, 30 * Math.Pow(2, Math.Min(f - 5, 10)))).ToString("o");
            SaveMeta(n);
        }

        void Need(HttpListenerRequest q)
        {
            var t = q.Headers["X-MVTC-Token"]; var now = DateTime.UtcNow;
            lock (gate)
            {
                if (sessHash == null || t == null || t.Length > 100 || !Same(sessHash, Sha(Encoding.ASCII.GetBytes(t)))) throw new Http(401, "session");
                if ((now - sessSeen).TotalMinutes > Idle() + 1 || (now - sessStart).TotalHours > AbsoluteHours) { sessHash = null; throw new Http(401, "session"); }
                sessSeen = now;
            }
        }
        string NewSession()
        {
            var b = Rnd(32); var t = Convert.ToBase64String(b); sessHash = Sha(Encoding.ASCII.GetBytes(t)); sessStart = sessSeen = DateTime.UtcNow; return t;
        }

        // The verifier is SHA-256(random salt + key derived in the browser by PBKDF2).
        void Put(Dictionary<string, object> n, string pre, Dictionary<string, object> b, string salt, string auth, string wrap)
        {
            var vs = Rnd(32);
            n[pre + "salt"] = Str(b, salt, 44); n[pre + "wrap"] = Str(b, wrap, 400);
            n[pre + "vs"] = Convert.ToBase64String(vs); n[pre + "vh"] = Convert.ToBase64String(Verifier(vs, Str(b, auth, 44)));
        }
        bool Check(string pre, string auth) { return Same(Convert.FromBase64String((string)meta[pre + "vh"]), Verifier(Convert.FromBase64String((string)meta[pre + "vs"]), auth)); }
        static byte[] Verifier(byte[] salt, string auth)
        {
            byte[] a; try { a = Convert.FromBase64String(auth); } catch (FormatException) { throw new Http(400, "format"); }
            if (a.Length != 32) throw new Http(400, "format");
            var x = new byte[salt.Length + a.Length]; Buffer.BlockCopy(salt, 0, x, 0, salt.Length); Buffer.BlockCopy(a, 0, x, salt.Length, a.Length); return Sha(x);
        }
        static byte[] Sha(byte[] b) { using (var h = SHA256.Create()) return h.ComputeHash(b); }
        static byte[] Rnd(int n) { var b = new byte[n]; using (var g = RandomNumberGenerator.Create()) g.GetBytes(b); return b; }
        static bool Same(byte[] a, byte[] b) { int d = a.Length ^ b.Length; for (int i = 0; i < a.Length && i < b.Length; i++) d |= a[i] ^ b[i]; return d == 0; }

        int Idle() { return Convert.ToInt32(meta["idle"]); }
        void SaveMeta(Dictionary<string, object> n)
        {
            var tmp = metaPath + ".tmp"; var bytes = Encoding.UTF8.GetBytes(new JavaScriptSerializer().Serialize(n));
            using (var s = new FileStream(tmp, FileMode.Create, FileAccess.Write)) { s.Write(bytes, 0, bytes.Length); s.Flush(true); }
            if (File.Exists(metaPath)) File.Replace(tmp, metaPath, null); else File.Move(tmp, metaPath);
            meta = n;
        }
        void Log(string s)
        {
            lock (gate) try
            {
                if (File.Exists(logPath) && new FileInfo(logPath).Length > 1000000) { var a = File.ReadAllLines(logPath); var keep = new string[2000]; Array.Copy(a, a.Length - 2000, keep, 0, 2000); File.WriteAllLines(logPath, keep); }
                File.AppendAllText(logPath, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + "\t" + s + "\r\n");
            }
            catch (IOException) { }
        }

        static Dictionary<string, object> Body(HttpListenerRequest q)
        {
            if (q.ContentLength64 > MaxJson) throw new Http(413, "too large");
            var ms = new MemoryStream(); var buf = new byte[8192]; int k;
            while ((k = q.InputStream.Read(buf, 0, buf.Length)) > 0) { ms.Write(buf, 0, k); if (ms.Length > MaxJson) throw new Http(413, "too large"); }
            Dictionary<string, object> d = null;
            try { d = new JavaScriptSerializer().Deserialize<Dictionary<string, object>>(Encoding.UTF8.GetString(ms.ToArray())); } catch (ArgumentException) { } catch (InvalidOperationException) { }
            if (d == null) throw new Http(400, "json"); return d;
        }
        static string Str(Dictionary<string, object> b, string k, int max) { object v; var s = b.TryGetValue(k, out v) ? v as string : null; if (string.IsNullOrEmpty(s) || s.Length > max) throw new Http(400, k); return s; }
        static int Int(Dictionary<string, object> b, string k, int lo, int hi) { object v; if (!b.TryGetValue(k, out v) || !(v is int) || (int)v < lo || (int)v > hi) throw new Http(400, k); return (int)v; }
        static Dictionary<string, object> Ok() { return new Dictionary<string, object> { { "ok", true } }; }
        static void Json(HttpListenerResponse r, Dictionary<string, object> o) { Send(r, 200, "application/json; charset=utf-8", Encoding.UTF8.GetBytes(new JavaScriptSerializer().Serialize(o))); }
        static void TryJson(HttpListenerResponse r, int code, Dictionary<string, object> o) { try { Send(r, code, "application/json; charset=utf-8", Encoding.UTF8.GetBytes(new JavaScriptSerializer().Serialize(o))); } catch { } }
        static void Send(HttpListenerResponse r, int code, string type, byte[] b) { r.StatusCode = code; r.ContentType = type; r.ContentLength64 = b.Length; r.OutputStream.Write(b, 0, b.Length); }
    }
}
