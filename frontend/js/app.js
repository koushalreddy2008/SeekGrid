
/* =====================================
   SEEK GRID
   Landing Page JavaScript
   File: frontend/js/app.js
===================================== */

"use strict";

// Sample search documents
const demoDocuments = [
    {
        title: "Introduction to Programming",
        description: "Learn programming fundamentals, algorithms and data structures.",
        category: "Programming"
    },
    {
        title: "Advanced Search Algorithms",
        description: "Explore inverted indexes, ranking and intelligent searching.",
        category: "Algorithms"
    },
    {
        title: "Data Structures Explained",
        description: "Understand arrays, linked lists, trees, graphs and hash tables.",
        category: "DSA"
    },
    {
        title: "Information Retrieval System",
        description: "Learn how modern search engines retrieve relevant documents.",
        category: "Search"
    },
    {
        title: "Web Development Guide",
        description: "Build modern websites using HTML, CSS and JavaScript.",
        category: "Development"
    }
];


/* =====================================
   1. Search Function
===================================== */

function performSearch() {

    const searchInput = document.getElementById("demoSearch");
    const resultsContainer = document.getElementById("demoResults");

    if (!searchInput || !resultsContainer) {
        console.error("Search elements not found!");
        return;
    }

    const query = searchInput.value.trim().toLowerCase();

    if (query.length === 0) {

        resultsContainer.textContent = "Please enter something to search.";

        return;
    }

    const keywords = query.split(/\s+/);

    // Calculate simple relevance scores
    const results = demoDocuments.map(doc => {

        const title = doc.title.toLowerCase();
        const description = doc.description.toLowerCase();
        const category = doc.category.toLowerCase();

        let score = 0;

        keywords.forEach(keyword => {

            if (title.includes(keyword)) {
                score += 3;
            }

            if (description.includes(keyword)) {
                score += 2;
            }

            if (category.includes(keyword)) {
                score += 2;
            }

        });

        return {
            ...doc,
            score: score
        };

    });

    // Keep matching documents only
    const filteredResults = results
        .filter(doc => doc.score > 0)
        .sort((a, b) => b.score - a.score);

    displayResults(filteredResults, resultsContainer);
}


/* =====================================
   2. Display Search Results
===================================== */

function displayResults(results, container) {

    container.replaceChildren();

    if (results.length === 0) {

        const message = document.createElement("p");

        message.textContent = "No results found. Try another keyword.";

        container.appendChild(message);

        return;
    }

    results.forEach(doc => {

        const card = document.createElement("div");

        card.className = "demo-result";

        const title = document.createElement("h3");
        title.textContent = doc.title;

        const description = document.createElement("p");
        description.textContent = doc.description;

        const category = document.createElement("small");
        category.textContent = "Category: " + doc.category;

        const score = document.createElement("p");
        score.textContent = "Relevance Score: " + doc.score;

        card.append(title, description, category, score);

        container.appendChild(card);

    });
}


/* =====================================
   3. Search Button Event
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const searchButton = document.getElementById("demoSearchBtn");

    const searchInput = document.getElementById("demoSearch");

    if (!searchButton || !searchInput) {
        console.error("Search button or input is missing!");
        return;
    }

    // Button click small change 
    searchButton.addEventListener("click", performSearch);

    // Press Enter to search
    searchInput.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {
            performSearch();
        }

    });

    console.log("SEEK GRID search initialized successfully!");

    
});
