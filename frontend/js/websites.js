"use strict";

document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. HTML ELEMENTS
    // ==========================================

    const addWebsiteForm = document.getElementById("addWebsiteForm");

    const websiteName = document.getElementById("websiteName");
    const websiteUrl = document.getElementById("websiteUrl");
    const websiteDescription = document.getElementById("websiteDescription");

    const websitesTableBody = document.getElementById("websitesTableBody");

    const websiteSearch = document.getElementById("websiteSearch");

    const websiteCount = document.getElementById("websiteCount");
    const activeWebsiteCount = document.getElementById("activeWebsiteCount");
    const websiteDocumentCount = document.getElementById("websiteDocumentCount");

    const addWebsiteSection = document.getElementById("addWebsiteSection");
    const openAddWebsiteBtn = document.getElementById("openAddWebsiteBtn");
    const cancelWebsiteBtn = document.getElementById("cancelWebsiteBtn");


    // ==========================================
    // 2. LOCAL STORAGE
    // ==========================================

    const WEBSITE_KEY = "seekgrid_websites";
    const DOCUMENT_KEY = "seekgrid_documents";


    function getData(key) {

        try {

            const data = JSON.parse(localStorage.getItem(key) || "[]");

            return Array.isArray(data) ? data : [];

        } catch (error) {

            console.error("Storage error:", error);

            return [];
        }
    }


    function saveData(key, data) {

        try {

            localStorage.setItem(key, JSON.stringify(data));

        } catch (error) {

            console.error("Unable to save data:", error);
        }
    }


    // ==========================================
    // 3. WEBSITE STATISTICS
    // ==========================================

    function updateStatistics() {

        const websites = getData(WEBSITE_KEY);
        const documents = getData(DOCUMENT_KEY);

        websiteCount.textContent = websites.length;

        activeWebsiteCount.textContent = websites.filter(function (website) {

            return website.status === "Active";

        }).length;

        websiteDocumentCount.textContent = documents.length;
    }


    // ==========================================
    // 4. DISPLAY WEBSITE TABLE
    // ==========================================

    function displayWebsites(searchText = "") {

        const websites = getData(WEBSITE_KEY);

        websitesTableBody.replaceChildren();

        const filteredWebsites = websites.filter(function (website) {

            const name = (website.name || "").toLowerCase();
            const url = (website.url || "").toLowerCase();

            return name.includes(searchText.toLowerCase()) ||
                url.includes(searchText.toLowerCase());
        });


        if (filteredWebsites.length === 0) {

            const row = document.createElement("tr");

            const cell = document.createElement("td");

            cell.colSpan = 5;
            cell.className = "empty-state";

            cell.textContent = websites.length === 0
                ? "No websites added yet. Use the Add Website button to register your first website."
                : "No matching websites found.";

            row.appendChild(cell);

            websitesTableBody.appendChild(row);

            updateStatistics();

            return;
        }


        filteredWebsites.forEach(function (website) {

            const row = document.createElement("tr");


            // Website name and description

            const nameCell = document.createElement("td");

            const name = document.createElement("strong");

            name.textContent = website.name || "Unnamed Website";

            nameCell.appendChild(name);


            if (website.description) {

                const description = document.createElement("p");

                description.textContent = website.description;

                nameCell.appendChild(description);
            }


            // Website URL

            const urlCell = document.createElement("td");

            const urlLink = document.createElement("a");

            urlLink.textContent = website.url || "N/A";

            urlLink.href = website.url || "#";

            urlLink.target = "_blank";

            urlLink.rel = "noopener noreferrer";

            urlCell.appendChild(urlLink);


            // Document count

            const documentCell = document.createElement("td");

            const documents = getData(DOCUMENT_KEY);

            const count = documents.filter(function (doc) {

                return String(doc.websiteId) === String(website.id);

            }).length;

            documentCell.textContent = count;


            // Website status

            const statusCell = document.createElement("td");

            const status = document.createElement("span");

            status.className = "status-active";

            status.textContent = website.status || "Active";

            statusCell.appendChild(status);


            // Actions

            const actionCell = document.createElement("td");

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";

            deleteButton.className = "secondary-btn";

            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", function () {

                deleteWebsite(website.id);
            });

            actionCell.appendChild(deleteButton);


            // Add all cells

            row.append(
                nameCell,
                urlCell,
                documentCell,
                statusCell,
                actionCell
            );

            websitesTableBody.appendChild(row);

        });


        updateStatistics();
    }


    // ==========================================
    // 5. ADD NEW WEBSITE
    // ==========================================

    function addWebsite(event) {

        event.preventDefault();

        const name = websiteName.value.trim();
        const url = websiteUrl.value.trim();
        const description = websiteDescription.value.trim();


        if (!name || !url) {

            alert("Please enter website name and URL.");

            return;
        }


        // Validate URL

        let parsedURL;

        try {

            parsedURL = new URL(url);

        } catch (error) {

            alert("Please enter a valid website URL.");

            return;
        }


        if (!["http:", "https:"].includes(parsedURL.protocol)) {

            alert("Please enter a valid HTTP or HTTPS website URL.");

            return;
        }


        const websites = getData(WEBSITE_KEY);


        // Check for duplicate website

        const alreadyExists = websites.some(function (website) {

            try {

                return new URL(website.url).hostname.toLowerCase() ===
                    parsedURL.hostname.toLowerCase();

            } catch (error) {

                return false;
            }
        });


        if (alreadyExists) {

            alert("This website is already registered.");

            return;
        }


        // Create new website

        const newWebsite = {

            id: "website_" + Date.now(),

            name: name,

            url: parsedURL.href,

            description: description,

            status: "Active",

            createdAt: new Date().toISOString()
        };


        websites.push(newWebsite);


        // Save website

        saveData(WEBSITE_KEY, websites);


        // Reset form

        addWebsiteForm.reset();


        // Refresh website table

        displayWebsites();


        // Hide form after adding

        addWebsiteSection.hidden = true;


        alert("Website added successfully!");
    }


    // ==========================================
    // 6. DELETE WEBSITE
    // ==========================================

    function deleteWebsite(id) {

        const confirmDelete = confirm(
            "Are you sure you want to delete this website?"
        );

        if (!confirmDelete) {
            return;
        }


        const websites = getData(WEBSITE_KEY);


        const updatedWebsites = websites.filter(function (website) {

            return String(website.id) !== String(id);
        });


        saveData(WEBSITE_KEY, updatedWebsites);


        // Refresh table and statistics

        displayWebsites(websiteSearch.value);


        alert("Website deleted successfully!");
    }


    // ==========================================
    // 7. SEARCH WEBSITES
    // ==========================================

    websiteSearch.addEventListener("input", function () {

        displayWebsites(websiteSearch.value);
    });


    // ==========================================
    // 8. OPEN ADD WEBSITE FORM
    // ==========================================

    openAddWebsiteBtn.addEventListener("click", function () {

        addWebsiteSection.hidden = false;

        websiteName.focus();
    });


    // ==========================================
    // 9. CANCEL ADD WEBSITE
    // ==========================================

    cancelWebsiteBtn.addEventListener("click", function () {

        addWebsiteForm.reset();

        addWebsiteSection.hidden = true;
    });


    // ==========================================
    // 10. FORM SUBMISSION
    // ==========================================

    addWebsiteForm.addEventListener("submit", addWebsite);


    // ==========================================
    // 11. INITIALIZE PAGE
    // ==========================================

    // Hide the form initially.

    addWebsiteSection.hidden = true;

    // Load existing websites.

    displayWebsites();

    console.log("SEEK GRID Websites loaded successfully!");

});