(() => {
    "use strict";

    const form = document.getElementById("payment-email-filters");
    const search = document.getElementById("payment-email-search");
    const count = document.getElementById("payment-email-count");
    const empty = document.getElementById("payment-email-empty");
    const normalize = value => value.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase().trim();
    const people = Array.from(document.querySelectorAll("[data-payment-email]"), row => ({
        row,
        name: normalize(row.cells[0].textContent),
    }));

    function update() {
        const terms = normalize(search.value).split(/\s+/).filter(Boolean);
        let visible = 0;
        for (const person of people) {
            const matches = terms.every(term => person.name.includes(term));
            person.row.hidden = !matches;
            if (matches) visible++;
        }
        count.textContent = visible === people.length
            ? `Showing all ${people.length} registered participants.`
            : `Showing ${visible} of ${people.length} registered participants.`;
        empty.hidden = visible !== 0;
    }

    form.hidden = false;
    form.addEventListener("submit", event => event.preventDefault());
    form.addEventListener("input", update);
    form.addEventListener("reset", () => {
        search.value = "";
        update();
    });
    update();
})();
