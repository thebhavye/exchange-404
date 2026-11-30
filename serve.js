// Local server that mimics GitHub Pages: serves files under /exchange-404/, 404.html with status 404 otherwise.
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = __dirname, BASE = "/exchange-404/";
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".md": "text/plain" };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/" || p === "/exchange-404") { res.writeHead(301, { Location: BASE }); return res.end(); }
  let file = null;
  if (p.startsWith(BASE)) {
    let rel = p.slice(BASE.length);
    let f = path.join(ROOT, rel);
    if (f.startsWith(ROOT)) {
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
      if (fs.existsSync(f) && fs.statSync(f).isFile()) file = f;
    }
  }
  if (file) { res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" }); return fs.createReadStream(file).pipe(res); }
  res.writeHead(404, { "Content-Type": TYPES[".html"] });
  fs.createReadStream(path.join(ROOT, "404.html")).pipe(res);
}).listen(8404, () => console.log("http://localhost:8404/exchange-404/"));
