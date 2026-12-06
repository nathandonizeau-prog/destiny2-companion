// Version mobile : enregistre le service worker et propose l'installation sur l'écran d'accueil.
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
(() => {
  const box = document.getElementById("install"); if (!box) return;
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  let seen = false; try { seen = localStorage.getItem("bs-install-no") === "1"; } catch (e) {}
  if (standalone || seen) return;
  const hide = () => { box.hidden = true; try { localStorage.setItem("bs-install-no", "1"); } catch (e) {} };
  document.getElementById("install-no").onclick = hide;
  let ev = null;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); ev = e; box.hidden = false; });
  document.getElementById("install-ok").onclick = async () => { if (!ev) return hide(); ev.prompt(); await ev.userChoice; ev = null; hide(); };
  addEventListener("appinstalled", hide);
  // iPhone / iPad : pas de bouton d'installation dans Safari, on explique le geste.
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) && !/CriOS|FxiOS/.test(navigator.userAgent)) {
    document.getElementById("install-t").textContent = "Pour l'avoir comme une appli : touche Partager puis « Sur l'écran d'accueil ».";
    document.getElementById("install-ok").hidden = true; box.hidden = false;
  }
})();
