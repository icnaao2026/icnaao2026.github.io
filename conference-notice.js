(() => {
    "use strict";

    const storageKey = "icnaao-program-update-2026-12-14-dismissed";
    let dismissed = false;
    try { dismissed = localStorage.getItem(storageKey) === "yes"; } catch { /* Storage is optional. */ }

    const dialog = document.createElement("dialog");
    dialog.className = "conference-notice";
    dialog.setAttribute("aria-labelledby", "conference-notice-title");
    dialog.setAttribute("aria-describedby", "conference-notice-intro");
    dialog.innerHTML = `
        <h2 id="conference-notice-title" tabindex="-1">Program update · 14 December</h2>
        <p id="conference-notice-intro">Three talks have moved. All times are Bangkok time.</p>
        <ul class="conference-notice-changes">
            <li><strong>Tanakit Thianwan (FP-007)</strong> — 14 December, 15:05–15:25, Room 2 (LIB 114)</li>
            <li><strong>Ashis Bera (FP-013)</strong> — 14 December, 16:35–16:55, Room 1 (LIB 108)</li>
            <li><strong>Aphinan Photun (ML-007)</strong> — 16 December, 11:35–11:55, Room 1 (LIB 108)</li>
        </ul>
        <p>Use the web program for the latest schedule.</p>
        <div class="conference-notice-links">
            <a class="announcement-link" href="program.html">Conference program</a>
            <a class="announcement-link" href="assets/book_of_abstract.pdf">Book of Abstracts (PDF)</a>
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
