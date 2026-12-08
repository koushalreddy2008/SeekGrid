
/* =====================================
   SEEK GRID - Landing Page JavaScript
   File: js/app.js
===================================== */

"use strict";

// Landing page demo data
const demoDocuments = [
    {
        title: "Introduction to Programming",
        description: "Learn programming fundamentals, algorithms and data structures.",
        category: "Programming",
        score: 9.8
    },
    {
        title: "Advanced Search Algorithms",
        description: "Explore inverted indexes, ranking and intelligent searching.",
        category: "Algorithms",
        score: 9.6
    },
    {
        title: "Data Structures Explained",
        description: "Understand arrays, linked lists, trees, graphs and hash tables.",
        category: "DSA",
        score: 9.4
    },
    {
        title: "Information Retrieval System",
        description: "Learn how modern search engines retrieve relevant documents.",
        category: "Search",
        score: 9.2
    },
    {
        title: "Web Development Guide",
        description: "Build modern websites using HTML, CSS and JavaScript.",
        category: "Development",
        score: 9.0
    }
];


// Show notification
function showNotification(message) {

    let notification = document.getElementById("notification");

    if (!notification) {

        notification = document.createElement("div");

        notification.id = "notification";

        notification.style.cssText = `
            position: fixed;
            bottom: 25px;
            right: 25px;
            padding: 14px 22px;
            background: #635bff;
            color: white;
            border-radius: 10px;
            z-index: 9999;
            box-shadow: 0 5px 20px rgba(0,0,0,0.15);
        `;

        document.body.appendChild(notification);
    }

    notification.textContent = message;
    notification.style.display = "block";

    clearTimeout(notification.timer);

    notification.timer = setTimeout(() => {
        notification.style.display = "none";
    }, 2500);
}


// Landing page search
function performDemoSearch(event) {

    event.preventDefault();

    const searchInput = document.querySelector("#demoSearchInput");
    const resultsContainer = document.querySelector("#demoResults");

    if (!searchInput || !resultsContainer) {
        return;
    }

    const query = searchInput.value.trim().toLowerCase();

    if (!query) {
        showNotification("Please enter a search query.");
        return;
    }

    const keywords = query.split(/\s+/);

    const results = demoDocuments
        .map(document => {

            const searchableText = (
                document.title + " " +
                document.description + " " +
                document.category
            ).toLowerCase();

            const score = keywords.reduce((total, keyword) => {

                if (document.title.toLowerCase().includes(keyword)) {
                    return total + 3;
                }

                if (searchableText.includes(keyword)) {
                    return total + 1;
                }

                return total;

            }, 0);

            return {
                ...document,
                matchScore: score
            };

        })
        .filter(document => document.matchScore > 0)
        .sort((a, b) => b.matchScore - a.matchScore);

    displayDemoResults(results, resultsContainer);
}


// Display demo results
function displayDemoResults(results, container) {

    container.innerHTML = "";

    if (results.length === 0) {

        container.innerHTML = `
            <div class="demo-result">
                <h3>No results found</h3>
                <p>Try another search keyword.</p>
            </div>
        `;

        return;
    }

    results.forEach(document => {

        const resultCard = document.createElement("div");

        resultCard.className = "demo-result";

        const title = document.createElement("h3");
        title.textContent = document.title;

        const description = document.createElement("p");
        description.textContent = document.description;

        const category = document.createElement("small");
        category.textContent =
            `${document.category} | Relevance: ${document.score}`;

        resultCard.append(title, description, category);

        container.appendChild(resultCard);
    });
}


// Smooth scrolling
function initializeSmoothScrolling() {

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", function (event) {

            const target = document.querySelector(
                this.getAttribute("href")
            );

            if (target) {

                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    });
}


// Search form initialization
function initializeSearch() {

    const searchForm = document.querySelector("#demoSearchForm");

    if (searchForm) {
        searchForm.addEventListener("submit", performDemoSearch);
    }
}


// Initialize application
document.addEventListener("DOMContentLoaded", function () {

    initializeSearch();

    initializeSmoothScrolling();

    console.log("SEEK GRID landing page loaded successfully.");

});
