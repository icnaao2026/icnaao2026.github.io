(() => {
    "use strict";

    const storageKey = "icnaao-conference-dates-2026-dismissed";
    let dismissed = false;
    try { dismissed = localStorage.getItem(storageKey) === "yes"; } catch { /* Storage is optional. */ }

    const dialog = document.createElement("dialog");
    dialog.className = "conference-notice";
    dialog.setAttribute("aria-labelledby", "conference-notice-title");
    dialog.setAttribute("aria-describedby", "conference-notice-intro");
    dialog.innerHTML = `
        <h2 id="conference-notice-title" tabindex="-1">ICNAAO 2026 · 14–16 December</h2>
        <p id="conference-notice-intro">The conference takes place on <strong>14–16 December 2026</strong> at the <strong>KMUTT Library Building (N10), Bang Mod Campus, Bangkok</strong>. The registration desk is outside LIB 108 on Level 1.</p>
        <div class="conference-notice-links">
            <a class="announcement-link" href="program.html">Conference program</a>
            <a class="announcement-link" href="assets/book_of_abstract.pdf">Book of Abstracts (PDF)</a>
            <a class="announcement-link" href="travel.html#venue">Venue map and directions</a>
        </div>
        <form method="dialog">
            <label class="conference-notice-preference"><input type="checkbox" id="conference-notice-dismiss"> <span>Don’t show this again</span></label>
            <button type="submit">Close notice</button>
        </form>`;
    document.body.append(dialog);
    const checkbox = dialog.querySelector("input");
    checkbox.checked = dismissed;

    function open() {
        if (typeof dialog.showModal !== "function") return;
        dialog.showModal();
        document.body.classList.add("conference-notice-open");
        dialog.querySelector("h2").focus();
    }

    dialog.addEventListener("close", () => {
        document.body.classList.remove("conference-notice-open");
        dismissed = checkbox.checked;
        try {
            if (dismissed) localStorage.setItem(storageKey, "yes");
            else localStorage.removeItem(storageKey);
        } catch { /* The notice can still be closed when storage is blocked. */ }
    });

    for (const button of document.querySelectorAll("[data-open-conference-notice]")) {
        button.hidden = false;
        button.addEventListener("click", open);
    }
    if (!dismissed) open();
})();
