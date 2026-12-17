// Shows order alerts from the QVORZ admin, even when the admin tab is closed.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) {}
  event.waitUntil(
    self.registration.showNotification(d.title || "QVORZ", {
      body: d.body || "",
      tag: d.tag || "qvorz",
      icon: "/logo-mark-dark.png",
      badge: "/logo-mark-dark.png",
      data: { url: d.url || "/" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.indexOf(url) !== -1 && "focus" in c) return c.focus();
      }
      return self.clients.openWindow(url);
    })
  );
});
