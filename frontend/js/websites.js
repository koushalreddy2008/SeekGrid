"use strict";

document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. HTML ELEMENTS
    // ==========================================

    const websiteForm = document.getElementById("websiteForm");
    const websiteName = document.getElementById("websiteName");
    const websiteURL = document.getElementById("websiteURL");

    const websitesTable = document.getElementById("websitesTable");
    const websiteSearch = document.getElementById("websiteSearch");
    const totalWebsites = document.getElementById("totalWebsites");


    // ==========================================
    // 2. LOCAL STORAGE
    // ==========================================

    const STORAGE_KEY = "seekgrid_websites";

    function getWebsites() {

        try {

            return JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );

        } catch (error) {

            console.error("Storage error:", error);

            return [];
        }
    }


    function saveWebsites(websites) {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(websites)
        );
    }


    // ==========================================
    // 3. WEBSITE VALIDATION
    // ==========================================

    function validateURL(url) {

        try {

            const parsedURL = new URL(url);

            return ["http:", "https:"].includes(parsedURL.protocol);

        } catch (error) {

            return false;
        }
    }


    // ==========================================
    // 4. DISPLAY WEBSITES
    // ==========================================

    function displayWebsites(searchText = "") {

        const websites = getWebsites();

        websitesTable.replaceChildren();

        const filteredWebsites = websites.filter(function (website) {

            const name = (website.name || "").toLowerCase();

            const url = (website.url || "").toLowerCase();

            return name.includes(searchText.toLowerCase()) ||
                url.includes(searchText.toLowerCase());
        });


        if (totalWebsites) {

            totalWebsites.textContent = websites.length;
        }


        if (filteredWebsites.length === 0) {

            const row = document.createElement("tr");

            const cell = document.createElement("td");

            cell.colSpan = 5;

            cell.className = "empty-state";

            cell.textContent = websites.length === 0
                ? "No websites added yet."
                : "No matching websites found.";

            row.appendChild(cell);

            websitesTable.appendChild(row);

            return;
        }


        filteredWebsites.forEach(function (website) {

            const row = document.createElement("tr");


            // Website name

            const nameCell = document.createElement("td");

            nameCell.textContent = website.name;


            // Website URL

            const urlCell = document.createElement("td");

            const urlLink = document.createElement("a");

            urlLink.textContent = website.url;

            urlLink.href = website.url;

            urlLink.target = "_blank";

            urlLink.rel = "noopener noreferrer";

            urlCell.appendChild(urlLink);


            // Website status

            const statusCell = document.createElement("td");

            const status = document.createElement("span");

            status.className = "status-active";

            status.textContent = website.status || "Active";

            statusCell.appendChild(status);


            // Website documents

            const documentCell = document.createElement("td");

            const documents = JSON.parse(
                localStorage.getItem("seekgrid_documents") || "[]"
            );

            const websiteDocuments = documents.filter(function (doc) {

                return String(doc.websiteId) === String(website.id);
            });

            documentCell.textContent = websiteDocuments.length;


            // Delete button

            const actionCell = document.createElement("td");

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";

            deleteButton.className = "delete-btn";

            deleteButton.type = "button";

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

            websitesTable.appendChild(row);

        });
    }


    // ==========================================
    // 5. ADD WEBSITE
    // ==========================================

    function addWebsite(event) {

        event.preventDefault();

        const name = websiteName.value.trim();

        let url = websiteURL.value.trim();


        if (!name || !url) {

            alert("Please enter website name and URL.");

            return;
        }


        // Add https:// if the user does not enter it.

        if (!/^https?:\/\//i.test(url)) {

            url = "https://" + url;
        }


        if (!validateURL(url)) {

            alert("Please enter a valid website URL.");

            return;
        }


        const websites = getWebsites();


        // Prevent duplicate websites.

        const alreadyExists = websites.some(function (website) {

            return website.url.toLowerCase() === url.toLowerCase();
        });


        if (alreadyExists) {

            alert("This website is already registered.");

            return;
        }


        const newWebsite = {

            id: "website_" + Date.now(),

            name: name,

            url: url,

            status: "Active",

            createdAt: new Date().toISOString()

        };


        websites.push(newWebsite);

        saveWebsites(websites);


        websiteForm.reset();

        displayWebsites();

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


        const websites = getWebsites();

        const updatedWebsites = websites.filter(function (website) {

            return String(website.id) !== String(id);
        });


        saveWebsites(updatedWebsites);

        displayWebsites();


        alert("Website deleted successfully!");
    }


    // ==========================================
    // 7. SEARCH WEBSITES
    // ==========================================

    if (websiteSearch) {

        websiteSearch.addEventListener("input", function () {

            displayWebsites(websiteSearch.value);
        });
    }


    // ==========================================
    // 8. EVENT LISTENERS
    // ==========================================

    if (websiteForm) {

        websiteForm.addEventListener("submit", addWebsite);
    }


    // ==========================================
    // 9. INITIALIZE PAGE
    // ==========================================

    displayWebsites();

    console.log("SEEK GRID Websites page loaded successfully!");

});