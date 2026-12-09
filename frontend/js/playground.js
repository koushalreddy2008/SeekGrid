"use strict";

document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. HTML ELEMENTS
    // ==========================================

    const websiteSelect = document.getElementById("playgroundWebsite");
    const algorithmSelect = document.getElementById("rankingAlgorithm");
    const resultLimit = document.getElementById("resultLimit");

    const searchForm = document.getElementById("playgroundSearchForm");
    const searchInput = document.getElementById("playgroundSearchInput");
    const searchButton = document.getElementById("playgroundSearchBtn");

    const resultsContainer = document.getElementById("searchResults");
    const resultsFound = document.getElementById("resultsFound");
    const searchTime = document.getElementById("searchTime");
    const usedAlgorithm = document.getElementById("usedAlgorithm");
    const searchResultMessage = document.getElementById("searchResultMessage");

    const autocompleteContainer = document.getElementById("autocompleteContainer");
    const autocompleteList = document.getElementById("autocompleteList");

    const typoCorrection = document.getElementById("typoCorrection");
    const correctedQueryBtn = document.getElementById("correctedQueryBtn");


    // ==========================================
    // 2. STORAGE CONFIGURATION
    // ==========================================

    const STORAGE_KEYS = {
        websites: "seekgrid_websites",
        documents: "seekgrid_documents",
        searches: "seekgrid_searches"
    };


    function getStoredData(key) {

        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");

            return Array.isArray(data) ? data : [];

        } catch (error) {

            console.error("Storage error:", error);

            return [];
        }
    }


    function saveStoredData(key, data) {

        try {

            localStorage.setItem(key, JSON.stringify(data));

        } catch (error) {

            console.error("Unable to save data:", error);
        }
    }


    // ==========================================
    // 3. SAMPLE DOCUMENTS
    // ==========================================

    const demoDocuments = [

        {
            id: "demo1",
            title: "Introduction to Programming",
            description: "Learn programming fundamentals, algorithms and data structures.",
            category: "Programming"
        },

        {
            id: "demo2",
            title: "Advanced Search Algorithms",
            description: "Explore inverted indexes, BM25 ranking and intelligent searching.",
            category: "Algorithms"
        },

        {
            id: "demo3",
            title: "Data Structures Explained",
            description: "Understand arrays, linked lists, trees, graphs and hash tables.",
            category: "DSA"
        },

        {
            id: "demo4",
            title: "Information Retrieval System",
            description: "Learn how modern search engines retrieve relevant documents.",
            category: "Search"
        },

        {
            id: "demo5",
            title: "Web Development Guide",
            description: "Build modern websites using HTML, CSS and JavaScript.",
            category: "Development"
        },

        {
            id: "demo6",
            title: "JavaScript Programming",
            description: "Learn JavaScript functions, objects, arrays and web development.",
            category: "Programming"
        },

        {
            id: "demo7",
            title: "Machine Learning Basics",
            description: "Understand artificial intelligence, datasets and machine learning algorithms.",
            category: "Technology"
        }
    ];


    // ==========================================
    // 4. LOAD WEBSITES AND DOCUMENTS
    // ==========================================

    let websites = getStoredData(STORAGE_KEYS.websites);

    let documents = getStoredData(STORAGE_KEYS.documents);

    let selectedWebsite = "";

    let currentResults = [];


    function loadWebsites() {

        websiteSelect.replaceChildren();

        const defaultOption = document.createElement("option");

        defaultOption.value = "";
        defaultOption.textContent = "Select a website";

        websiteSelect.appendChild(defaultOption);

        websites.forEach(function (website) {

            const option = document.createElement("option");

            option.value = website.id;

            option.textContent = website.name || "Unnamed Website";

            websiteSelect.appendChild(option);
        });


        // Automatically select the first website.

        if (websites.length > 0) {

            websiteSelect.value = websites[0].id;

            selectedWebsite = websites[0].id;
        }
    }


    function getWebsiteDocuments() {

        // If no website is selected, show sample documents.

        if (!selectedWebsite) {
            return demoDocuments;
        }

        // Find documents belonging to the selected website.

        const websiteDocuments = documents.filter(function (doc) {

            return String(doc.websiteId) === String(selectedWebsite);
        });

        // Use sample documents if no documents are available.

        return websiteDocuments.length > 0
            ? websiteDocuments
            : demoDocuments;
    }


    // ==========================================
    // 5. PREPARE DOCUMENT TEXT
    // ==========================================

    function getDocumentText(doc) {

        return [

            doc.title || "",
            doc.description || doc.content || doc.text || "",
            doc.category || ""

        ].join(" ").toLowerCase();
    }


    function tokenize(text) {

        return text
            .toLowerCase()
            .match(/[a-z0-9]+/g) || [];
    }


    // ==========================================
    // 6. BM25 RANKING
    // ==========================================

    function calculateBM25(query, docs) {

        const k1 = 1.5;
        const b = 0.75;

        const queryWords = tokenize(query);

        if (queryWords.length === 0) {
            return [];
        }

        const totalDocs = docs.length;

        const docLengths = docs.map(function (doc) {

            return tokenize(getDocumentText(doc)).length;
        });

        const averageLength =
            docLengths.reduce((a, b) => a + b, 0) / totalDocs || 1;


        return docs.map(function (doc, index) {

            const words = tokenize(getDocumentText(doc));

            let score = 0;

            queryWords.forEach(function (word) {

                const frequency = words.filter(function (item) {

                    return item === word;

                }).length;

                if (frequency === 0) {
                    return;
                }

                const documentFrequency = docs.filter(function (item) {

                    return tokenize(getDocumentText(item)).includes(word);

                }).length;

                const idf = Math.log(
                    1 + (totalDocs - documentFrequency + 0.5) /
                    (documentFrequency + 0.5)
                );

                const lengthFactor =
                    frequency + k1 * (
                        1 - b + b * docLengths[index] / averageLength
                    );

                score += idf * (
                    frequency * (k1 + 1)
                ) / lengthFactor;

            });


            // Give extra weight to title matches.

            const title = tokenize(doc.title || "");

            queryWords.forEach(function (word) {

                if (title.includes(word)) {
                    score += 2;
                }

            });


            return {
                ...doc,
                score: score
            };

        });
    }


    // ==========================================
    // 7. TF-IDF RANKING
    // ==========================================

    function calculateTFIDF(query, docs) {

        const queryWords = tokenize(query);

        const totalDocs = docs.length;

        return docs.map(function (doc) {

            const words = tokenize(getDocumentText(doc));

            let score = 0;

            queryWords.forEach(function (word) {

                const frequency = words.filter(function (item) {

                    return item === word;

                }).length;

                if (frequency === 0) {
                    return;
                }

                const documentFrequency = docs.filter(function (item) {

                    return tokenize(getDocumentText(item)).includes(word);

                }).length;

                const tf = frequency / words.length;

                const idf = Math.log(
                    (totalDocs + 1) / (documentFrequency + 1)
                ) + 1;

                score += tf * idf;

            });


            // Give extra weight to title matches.

            const title = tokenize(doc.title || "");

            queryWords.forEach(function (word) {

                if (title.includes(word)) {
                    score += 0.5;
                }

            });


            return {
                ...doc,
                score: score
            };

        });
    }


    // ==========================================
    // 8. SEARCH FUNCTION
    // ==========================================

    function performSearch(query) {

        query = query.trim();

        if (!query) {

            searchResultMessage.textContent =
                "Please enter a search query.";

            return;
        }


        const startTime = performance.now();

        const docs = getWebsiteDocuments();

        const algorithm = algorithmSelect.value;

        let results;


        // Select ranking algorithm.

        if (algorithm === "tfidf") {

            results = calculateTFIDF(query, docs);

            usedAlgorithm.textContent = "TF-IDF";

        } else {

            results = calculateBM25(query, docs);

            usedAlgorithm.textContent = "BM25";
        }


        // Keep only matching documents.

        results = results
            .filter(function (doc) {

                return doc.score > 0;

            })
            .sort(function (a, b) {

                return b.score - a.score;
            });


        // Apply maximum result limit.

        const limit = Number(resultLimit.value) || 10;

        currentResults = results.slice(0, limit);


        // Display statistics.

        const endTime = performance.now();

        resultsFound.textContent = currentResults.length;

        searchTime.textContent =
            (endTime - startTime).toFixed(2) + " ms";


        searchResultMessage.textContent =
            currentResults.length + " results found for \"" + query + "\"";


        // Display results.

        displayResults(currentResults);

        // Save search history.

        saveSearchHistory(query, currentResults.length, algorithm);

        // Update typo correction.

        showTypoCorrection(query, docs);
    }


    // ==========================================
    // 9. DISPLAY SEARCH RESULTS
    // ==========================================

    function displayResults(results) {

        resultsContainer.replaceChildren();


        if (results.length === 0) {

            const empty = document.createElement("div");

            empty.className = "empty-state";

            const heading = document.createElement("h3");

            heading.textContent = "No Results Found";

            const message = document.createElement("p");

            message.textContent =
                "Try another keyword or check your spelling.";

            empty.append(heading, message);

            resultsContainer.appendChild(empty);

            return;
        }


        results.forEach(function (doc, index) {

            const card = document.createElement("div");

            card.className = "search-result-card";


            const heading = document.createElement("h3");

            heading.textContent = doc.title || "Untitled Document";


            const description = document.createElement("p");

            description.textContent =
                doc.description ||
                doc.content ||
                doc.text ||
                "No description available.";


            const category = document.createElement("small");

            category.textContent =
                "Category: " + (doc.category || "General");


            const score = document.createElement("span");

            score.className = "result-score";

            score.textContent =
                "Relevance Score: " + doc.score.toFixed(4);


            const rank = document.createElement("span");

            rank.className = "result-rank";

            rank.textContent = "Rank #" + (index + 1);


            card.append(
                rank,
                heading,
                description,
                category,
                score
            );

            resultsContainer.appendChild(card);

        });
    }


    // ==========================================
    // 10. AUTOCOMPLETE SUGGESTIONS
    // ==========================================

    function showAutocomplete(query) {

        autocompleteList.replaceChildren();

        query = query.trim().toLowerCase();


        if (!query) {

            autocompleteContainer.hidden = true;

            return;
        }


        const docs = getWebsiteDocuments();

        const suggestions = new Set();


        docs.forEach(function (doc) {

            const text = getDocumentText(doc);

            tokenize(text).forEach(function (word) {

                if (word.startsWith(query)) {
                    suggestions.add(word);
                }

            });


            if (
                doc.title &&
                doc.title.toLowerCase().includes(query)
            ) {

                suggestions.add(doc.title);
            }

        });


        const suggestionArray = Array.from(suggestions).slice(0, 5);


        if (suggestionArray.length === 0) {

            autocompleteContainer.hidden = true;

            return;
        }


        suggestionArray.forEach(function (suggestion) {

            const item = document.createElement("li");

            const button = document.createElement("button");

            button.type = "button";

            button.textContent = suggestion;

            button.addEventListener("click", function () {

                searchInput.value = suggestion;

                autocompleteContainer.hidden = true;

                performSearch(suggestion);
            });


            item.appendChild(button);

            autocompleteList.appendChild(item);

        });


        autocompleteContainer.hidden = false;
    }


    // ==========================================
    // 11. TYPO CORRECTION
    // ==========================================

    function editDistance(a, b) {

        const dp = Array.from(
            { length: a.length + 1 },
            () => Array(b.length + 1).fill(0)
        );


        for (let i = 0; i <= a.length; i++) {
            dp[i][0] = i;
        }

        for (let j = 0; j <= b.length; j++) {
            dp[0][j] = j;
        }


        for (let i = 1; i <= a.length; i++) {

            for (let j = 1; j <= b.length; j++) {

                if (a[i - 1] === b[j - 1]) {

                    dp[i][j] = dp[i - 1][j - 1];

                } else {

                    dp[i][j] = 1 + Math.min(
                        dp[i - 1][j],
                        dp[i][j - 1],
                        dp[i - 1][j - 1]
                    );
                }
            }
        }


        return dp[a.length][b.length];
    }


    function showTypoCorrection(query, docs) {

        typoCorrection.hidden = true;

        const queryWords = tokenize(query);

        const vocabulary = new Set();


        docs.forEach(function (doc) {

            tokenize(getDocumentText(doc)).forEach(function (word) {

                vocabulary.add(word);

            });

        });


        for (const word of queryWords) {

            // Ignore very short words.

            if (word.length < 4) {
                continue;
            }

            if (vocabulary.has(word)) {
                continue;
            }


            let bestWord = "";

            let bestDistance = Infinity;


            vocabulary.forEach(function (candidate) {

                if (Math.abs(candidate.length - word.length) > 2) {
                    return;
                }

                const distance = editDistance(word, candidate);

                if (distance < bestDistance) {

                    bestDistance = distance;

                    bestWord = candidate;
                }

            });


            // Suggest only a close spelling.

            if (bestDistance <= 2 && bestWord) {

                const correctedQuery = query.replace(
                    new RegExp(word, "i"),
                    bestWord
                );


                correctedQueryBtn.textContent = correctedQuery;

                typoCorrection.hidden = false;

                return;
            }
        }
    }


    // ==========================================
    // 12. SEARCH HISTORY
    // ==========================================

    function saveSearchHistory(query, count, algorithm) {

        const searches = getStoredData(STORAGE_KEYS.searches);

        searches.push({

            query: query,

            websiteId: selectedWebsite,

            results: count,

            algorithm: algorithm,

            timestamp: new Date().toISOString()

        });


        // Keep the latest 100 searches.

        saveStoredData(
            STORAGE_KEYS.searches,
            searches.slice(-100)
        );
    }


    // ==========================================
    // 13. EVENT LISTENERS
    // ==========================================

    searchForm.addEventListener("submit", function (event) {

        event.preventDefault();

        autocompleteContainer.hidden = true;

        searchButton.disabled = true;

        searchButton.textContent = "Searching...";


        try {

            performSearch(searchInput.value);

        } finally {

            searchButton.disabled = false;

            searchButton.textContent = "Search";
        }
    });


    // Autocomplete while typing.

    searchInput.addEventListener("input", function () {

        showAutocomplete(searchInput.value);
    });


    // Close autocomplete when clicking outside.

    document.addEventListener("click", function (event) {

        if (
            !autocompleteContainer.contains(event.target) &&
            event.target !== searchInput
        ) {

            autocompleteContainer.hidden = true;
        }
    });


    // Use corrected spelling.

    correctedQueryBtn.addEventListener("click", function () {

        searchInput.value = correctedQueryBtn.textContent;

        typoCorrection.hidden = true;

        performSearch(searchInput.value);
    });


    // Change website.

    websiteSelect.addEventListener("change", function () {

        selectedWebsite = websiteSelect.value;

        resultsContainer.innerHTML = `
            <div class="empty-state">
                <h3>Website Changed</h3>
                <p>Enter a query to search this website.</p>
            </div>
        `;

        resultsFound.textContent = "0";

        searchTime.textContent = "0 ms";

        searchResultMessage.textContent =
            "Select a search query to continue.";
    });


    // Change algorithm.

    algorithmSelect.addEventListener("change", function () {

        if (searchInput.value.trim()) {
            performSearch(searchInput.value);
        }
    });


    // Change result limit.

    resultLimit.addEventListener("change", function () {

        if (searchInput.value.trim()) {
            performSearch(searchInput.value);
        }
    });


    // ==========================================
    // 14. INITIALIZE PLAYGROUND
    // ==========================================

    loadWebsites();

    usedAlgorithm.textContent = "BM25";

    console.log("SEEK GRID Playground initialized successfully!");

});