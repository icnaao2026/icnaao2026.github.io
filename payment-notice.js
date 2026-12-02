(() => {
    "use strict";

    const storageKey = "icnaao-payment-restored-2026-12-02-dismissed";
    let dismissed = false;
    try { dismissed = localStorage.getItem(storageKey) === "yes"; } catch { /* Storage is optional. */ }

    const dialog = document.createElement("dialog");
    dialog.className = "payment-notice";
    dialog.setAttribute("aria-labelledby", "payment-notice-title");
    dialog.setAttribute("aria-describedby", "payment-notice-intro");
    dialog.innerHTML = `
        <h2 id="payment-notice-title" tabindex="-1">Payment Is Working Again</h2>
        <p id="payment-notice-intro">The technical issue has been resolved. <strong>Please complete your registration payment as soon as possible.</strong></p>
        <p><a class="announcement-link" href="https://pay.mathpayment.com/" target="_blank" rel="noopener noreferrer">Pay your registration fee</a></p>
        <p>Already paid? Thank you—no further payment is required.</p>
        <form method="dialog">
            <label class="payment-notice-preference"><input type="checkbox" id="payment-notice-dismiss"> <span>Don’t show this again</span></label>
            <button type="submit">Close notice</button>
        </form>`;
    document.body.append(dialog);
    const checkbox = dialog.querySelector("input");
    checkbox.checked = dismissed;

    function open() {
        if (typeof dialog.showModal !== "function") return;
        dialog.showModal();
        document.body.classList.add("payment-notice-open");
        dialog.querySelector("h2").focus();
    }

    dialog.addEventListener("close", () => {
        document.body.classList.remove("payment-notice-open");
        dismissed = checkbox.checked;
        try {
            if (dismissed) localStorage.setItem(storageKey, "yes");
            else localStorage.removeItem(storageKey);
        } catch { /* The notice can still be closed when storage is blocked. */ }
    });

    for (const button of document.querySelectorAll("[data-open-payment-notice]")) {
        button.hidden = false;
        button.addEventListener("click", open);
    }
    if (!dismissed) open();
})();
