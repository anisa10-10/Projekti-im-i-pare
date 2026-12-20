
"use strict";

/* =====================================
   AIRWATCH KOSOVA
   Main Application - app.js
===================================== */

let stations = [];
let currentLanguage = "sq";
let appStarted = false;

const translations = {
    sq: {
        dashboard: "Përmbledhja e ajrit",
        mapPage: "Harta e ajrit",
        stationsPage: "Stacionet",
        analyticsPage: "Analitika",
        alertsPage: "Njoftimet",
        good: "Ajër i mirë",
        moderate: "Ajër mesatar",
        poor: "Ajër i dobët",
        all: "Të gjitha gjendjet",
        search: "Kërko qytetin...",
        noStations: "Nuk ka stacione për t'u shfaqur.",
        noAlerts: "Nuk ka njoftime për momentin."
    },
    en: {
        dashboard: "Air Overview",
        mapPage: "Air Map",
        stationsPage: "Stations",
        analyticsPage: "Analytics",
        alertsPage: "Alerts",
        good: "Good air",
        moderate: "Moderate air",
        poor: "Poor air",
        all: "All conditions",
        search: "Search city...",
        noStations: "No stations available.",
        noAlerts: "No notifications at the moment."
    }
};

/* =====================================
   BASIC FUNCTIONS
===================================== */

function getElement(id) {
    return document.getElementById(id);
}

function getStatus(aqi) {
    if (Number(aqi) <= 50) return "good";
    if (Number(aqi) <= 100) return "moderate";
    return "poor";
}

function getStatusText(aqi) {
    return translations[currentLanguage][getStatus(aqi)];
}

function average(field) {
    if (!stations.length) return 0;

    return stations.reduce((total, station) => {
        return total + Number(station[field] || 0);
    }, 0) / stations.length;
}

function formatNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number.toFixed(1) : "--";
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

/* =====================================
   NAVIGATION
===================================== */

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.toggle("active", page.id === pageId);
    });

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageId
        );
    });

    const title = getElement("pageTitle");

    if (title) {
        title.textContent =
            translations[currentLanguage][pageId] || pageId;
    }

    if (pageId === "analyticsPage") {
        renderAnalytics();
        drawChart("analyticsChart");
    }

    if (pageId === "mapPage") {
        renderMap("fullAirMap");
    }
}

function setupNavigation() {
    document.querySelectorAll("[data-page]").forEach(button => {
        button.addEventListener("click", () => {
            showPage(button.dataset.page);
        });
    });

    document.querySelectorAll("[data-go]").forEach(button => {
        button.addEventListener("click", () => {
            showPage(button.dataset.go);
        });
    });
}

/* =====================================
   DATABASE
===================================== */

function saveStations() {
    if (
        window.AirwatchDB &&
        typeof window.AirwatchDB.saveStations === "function"
    ) {
        window.AirwatchDB.saveStations(stations);
    }
}

/* =====================================
   DASHBOARD
===================================== */

function renderDashboard() {
    const avg = Math.round(average("aqi"));

    const highest = stations.length
        ? stations.reduce((a, b) =>
            Number(a.aqi) > Number(b.aqi) ? a : b
        )
        : null;

    const values = {
        averageAqi: stations.length ? avg : "--",
        stationCount: stations.length,
        highestAqi: highest ? highest.aqi : "--",
        highestCity: highest ? highest.city : "--",
        airStatus: stations.length
            ? getStatusText(avg)
            : "Nuk ka të dhëna",
        averagePm25: formatNumber(average("pm25")),
        averagePm10: formatNumber(average("pm10")),
        averageNo2: formatNumber(average("no2"))
    };

    Object.entries(values).forEach(([id, value]) => {
        const element = getElement(id);
        if (element) element.textContent = value;
    });

    renderStationPreview();
    renderMap("airMap");
    renderAlerts("dashboardAlerts");
    renderAnalytics();
    drawChart("dashboardChartCanvas");
}

function renderAnalytics() {
    const values = {
        averagePm25: formatNumber(average("pm25")),
        averagePm10: formatNumber(average("pm10")),
        averageNo2: formatNumber(average("no2"))
    };

    Object.entries(values).forEach(([id, value]) => {
        const element = getElement(id);
        if (element) element.textContent = value;
    });
}

/* =====================================
   STATION PREVIEW
===================================== */

function renderStationPreview() {
    const container = getElement("dashboardStations");
    if (!container) return;

    if (!stations.length) {
        container.innerHTML =
            `<div class="empty-state">${translations[currentLanguage].noStations}</div>`;
        return;
    }

    container.innerHTML = stations.slice(0, 5).map(station => `
        <div class="station-row">
            <div>
                <strong>${escapeHTML(station.city)}</strong>
                <small>AQI: ${formatNumber(station.aqi)}</small>
            </div>

            <span class="status ${getStatus(station.aqi)}">
                ${getStatusText(station.aqi)}
            </span>
        </div>
    `).join("");
}

