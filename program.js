(() => {
    "use strict";

    const modes = document.getElementById("program-modes");
    const full = document.getElementById("program-full");
    const interactive = document.getElementById("program-interactive");
    const form = document.getElementById("program-filters");
    const search = document.getElementById("program-search");
    const day = document.getElementById("program-day");
    const room = document.getElementById("program-room");
    const count = document.getElementById("program-result-count");
    const empty = document.getElementById("program-empty");
    const results = document.getElementById("program-results");
    const normalize = value => value.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase().trim();
    let mode = "full";

    const fragment = document.createDocumentFragment();
    const talks = Array.from(full.querySelectorAll("[data-program-talk], [data-program-event]"), original => {
        const row = original.cloneNode(true);
        row.removeAttribute("id");
        fragment.append(row);
        const data = original.dataset;
        return {
            row,
            event: original.hasAttribute("data-program-event"),
            date: data.date,
            room: data.room,
            text: normalize([data.session, data.code, data.abstract, data.title, data.presenter].join(" ")),
        };
    });
    results.append(fragment);
    const totalTalks = talks.filter(talk => !talk.event).length;

    const sessionLinks = new Map();
    const placeholders = new Map();
    let expanded = null;
    for (const session of full.querySelectorAll(".program-session")) {
        const placeholder = document.createComment(session.id);
        session.before(placeholder);
        placeholders.set(session, placeholder);
        session.open = false;
    }
    for (const link of full.querySelectorAll('a[href^="#session-"]')) {
        const session = document.getElementById(link.hash.slice(1));
        if (!session) continue;
        sessionLinks.set(session, link);
        link.setAttribute("aria-controls", session.id);
        link.setAttribute("aria-expanded", "false");
    }
    full.classList.add("program-enhanced");

    function clearSessionHash() {
        const url = new URL(window.location.href);
        if (!url.hash.startsWith("#session-")) return;
        url.hash = "";
        try { window.history.replaceState(null, "", url); } catch { /* Local previews may restrict history. */ }
    }

    function closeSession(clearHash = false) {
        if (!expanded) return;
        const { session, row } = expanded;
        const restoreFocus = session.contains(document.activeElement);
        expanded = null;
        session.open = false;
        placeholders.get(session).after(session);
        row.remove();
        sessionLinks.get(session).setAttribute("aria-expanded", "false");
        if (restoreFocus) sessionLinks.get(session).focus({ preventScroll: true });
        if (clearHash) clearSessionHash();
    }

    function fitExpandedSession() {
        if (!expanded) return;
        const { row, wrapper } = expanded;
        if (wrapper.clientWidth) {
            row.style.setProperty("--program-session-width", `${Math.max(0, wrapper.clientWidth - 24)}px`);
        }
    }
    window.addEventListener("resize", fitExpandedSession);

    function expandSession(session, scroll = false) {
        if (expanded?.session !== session) {
            closeSession();
            const link = sessionLinks.get(session);
            if (!link) return;
            const timetable = link.closest(".program-timetable");
            const row = document.createElement("tr");
            row.className = "program-session-expansion";
            const cell = document.createElement("td");
            cell.colSpan = timetable.tHead.rows[0].cells.length;
            row.append(cell);
            link.closest("tr").after(row);
            cell.append(session);
            session.open = true;
            link.setAttribute("aria-expanded", "true");
            const wrapper = link.closest(".program-table-wrapper");
            expanded = { session, row, wrapper };
            fitExpandedSession();
            wrapper.scrollLeft = 0;
        }
        if (scroll) requestAnimationFrame(() => session.scrollIntoView({ block: "nearest" }));
    }

    function updateUrl() {
        const url = new URL(window.location.href);
        const hasFilters = search.value || day.value || room.value;
        for (const [key, value] of Object.entries({ mode: mode === "interactive" || hasFilters ? mode : "", q: search.value, day: day.value, room: room.value })) {
            if (value) url.searchParams.set(key, value);
            else url.searchParams.delete(key);
        }
        if (mode === "interactive") url.hash = "";
        // Local file previews may restrict history changes.
        try { window.history.replaceState(null, "", url); } catch { /* The filters still work. */ }
    }

    function update() {
        const terms = normalize(search.value).split(/\s+/).filter(Boolean);
        let visible = 0;
        let events = 0;
        for (const talk of talks) {
            const matches = terms.every(term => talk.text.includes(term))
                && (!day.value || talk.date === day.value)
                && (!room.value || talk.room === room.value);
            talk.row.hidden = !matches;
            if (matches) {
                if (talk.event) events++;
                else visible++;
            }
        }
        const eventCount = events ? ` · ${events} ${events === 1 ? "event" : "events"}` : "";
        count.textContent = (visible === totalTalks
            ? `Showing all ${totalTalks} talks`
            : `Showing ${visible} of ${totalTalks} talks`) + eventCount + ".";
        empty.hidden = visible + events !== 0;
        updateUrl();
    }

    function setMode(next) {
        mode = next;
        full.hidden = mode !== "full";
        interactive.hidden = mode !== "interactive";
        fitExpandedSession();
        for (const button of modes.querySelectorAll("[data-mode]")) {
            button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
        }
        updateUrl();
    }

    function readUrl() {
        const params = new URLSearchParams(window.location.search);
        search.value = params.get("q") || "";
        day.value = params.get("day") || "";
        room.value = params.get("room") || "";
        const next = params.get("mode") === "interactive" || (!params.has("mode") && (search.value || day.value || room.value)) ? "interactive" : "full";
        setMode(next);
        update();
    }

    modes.addEventListener("click", event => {
        const button = event.target.closest("[data-mode]");
        if (button) setMode(button.dataset.mode);
    });
    form.addEventListener("submit", event => event.preventDefault());
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    form.addEventListener("reset", () => {
        search.value = "";
        day.value = "";
        room.value = "";
        update();
    });
    function openLinkedSession() {
        const target = document.getElementById(window.location.hash.slice(1));
        if (!target || !full.contains(target)) {
            closeSession();
            return;
        }
        const wasHidden = full.hidden;
        const session = target.closest(".program-session");
        if (session) expandSession(session);
        else closeSession();
        setMode("full");
        if (wasHidden || session) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    }
    window.addEventListener("hashchange", openLinkedSession);
    window.addEventListener("popstate", () => {
        readUrl();
        openLinkedSession();
    });
    full.addEventListener("click", event => {
        const link = event.target.closest('a[href^="#session-"]');
        if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const session = document.getElementById(link.hash.slice(1));
        if (!session) return;
        event.preventDefault();
        if (expanded?.session === session) {
            closeSession(true);
        } else {
            expandSession(session, true);
            try { window.history.pushState(null, "", link.hash); } catch { /* Expansion still works locally. */ }
        }
    });
    full.addEventListener("toggle", event => {
        if (event.target === expanded?.session && !event.target.open) closeSession(true);
    }, true);
    modes.hidden = false;
    readUrl();
    openLinkedSession();
})();
