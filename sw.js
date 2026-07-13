const CACHE = "speakeasy-free-v2";   // <<< ΑΛΛΑΞΕ ΤΟΝ ΑΡΙΘΜΟ ΣΕ ΚΑΘΕ DEPLOY
const SHELL = ["/", "/index.html", "/room.html", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);

  // η μετάφραση πάντα από το δίκτυο
  if (u.hostname.includes("mymemory")) return;

  const isHTML =
    e.request.mode === "navigate" ||
    u.pathname.endsWith(".html") ||
    u.pathname === "/";

  if (isHTML) {
    // NETWORK-FIRST για HTML: κάθε deploy φαίνεται αμέσως.
    // Αν δεν υπάρχει δίκτυο, πέφτουμε πίσω στην cache.
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
          return res;
        })
        .catch(() => caches.match(e.request).then(r => r || caches.match("/index.html")))
    );
    return;
  }

  // CACHE-FIRST για τα υπόλοιπα (εικονίδια, manifest)
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
