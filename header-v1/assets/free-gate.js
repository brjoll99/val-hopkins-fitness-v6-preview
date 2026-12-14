/* Free resources email gate — shared by free.html and the 4 guide pages.
   One sign-up (stored in localStorage) unlocks all four guides.
   Review helpers: add ?unlock to any guide URL to preview it unlocked (nothing is stored);
   add ?relock to clear the saved unlock on this browser. */

// Connect email tool (e.g. Mailchimp / MailerLite / Formspree) here.
// Paste the form endpoint URL below. While it is empty, sign-ups are only stored on the visitor's own browser
// and the guide unlocks. When set, each sign-up is POSTed as JSON: {firstName, email, source, page, ts}.
const LEAD_ENDPOINT = "";

(function () {
  var KEY = "vhf_free_unlocked_v1", LEAD = "vhf_free_lead_v1";
  var root = document.documentElement;
  function get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { window.localStorage.removeItem(k); } catch (e) {} }

  if (/[?&]relock\b/.test(location.search)) { del(KEY); del(LEAD); root.classList.remove("fr-open"); }

  var content = document.querySelector("[data-content]");
  function open(focusNote) {
    root.classList.add("fr-open");
    if (content) { content.removeAttribute("inert"); }
    if (focusNote) {
      var note = document.querySelector(".fr-unlocked");
      if (note) { note.setAttribute("tabindex", "-1"); try { note.scrollIntoView({ behavior: "smooth", block: "start" }); note.focus({ preventScroll: true }); } catch (e) {} }
    }
  }
  if (get(KEY) === "1" || /[?&]unlock\b/.test(location.search)) open(false);

  var form = document.querySelector("[data-form]");
  if (!form) return;
  var email = form.querySelector('input[name="email"]'), first = form.querySelector('input[name="firstName"]');
  var hp = form.querySelector('input[name="company"]'), err = form.querySelector(".fr-err");
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var addr = (email.value || "").trim();
    if (!EMAIL_RE.test(addr)) {
      email.setAttribute("aria-invalid", "true");
      err.textContent = "Please enter a valid email address.";
      email.focus();
      return;
    }
    email.removeAttribute("aria-invalid");
    err.textContent = "";
    var lead = {
      firstName: (first.value || "").trim(),
      email: addr,
      source: document.body.getAttribute("data-guide") || "free",
      page: location.pathname.split("/").pop() || "",
      ts: new Date().toISOString()
    };
    if (!(hp && hp.value)) {            // honeypot: bots fill it, people don't
      set(LEAD, JSON.stringify(lead));
      if (LEAD_ENDPOINT) {
        try {
          fetch(LEAD_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify(lead),
            keepalive: true
          }).catch(function () {});
        } catch (x) {}
      }
    }
    set(KEY, "1");
    open(true);
  });
})();