/* =====================================
   STATIONS TABLE
===================================== */

function renderStations() {
    const container = getElement("stationTable");
    if (!container) return;

    const search = (
        getElement("searchStation")?.value || ""
    ).toLowerCase();

    const filter =
        getElement("filterStatus")?.value || "all";

    const filtered = stations.filter(station => {
        const city = String(station.city || "").toLowerCase();

        const matchesName = city.includes(search);

        const matchesStatus =
            filter === "all" ||
            getStatus(station.aqi) === filter;

        return matchesName && matchesStatus;
    });

    if (!filtered.length) {
        container.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="empty-state">
                        ${translations[currentLanguage].noStations}
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    container.innerHTML = filtered.map(station => `
        <tr>
            <td>
                <strong>${escapeHTML(station.city)}</strong>
            </td>

            <td>${formatNumber(station.aqi)}</td>
            <td>${formatNumber(station.pm25)}</td>
            <td>${formatNumber(station.pm10)}</td>
            <td>${formatNumber(station.no2)}</td>

            <td>
                <span class="status ${getStatus(station.aqi)}">
                    ${getStatusText(station.aqi)}
                </span>
            </td>

            <td>
                <button
                    type="button"
                    class="danger-btn"
                    data-delete="${escapeHTML(station.id)}"
                >
                    Fshij
                </button>
            </td>
        </tr>
    `).join("");

    container.querySelectorAll("[data-delete]").forEach(button => {
        button.addEventListener("click", () => {
            const id = button.dataset.delete;

            if (!confirm("A dëshiron ta fshish këtë stacion?")) {
                return;
            }

            stations = stations.filter(
                station => String(station.id) !== String(id)
            );

            saveStations();
            renderAll();
        });
    });
}

/* =====================================
   AIR RADAR
===================================== */

function renderMap(containerId) {
    const container = getElement(containerId);
    if (!container) return;

    const positions = {
        "Pejë": { x: 23, y: 39 },
        "Mitrovicë": { x: 49, y: 17 },
        "Prishtinë": { x: 66, y: 39 },
        "Fushë Kosovë": { x: 56, y: 49 },
        "Gjakovë": { x: 29, y: 65 },
        "Prizren": { x: 44, y: 79 },
        "Gjilan": { x: 79, y: 63 }
    };

    const points = stations.map((station, index) => {
        const position = positions[station.city] || {
            x: 20 + (index * 13) % 65,
            y: 20 + (index * 17) % 65
        };

        const status = getStatus(station.aqi);

        return `
            <div
                class="map-point ${status}"
                style="
                    left:${position.x}%;
                    top:${position.y}%;
                "
                title="${escapeHTML(station.city)}: ${station.aqi} AQI"
            >
                <span></span>
                ${escapeHTML(station.city)}
                <br>
                ${formatNumber(station.aqi)} AQI
            </div>
        `;
    }).join("");

    container.innerHTML = `
        <div class="map-decoration">
            <span>AIRWATCH RADAR</span>
            <small>KOSOVO MONITORING NETWORK</small>
        </div>

        ${points}

        ${stations.length === 0
            ? `<div class="empty-state">Nuk ka stacione.</div>`
            : ""}
    `;
}

/* =====================================
   ALERTS
===================================== */

function renderAlerts(containerId) {
    const container = getElement(containerId);
    if (!container) return;

    const alerts = stations
        .filter(station => Number(station.aqi) > 50)
        .sort((a, b) => Number(b.aqi) - Number(a.aqi));

    if (!alerts.length) {
        container.innerHTML = `
            <div class="empty-state">
                ${translations[currentLanguage].noAlerts}
            </div>
        `;
        return;
    }

    container.innerHTML = alerts.map(station => `
        <div class="alert-row">
            <div>
                <strong>
                    ${Number(station.aqi) > 100 ? "⚠" : "●"}
                    ${escapeHTML(station.city)}
                </strong>

                <small>
                    ${getStatusText(station.aqi)}
                    · AQI ${formatNumber(station.aqi)}
                </small>
            </div>

            <span class="status ${getStatus(station.aqi)}">
                ${getStatusText(station.aqi)}
            </span>
        </div>
    `).join("");
}

/* =====================================
   ANALYTICS CHART
===================================== */

function drawChart(canvasId) {
    const canvas = getElement(canvasId);

    if (!canvas || !stations.length) return;

    const rect = canvas.getBoundingClientRect();

    if (rect.width <= 0) return;

    const width = rect.width;
    const height = 280;
    const ratio = window.devicePixelRatio || 1;

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.scale(ratio, ratio);
    ctx.clearRect(0, 0, width, height);

    const paddingLeft = 38;
    const paddingRight = 15;
    const paddingTop = 20;
    const paddingBottom = 45;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    const maxValue = Math.max(
        100,
        ...stations.map(station => Number(station.aqi))
    );

    ctx.font = "10px Inter, sans-serif";
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(169,187,206,0.16)";
    ctx.fillStyle = "#a9bbce";

    for (let i = 0; i <= 4; i++) {
        const y = paddingTop + i * chartHeight / 4;

        ctx.beginPath();
        ctx.moveTo(paddingLeft, y);
        ctx.lineTo(width - paddingRight, y);
        ctx.stroke();

        ctx.fillText(
            Math.round(maxValue - i * maxValue / 4),
            5,
            y + 4
        );
    }

    const step = chartWidth / stations.length;
    const barWidth = Math.min(38, step * 0.55);

    stations.forEach((station, index) => {
        const value = Number(station.aqi);
        const barHeight = value / maxValue * chartHeight;

        const x = paddingLeft +
            index * step +
            (step - barWidth) / 2;

        const y = paddingTop + chartHeight - barHeight;

        const status = getStatus(value);

        ctx.fillStyle =
            status === "good" ? "#55d99b" :
            status === "moderate" ? "#f2c66d" :
            "#ff7180";

        ctx.beginPath();

        if (ctx.roundRect) {
            ctx.roundRect(x, y, barWidth, barHeight, 5);
        } else {
            ctx.rect(x, y, barWidth, barHeight);
        }

        ctx.fill();

        ctx.textAlign = "center";
        ctx.fillStyle = "#f0f6fc";
        ctx.font = "bold 10px Inter, sans-serif";

        ctx.fillText(
            String(value),
            x + barWidth / 2,
            y - 7
        );

        ctx.fillStyle = "#a9bbce";
        ctx.font = "9px Inter, sans-serif";

        const cityName = station.city.length > 9
            ? station.city.substring(0, 8) + "…"
            : station.city;

        ctx.fillText(
            cityName,
            x + barWidth / 2,
            height - 13
        );
    });

    ctx.textAlign = "left";
}

/* =====================================
   RENDER EVERYTHING
===================================== */

function renderAll() {
    renderDashboard();
    renderStations();
    renderAlerts("alertsList");

    const activePage = document.querySelector(".page.active");

    if (activePage?.id === "mapPage") {
        renderMap("fullAirMap");
    }

    if (activePage?.id === "analyticsPage") {
        drawChart("analyticsChart");
    }
}

/* =====================================
   ADD STATION FORM
===================================== */

function setupStationForm() {
    const form = getElement("stationForm");
    const showButton = getElement("showAddForm");
    const cancelButton = getElement("cancelForm");

    if (!form || !showButton || !cancelButton) return;

    // Formulari fshihet në fillim.
    form.classList.add("hidden");

    showButton.addEventListener("click", () => {
        form.classList.remove("hidden");
        showButton.style.display = "none";

        getElement("newCity")?.focus();
    });

    cancelButton.addEventListener("click", () => {
        form.reset();
        form.classList.add("hidden");
        showButton.style.display = "";
    });

    form.addEventListener("submit", event => {
        event.preventDefault();

        const city = getElement("newCity").value.trim();

        const aqi = Number(getElement("newAqi").value);
        const pm25 = Number(getElement("newPm25").value);
        const pm10 = Number(getElement("newPm10").value);
        const no2 = Number(getElement("newNo2").value);
        const lat = Number(getElement("newLat").value);
        const lng = Number(getElement("newLng").value);

        if (
            !city ||
            !Number.isFinite(aqi) || aqi < 0 ||
            !Number.isFinite(pm25) || pm25 < 0 ||
            !Number.isFinite(pm10) || pm10 < 0 ||
            !Number.isFinite(no2) || no2 < 0 ||
            !Number.isFinite(lat) || lat < -90 || lat > 90 ||
            !Number.isFinite(lng) || lng < -180 || lng > 180
        ) {
            alert("Ju lutem plotësoni të gjitha fushat saktë.");
            return;
        }

        const exists = stations.some(station =>
            String(station.city).toLowerCase() === city.toLowerCase()
        );

        if (exists) {
            alert("Ky qytet ekziston tashmë!");
            return;
        }

        const newStation = {
            id: Date.now(),
            city,
            aqi,
            pm25,
            pm10,
            no2,
            lat,
            lng,
            online: false,
            source: "Manual entry"
        };

        stations.push(newStation);

        saveStations();
        form.reset();
        form.classList.add("hidden");
        showButton.style.display = "";

        renderAll();

        alert("Stacioni u shtua me sukses!");
    });
}

/* =====================================
   SEARCH AND FILTERS
===================================== */

function setupFilters() {
    getElement("searchStation")?.addEventListener(
        "input",
        renderStations
    );

    getElement("filterStatus")?.addEventListener(
        "change",
        renderStations
    );
}

/* =====================================
   LANGUAGE
===================================== */

function setupLanguage() {
    const button = getElement("languageToggle");
    if (!button) return;

    button.addEventListener("click", () => {
        currentLanguage =
            currentLanguage === "sq" ? "en" : "sq";

        button.textContent =
            currentLanguage === "sq" ? "EN" : "SQ";

        const search = getElement("searchStation");

        if (search) {
            search.placeholder =
                translations[currentLanguage].search;
        }

        const filter = getElement("filterStatus");

        if (filter?.options.length) {
            filter.options[0].text =
                translations[currentLanguage].all;
        }

        document.querySelectorAll(".nav-item").forEach(navButton => {
            const label =
                translations[currentLanguage][navButton.dataset.page];

            if (label) {
                navButton.textContent = label;
            }
        });

        const activePage = document.querySelector(".page.active");

        if (activePage) {
            const title = getElement("pageTitle");

            if (title) {
                title.textContent =
                    translations[currentLanguage][activePage.id];
            }
        }

        renderAll();
    });
}

/* =====================================
   API REFRESH
===================================== */

async function refreshData() {
    const button = getElement("refreshButton");
    const connection = getElement("connectionText");
    const note = getElement("dataNote");

    if (button) {
        button.disabled = true;
        button.textContent = "Duke rifreskuar...";
    }

    if (connection) {
        connection.textContent = "DUKE U LIDHUR...";
    }

    try {
        if (
            !window.AirwatchAPI ||
            typeof window.AirwatchAPI.updateStations !== "function"
        ) {
            throw new Error("AirwatchAPI nuk u gjet.");
        }

        const updated =
            await window.AirwatchAPI.updateStations(stations);

        if (!Array.isArray(updated)) {
            throw new Error("API nuk ktheu të dhëna të vlefshme.");
        }

        stations = updated;

        const onlineCount = stations.filter(
            station => station.online === true
        ).length;

        saveStations();

        if (onlineCount > 0) {
            if (connection) {
                connection.textContent = "ONLINE DATA";
            }

            if (note) {
                note.textContent =
                    `${onlineCount} nga ${stations.length} stacione u përditësuan nga Open-Meteo. Të dhënat janë vlerësime modeluese, jo matje zyrtare lokale.`;
            }
        } else {
            if (connection) {
                connection.textContent = "DEMO MODE";
            }

            if (note) {
                note.textContent =
                    "API nuk është e disponueshme. Po shfaqen të dhënat demonstrative.";
            }
        }

    } catch (error) {
        console.error("AIRWATCH API ERROR:", error);

        if (connection) {
            connection.textContent = "DEMO MODE";
        }

        if (note) {
            note.textContent =
                "Lidhja me API nuk u realizua. Po përdoren të dhënat e ruajtura.";
        }
    }

    renderAll();

    if (button) {
        button.disabled = false;
        button.textContent = "↻ Refresh";
    }
}

/* =====================================
   START APPLICATION
===================================== */

function startApp() {
    if (appStarted) return;

    if (
        !window.AirwatchDB ||
        typeof window.AirwatchDB.loadStations !== "function"
    ) {
        console.error("AIRWATCH: Kontrollo database/database.js");
        return;
    }

    appStarted = true;

    const date = getElement("currentDate");

    if (date) {
        date.textContent = new Date().toLocaleDateString(
            "sq-XK",
            {
                day: "2-digit",
                month: "long",
                year: "numeric"
            }
        );
    }

    try {
        stations = window.AirwatchDB.loadStations();

        if (!Array.isArray(stations)) {
            stations = [];
        }

        setupNavigation();
        setupStationForm();
        setupFilters();
        setupLanguage();

        getElement("refreshButton")?.addEventListener(
            "click",
            refreshData
        );

        renderAll();

        refreshData();

        console.log("AIRWATCH KOSOVA u aktivizua me sukses.");

    } catch (error) {
        console.error("AIRWATCH START ERROR:", error);
        appStarted = false;
    }
}

/* =====================================
   EVENTS
===================================== */

document.addEventListener("DOMContentLoaded", startApp);

window.addEventListener("resize", () => {
    drawChart("dashboardChartCanvas");
    drawChart("analyticsChart");
});

