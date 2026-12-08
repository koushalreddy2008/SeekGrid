
/* ==========================================
   SEEK GRID - Dashboard JavaScript
   File: frontend/js/dashboard.js
========================================== */

"use strict";

/* ==========================================
   1. Storage Configuration
========================================== */

const STORAGE_KEYS = {
    websites: "seekgrid_websites",
    documents: "seekgrid_documents",
    searches: "seekgrid_searches"
};


/* ==========================================
   2. Get Data from Local Storage
========================================== */

function getStoredData(key) {

    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error("Storage error:", error);
        return [];
    }

}


/* ==========================================
   3. Save Data to Local Storage
========================================== */

function saveStoredData(key, data) {

    localStorage.setItem(key, JSON.stringify(data));

}


/* ==========================================
   4. Display Dashboard Statistics
========================================== */

function updateDashboardStats() {

    const websites = getStoredData(STORAGE_KEYS.websites);

    const documents = getStoredData(STORAGE_KEYS.documents);

    const searches = getStoredData(STORAGE_KEYS.searches);

    const totalWebsites = document.getElementById("totalWebsites");

    const totalDocuments = document.getElementById("totalDocuments");

    const totalSearches = document.getElementById("totalSearches");


    if (totalWebsites) {
        totalWebsites.textContent = websites.length;
    }

    if (totalDocuments) {
        totalDocuments.textContent = documents.length;
    }

    if (totalSearches) {
        totalSearches.textContent = searches.length;
    }

}


/* ==========================================
   5. Display Recent Websites
========================================== */

function displayRecentWebsites() {

    const tableBody = document.getElementById("recentWebsitesTable");

    if (!tableBody) return;

    const websites = getStoredData(STORAGE_KEYS.websites);

    tableBody.replaceChildren();

    if (websites.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.className = "empty-state";
        cell.textContent = "No websites added yet. ";

        const link = document.createElement("a");
        link.href = "websites.html";
        link.textContent = "Add your first website";

        cell.appendChild(link);
        row.appendChild(cell);
        tableBody.appendChild(row);

        return;
    }

    // Display the latest five websites.
    const recentWebsites = websites.slice(-5).reverse();

    recentWebsites.forEach(website => {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = website.name || "Unnamed Website";

        const urlCell = document.createElement("td");

        const urlLink = document.createElement("a");

        urlLink.textContent = website.url || "N/A";

        // Only allow HTTP and HTTPS links.
        try {
            const parsedURL = new URL(website.url);

            if (["http:", "https:"].includes(parsedURL.protocol)) {
                urlLink.href = parsedURL.href;
                urlLink.target = "_blank";
                urlLink.rel = "noopener noreferrer";
            }
        } catch (error) {
            urlLink.removeAttribute("href");
        }

        urlCell.appendChild(urlLink);

        const documentCell = document.createElement("td");

        const websiteDocuments = getStoredData(
            STORAGE_KEYS.documents
        ).filter(doc => String(doc.websiteId) === String(website.id));

        documentCell.textContent = websiteDocuments.length;

        const statusCell = document.createElement("td");

        const status = document.createElement("span");

        status.className = "status-active";
        status.textContent = website.status || "Active";

        statusCell.appendChild(status);

        row.append(
            nameCell,
            urlCell,
            documentCell,
            statusCell
        );

        tableBody.appendChild(row);

    });

}


/* ==========================================
   6. Add Demo Data
========================================== */

function initializeDemoData() {

    if (!localStorage.getItem(STORAGE_KEYS.websites)) {

        const sampleWebsites = [
            {
                id: "website_1",
                name: "Example Website",
                url: "https://example.com",
                status: "Active"
            },
            {
                id: "website_2",
                name: "Documentation Portal",
                url: "https://developer.mozilla.org",
                status: "Active"
            }
        ];

        saveStoredData(
            STORAGE_KEYS.websites,
            sampleWebsites
        );

    }

    if (!localStorage.getItem(STORAGE_KEYS.documents)) {

        const sampleDocuments = [
            {
                id: "doc_1",
                websiteId: "website_1",
                title: "Introduction to Programming"
            },
            {
                id: "doc_2",
                websiteId: "website_1",
                title: "Search Algorithms"
            },
            {
                id: "doc_3",
                websiteId: "website_2",
                title: "JavaScript Documentation"
            }
        ];

        saveStoredData(
            STORAGE_KEYS.documents,
            sampleDocuments
        );

    }

    if (!localStorage.getItem(STORAGE_KEYS.searches)) {

        saveStoredData(
            STORAGE_KEYS.searches,
            []
        );

    }

}


/* ==========================================
   7. Dashboard Initialization
========================================== */

function initializeDashboard() {

    initializeDemoData();

    updateDashboardStats();

    displayRecentWebsites();

    console.log("SEEK GRID Dashboard loaded successfully!");

}


/* ==========================================
   8. Run Dashboard
========================================== */

document.addEventListener(
    "DOMContentLoaded",
    initializeDashboard
);
