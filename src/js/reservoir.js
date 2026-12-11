const dateInput = document.getElementById("availableDate");
const tableBody = document.getElementById("dataTableBody");
const getDataButton = document.getElementById("getReservoirData");
const reservoir_date_key = "reservoirSelectedDate";


const JSON_SOURCES = {
    inflow: "../js/JSON%20Files/fg-inflow.JSON",
    elevation: "../js/JSON%20Files/fg-storage-elevation.JSON",
    storage: "../js/JSON%20Files/fg-storage.JSON",
    release: "../js/JSON%20Files/fg-total-release.JSON"
};

const FALLBACK_ROWS = [
    { date: "2026-12-01", elevation: "3,522.40 ft", storage: "6,840,000 AF", inflow: "8,450 cfs", release: "11,200 cfs" },
    { date: "2026-12-02", elevation: "3,522.15 ft", storage: "6,825,500 AF", inflow: "8,120 cfs", release: "11,050 cfs" },
    { date: "2026-12-03", elevation: "3,521.90 ft", storage: "6,811,200 AF", inflow: "7,980 cfs", release: "10,900 cfs" },
    { date: "2026-12-04", elevation: "3,521.68 ft", storage: "6,798,900 AF", inflow: "8,310 cfs", release: "10,950 cfs" },
    { date: "2026-12-05", elevation: "3,521.45 ft", storage: "6,786,100 AF", inflow: "8,640 cfs", release: "11,100 cfs" },
    { date: "2026-12-06", elevation: "3,521.20 ft", storage: "6,772,400 AF", inflow: "8,290 cfs", release: "11,000 cfs" },
    { date: "2026-12-07", elevation: "3,520.98 ft", storage: "6,760,800 AF", inflow: "8,500 cfs", release: "10,850 cfs" }
];

const savedDate = localStorage.getItem(reservoir_date_key);
if (savedDate) {
    dateInput.value = savedDate;
}


let reservoirMaps = null;

function normalizeJsonDateKey(rawKey) {
    if (rawKey === null || rawKey === undefined) return "";

    // Handle numeric epoch timestamps (seconds or milliseconds)
    if (typeof rawKey === "number") {
        const ms = rawKey < 1e12 ? rawKey * 1000 : rawKey;
        const d = new Date(ms);
        if (!Number.isNaN(d.getTime())) {
            const yyyy = d.getUTCFullYear();
            const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
            const dd = String(d.getUTCDate()).padStart(2, "0");
            return `${yyyy}-${mm}-${dd}`;
        }
    }

    const str = String(rawKey).trim();

    // Matches YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss...
    const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(str);
    if (isoMatch) {
        return `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}-${isoMatch[3].padStart(2, "0")}`;
    }

    // Matches MM/DD/YYYY
    const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(str);
    if (slashMatch) {
        return `${slashMatch[3]}-${slashMatch[1].padStart(2, "0")}-${slashMatch[2].padStart(2, "0")}`;
    }

    return str.slice(0, 10);
}

async function loadPairMap(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP ${response.status} while fetching ${url}`);
    }

    const payload = await response.json();
    const pairs = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
            ? payload.data
            : [];

    const map = new Map();

    for (const pair of pairs) {
        if (Array.isArray(pair) && pair.length >= 2 && pair[1] !== null && pair[1] !== undefined) {
            const normalizedDate = normalizeJsonDateKey(pair[0]);
            map.set(normalizedDate, pair[1]);
        }
    }

    if (map.size === 0) {
        console.warn(`No valid [date, value] pairs parsed from ${url}. Raw payload sample:`, payload);
    }

    return map;
}

async function getReservoirMaps() {
    if (reservoirMaps) return reservoirMaps;

    const [inflowMap, elevationMap, storageMap, releaseMap] = await Promise.all([
        loadPairMap(JSON_SOURCES.inflow),
        loadPairMap(JSON_SOURCES.elevation),
        loadPairMap(JSON_SOURCES.storage),
        loadPairMap(JSON_SOURCES.release)
    ]);

    reservoirMaps = { inflowMap, elevationMap, storageMap, releaseMap };
    return reservoirMaps;
}

function parseLocalDate(isoDateStr) {
    const [year, month, day] = isoDateStr.split("-").map(Number);
    return new Date(year, month - 1, day);
}

function formatLocalDate(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

function getDateRangeInclusive(startDateStr, daysAhead = 39) {
    const start = parseLocalDate(startDateStr);
    const dates = [];

    for (let i = 0; i <= daysAhead; i++) {
        const current = new Date(
            start.getFullYear(),
            start.getMonth(),
            start.getDate() + i
        );
        dates.push(formatLocalDate(current));
    }

    return dates;
}

function formatNumber(rawValue, decimals, suffix = "") {
    if (rawValue === null || rawValue === undefined || rawValue === "") {
        return "—";
    }

    const numeric = Number(String(rawValue).replace(/,/g, ""));
    if (Number.isNaN(numeric)) {
        return String(rawValue);
    }

    const formatted = numeric.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });

    return suffix ? `${formatted} ${suffix}` : formatted;
}

function buildReservoirRows(startDateInput, { inflowMap, elevationMap, storageMap, releaseMap }) {
    const dateRange = getDateRangeInclusive(startDateInput, 39);

    return dateRange.map((date) => ({
        date,
        elevation: formatNumber(elevationMap.get(date), 2, "ft"),
        storage: formatNumber(storageMap.get(date), 0, "AF"),
        inflow: formatNumber(inflowMap.get(date), 0, "cfs"),
        release: formatNumber(releaseMap.get(date), 0, "cfs")
    }));
}

function renderReservoirTable(rows = FALLBACK_ROWS) {
    if (!tableBody) return;

    tableBody.innerHTML = "";

    rows.slice(0, 39).forEach((entry) => {
        const tr = document.createElement("tr");
        const cells = [
            entry.date,
            entry.elevation,
            entry.storage,
            entry.inflow,
            entry.release
        ];

        cells.forEach((value) => {
            const td = document.createElement("td");
            td.textContent = value;
            tr.appendChild(td);
        });

        tableBody.appendChild(tr);
    });
}

async function handleLoadReservoirData() {
    const rawValue = dateInput?.value?.trim();
    if (!rawValue) {
        renderReservoirTable(FALLBACK_ROWS);
        return;
    }

    // Supports YYYY-MM-DD (from <input type="date">) or MM/DD/YYYY (from text input like 09/25/2026)
    let isoDate = rawValue;
    const slashMatch = rawValue.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (slashMatch) {
        const [, mm, dd, yyyy] = slashMatch;
        isoDate = `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
    }

    try {
        const maps = await getReservoirMaps();
        const rows = buildReservoirRows(isoDate, maps);
        renderReservoirTable(rows);
    } catch (err) {
        console.warn("Failed to load reservoir JSON (showing fallback rows):", err);
        renderReservoirTable(FALLBACK_ROWS);
    }

}

getDataButton?.addEventListener("click", handleLoadReservoirData);


dateInput?.addEventListener("change", () => {
    const selectedDate = dateInput.value;
    if (selectedDate) {
        localStorage.setItem(reservoir_date_key, selectedDate);
    }
    handleLoadReservoirData();
});



// Initial render
renderReservoirTable(FALLBACK_ROWS);
handleLoadReservoirData();









