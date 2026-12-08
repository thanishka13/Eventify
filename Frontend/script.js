document.addEventListener("DOMContentLoaded", function () {
    console.log("Welcome to Eventify!");

    const searchInput = document.getElementById("eventSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const eventCards = document.querySelectorAll(".event-card");

    function filterEvents() {
        const searchText = searchInput.value.toLowerCase().trim();
        const selectedCategory = categoryFilter.value;

        eventCards.forEach(function (card) {
            const eventName = card.querySelector("h3").textContent.toLowerCase();
            const eventCategory = card.dataset.category;

            const matchesSearch = eventName.includes(searchText);
            const matchesCategory =
                selectedCategory === "all" ||
                eventCategory === selectedCategory;

            card.style.display =
                matchesSearch && matchesCategory ? "" : "none";
        });
    }

    searchInput.addEventListener("input", filterEvents);
    categoryFilter.addEventListener("change", filterEvents);
});