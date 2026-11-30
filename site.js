/* Site settings. Fill in the endpoints below to send forms to a service
   (Formspree, Web3Forms, etc.). While they are empty, the forms open the
   visitor's email app with the message ready to send to the address below. */
window.ASCENT = {
  email: "keith@ascentleadership.co",
  inquiryEndpoint: "",
  newsletterEndpoint: ""
};

(function () {
  var cfg = window.ASCENT;

  function say(form, msg, ok) {
    var el = form.querySelector(".status");
    if (!el) return;
    el.textContent = msg;
    el.style.color = ok ? "#1f6b3a" : "#A2392B";
    var dark = form.closest("section.dark");
    if (dark) el.style.color = ok ? "#BFE8CC" : "#F0C2B9";
  }

  function handle(form, endpoint, subject) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var hp = form.querySelector(".hp input");
      if (hp && hp.value) return; // bot trap
      var data = {};
      new FormData(form).forEach(function (v, k) { if (k !== "company_website") data[k] = v; });

      if (endpoint) {
        say(form, "Sending...", true);
        fetch(endpoint, {
          method: "POST",
          headers: { "Accept": "application/json", "Content-Type": "application/json" },
          body: JSON.stringify(data)
        }).then(function (r) {
          if (!r.ok) throw new Error("bad response");
          form.reset();
          say(form, "Thanks. I got it and I'll be in touch.", true);
        }).catch(function () {
          say(form, "That didn't go thru. Please email " + cfg.email + " instead.", false);
        });
        return;
      }

      var lines = Object.keys(data).map(function (k) {
        return (form.querySelector('[name="' + k + '"]') && form.querySelector('[name="' + k + '"]').dataset.label || k) + ": " + data[k];
      });
      window.location.href = "mailto:" + cfg.email +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(lines.join("\n"));
      say(form, "Your email app should open with this ready to send. If it doesn't, write to " + cfg.email + ".", true);
    });
  }

  document.querySelectorAll("form[data-kind='inquiry']").forEach(function (f) {
    handle(f, cfg.inquiryEndpoint, "Coaching inquiry from ascentleadership.co");
  });
  document.querySelectorAll("form[data-kind='newsletter']").forEach(function (f) {
    handle(f, cfg.newsletterEndpoint, "Add me to Field Notes");
  });

  /* Talk page: action checklist saved on this device only */
  var list = document.getElementById("actions");
  if (list) {
    var KEY = "ascent-talk-actions";
    var NOTE = "ascent-talk-commitment";
    var boxes = list.querySelectorAll("input[type=checkbox]");
    var bar = document.getElementById("bar");
    var count = document.getElementById("count");
    var note = document.getElementById("commitment");
    var mail = document.getElementById("mailme");

    function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function write(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

    var saved = [];
    try { saved = JSON.parse(read(KEY) || "[]"); } catch (e) { saved = []; }
    boxes.forEach(function (b, i) { b.checked = saved.indexOf(i) > -1; });
    if (note) note.value = read(NOTE) || "";

    function update() {
      var on = [];
      boxes.forEach(function (b, i) {
        b.closest("li").classList.toggle("done", b.checked);
        if (b.checked) on.push(i);
      });
      write(KEY, JSON.stringify(on));
      if (bar) bar.style.width = (on.length / boxes.length * 100) + "%";
      if (count) count.textContent = on.length + " of " + boxes.length + " done";
    }
    boxes.forEach(function (b) { b.addEventListener("change", update); });
    update();

    if (note) note.addEventListener("input", function () { write(NOTE, note.value); updateMail(); });

    function updateMail() {
      if (!mail) return;
      var picked = [];
      boxes.forEach(function (b) { if (b.checked) picked.push("- " + b.dataset.text); });
      var body = "My commitment:\n" + (note && note.value ? note.value : "(write yours here)") +
        "\n\nActions I'm working on:\n" + (picked.length ? picked.join("\n") : "(none checked yet)");
      mail.href = "mailto:?subject=" + encodeURIComponent("My commitment from the Talk Like It Matters talk") +
        "&body=" + encodeURIComponent(body);
    }
    boxes.forEach(function (b) { b.addEventListener("change", updateMail); });
    updateMail();
  }
})();
