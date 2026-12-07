
// ==========================================
// DEFECT CAUSAL ANALYSIS DASHBOARD
// ==========================================

// Store defect records
let defects = [];
let paretoChart = null;

// HTML elements
const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");
const uploadStatus = document.getElementById("uploadStatus");

const startDate = document.getElementById("startDate");
const endDate = document.getElementById("endDate");
const severityFilter = document.getElementById("severityFilter");

const categorySelect = document.getElementById("categorySelect");
const fishboneCanvas = document.getElementById("fishboneCanvas");
const ctx = fishboneCanvas.getContext("2d");

// ==========================================
// 1. SAMPLE DATA
// ==========================================

const sampleDefects = [
    { defect_id: "D001", category: "UI Bug", severity: "Critical", root_cause: "Incorrect CSS configuration", date: "2026-11-01" },
    { defect_id: "D002", category: "UI Bug", severity: "High", root_cause: "Missing UI validation", date: "2026-11-02" },
    { defect_id: "D003", category: "Performance", severity: "High", root_cause: "Unoptimized database queries", date: "2026-11-03" },
    { defect_id: "D004", category: "Security", severity: "Critical", root_cause: "Weak authentication logic", date: "2026-11-04" },
    { defect_id: "D005", category: "UI Bug", severity: "Medium", root_cause: "Incorrect CSS configuration", date: "2026-11-05" },
    { defect_id: "D006", category: "Database", severity: "High", root_cause: "Improper database indexing", date: "2026-11-06" },
    { defect_id: "D007", category: "Performance", severity: "Critical", root_cause: "Unoptimized database queries", date: "2026-11-07" },
    { defect_id: "D008", category: "UI Bug", severity: "High", root_cause: "Missing UI validation", date: "2026-11-08" },
    { defect_id: "D009", category: "Testing", severity: "Medium", root_cause: "Insufficient test coverage", date: "2026-11-09" },
    { defect_id: "D010", category: "Security", severity: "Critical", root_cause: "Weak authentication logic", date: "2026-11-10" },
    { defect_id: "D011", category: "Database", severity: "Medium", root_cause: "Improper database indexing", date: "2026-11-11" },
    { defect_id: "D012", category: "UI Bug", severity: "Low", root_cause: "Incorrect CSS configuration", date: "2026-11-12" },
    { defect_id: "D013", category: "Performance", severity: "High", root_cause: "Unoptimized database queries", date: "2026-11-13" },
    { defect_id: "D014", category: "Testing", severity: "High", root_cause: "Insufficient test coverage", date: "2026-11-14" },
    { defect_id: "D015", category: "Database", severity: "Critical", root_cause: "Improper database indexing", date: "2026-11-15" },
    { defect_id: "D016", category: "UI Bug", severity: "Medium", root_cause: "Missing UI validation", date: "2026-11-16" },
    { defect_id: "D017", category: "Security", severity: "High", root_cause: "Weak authentication logic", date: "2026-11-17" },
    { defect_id: "D018", category: "Performance", severity: "Medium", root_cause: "Unoptimized database queries", date: "2026-11-18" },
    { defect_id: "D019", category: "Testing", severity: "Low", root_cause: "Insufficient test coverage", date: "2026-11-19" },
    { defect_id: "D020", category: "UI Bug", severity: "Critical", root_cause: "Incorrect CSS configuration", date: "2026-11-20" },
    { defect_id: "D021", category: "Database", severity: "High", root_cause: "Improper database indexing", date: "2026-11-21" },
    { defect_id: "D022", category: "Performance", severity: "Low", root_cause: "Unoptimized database queries", date: "2026-11-22" },
    { defect_id: "D023", category: "Security", severity: "Medium", root_cause: "Weak authentication logic", date: "2026-11-23" },
    { defect_id: "D024", category: "Testing", severity: "Medium", root_cause: "Insufficient test coverage", date: "2026-11-24" },
    { defect_id: "D025", category: "UI Bug", severity: "High", root_cause: "Missing UI validation", date: "2026-11-25" },
    { defect_id: "D026", category: "Database", severity: "Low", root_cause: "Improper database indexing", date: "2026-11-26" },
    { defect_id: "D027", category: "Performance", severity: "High", root_cause: "Unoptimized database queries", date: "2026-11-27" },
    { defect_id: "D028", category: "Security", severity: "High", root_cause: "Weak authentication logic", date: "2026-11-28" },
    { defect_id: "D029", category: "Testing", severity: "Critical", root_cause: "Insufficient test coverage", date: "2026-11-29" },
    { defect_id: "D030", category: "UI Bug", severity: "Medium", root_cause: "Incorrect CSS configuration", date: "2026-11-30" }
];

// ==========================================
// 2. VALIDATE AND LOAD DATA
// ==========================================

function validateDefects(data) {
    if (!Array.isArray(data) || data.length === 0) {
        throw new Error("No defect records found.");
    }

    const requiredFields = [
        "defect_id",
        "category",
        "severity",
        "root_cause",
        "date"
    ];

    const validSeverities = ["Critical", "High", "Medium", "Low"];

    data.forEach((item, index) => {
        requiredFields.forEach(field => {
            if (item[field] === undefined || String(item[field]).trim() === "") {
                throw new Error(`Missing ${field} in record ${index + 1}.`);
            }
        });

        if (!validSeverities.includes(String(item.severity).trim())) {
            throw new Error(`Invalid severity in record ${index + 1}.`);
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(item.date)) ||
            !Number.isFinite(Date.parse(item.date)) ||
            new Date(item.date + "T00:00:00Z").toISOString().slice(0, 10) !== item.date) {
            throw new Error(`Invalid date in record ${index + 1}. Use YYYY-MM-DD.`);
        }
    });
}

function loadDefects(data) {
    validateDefects(data);

    defects = data.map(item => ({
        defect_id: String(item.defect_id).trim(),
        category: String(item.category).trim(),
        severity: String(item.severity).trim(),
        root_cause: String(item.root_cause).trim(),
        date: String(item.date).trim()
    }));

    uploadStatus.textContent = `${defects.length} defect records loaded successfully.`;

    resetFilters();
    updateDashboard();
}

// ==========================================
// 3. IMPORT CSV AND JSON FILES
// ==========================================

uploadBtn.addEventListener("click", () => {

    const file = fileInput.files[0];

    if (!file) {
        uploadStatus.textContent = "Please select a CSV or JSON file.";
        return;
    }

    const extension = file.name.split(".").pop().toLowerCase();

    if (!["csv", "json"].includes(extension)) {
        uploadStatus.textContent = "Only CSV and JSON files are supported.";
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {

        try {
            let importedData;

            if (extension === "csv") {
                const result = Papa.parse(event.target.result, {
                    header: true,
                    skipEmptyLines: true,
                    transformHeader: header => header.trim()
                });

                if (result.errors.length > 0) {
                    throw new Error(result.errors[0].message);
                }

                importedData = result.data;

            } else {
                importedData = JSON.parse(event.target.result);
            }

            if (importedData && !Array.isArray(importedData)) {
                importedData = importedData.defects;
            }

            loadDefects(importedData);

        } catch (error) {
            uploadStatus.textContent = "Import failed: " + error.message;
        }
    };

    reader.onerror = function () {
        uploadStatus.textContent = "Unable to read the selected file.";
    };

    reader.readAsText(file);
});

// ==========================================
// 4. FILTER DEFECT DATA
// ==========================================

function getFilteredDefects() {

    return defects.filter(defect => {

        const matchesSeverity =
            severityFilter.value === "All" ||
            defect.severity === severityFilter.value;

        const matchesStart =
            !startDate.value ||
            defect.date >= startDate.value;

        const matchesEnd =
            !endDate.value ||
            defect.date <= endDate.value;

        return matchesSeverity && matchesStart && matchesEnd;
    });
}

document.getElementById("applyFilter").addEventListener("click", () => {

    if (startDate.value && endDate.value &&
        startDate.value > endDate.value) {
        uploadStatus.textContent = "Start date cannot be after end date.";
        return;
    }

    updateDashboard();
});

function resetFilters() {
    startDate.value = "";
    endDate.value = "";
    severityFilter.value = "All";
}

document.getElementById("resetFilter").addEventListener("click", () => {
    resetFilters();
    updateDashboard();
});

// ==========================================
// 5. UPDATE DASHBOARD
// ==========================================

function updateDashboard() {

    const filteredData = getFilteredDefects();

    updateSummary(filteredData);
    updatePareto(filteredData);
    updateCategoryOptions(filteredData);
    updateRecommendations(filteredData);
    updateTable(filteredData);
    drawFishbone(filteredData);
}

// ==========================================
// 6. SUMMARY CARDS
// ==========================================

function updateSummary(data) {

    document.getElementById("totalDefects").textContent =
        data.length;

    document.getElementById("criticalDefects").textContent =
        data.filter(d => d.severity === "Critical").length;

    const categories = [...new Set(data.map(d => d.category))];

    document.getElementById("totalCategories").textContent =
        categories.length;

    const counts = {};

    data.forEach(d => {
        counts[d.category] = (counts[d.category] || 0) + 1;
    });

    const topCategory = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])[0];

    document.getElementById("topCategory").textContent =
        topCategory ? topCategory[0] : "-";
}

// ==========================================
// 7. PARETO CHART
// ==========================================

function updatePareto(data) {

    const counts = {};

    data.forEach(defect => {
        counts[defect.category] =
            (counts[defect.category] || 0) + 1;
    });

    const sorted = Object.entries(counts)
        .sort((a, b) => b[1] - a[1]);

    const total = data.length;
    let cumulative = 0;

    const labels = sorted.map(item => item[0]);
    const frequencies = sorted.map(item => item[1]);

    const percentages = sorted.map(item => {
        cumulative += item[1];
        return total ? Number((cumulative / total * 100).toFixed(2)) : 0;
    });

    if (paretoChart) {
        paretoChart.destroy();
    }

    paretoChart = new Chart(
        document.getElementById("paretoChart"),
        {
            type: "bar",

            data: {
                labels: labels,

                datasets: [
                    {
                        label: "Defect Frequency",
                        data: frequencies,
                        backgroundColor: "#3b82f6",
                        borderRadius: 5,
                        yAxisID: "y"
                    },
                    {
                        label: "Cumulative Percentage",
                        data: percentages,
                        type: "line",
                        borderColor: "#ef4444",
                        backgroundColor: "#ef4444",
                        borderWidth: 3,
                        pointRadius: 5,
                        tension: 0.2,
                        yAxisID: "y1"
                    }
                ]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                interaction: {
                    mode: "index",
                    intersect: false
                },

                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: "Number of Defects"
                        },
                        ticks: {
                            precision: 0
                        }
                    },

                    y1: {
                        position: "right",
                        min: 0,
                        max: 100,
                        title: {
                            display: true,
                            text: "Cumulative Percentage (%)"
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    }
                },

                plugins: {
                    legend: {
                        position: "bottom"
                    },

                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                if (context.dataset.type === "line") {
                                    return "Cumulative: " +
                                        context.raw + "%";
                                }

                                return "Defects: " + context.raw;
                            }
                        }
                    }
                }
            }
        }
    );
}

// ==========================================
// 8. CATEGORY DROPDOWN
// ==========================================

function updateCategoryOptions(data) {

    const previousSelection = categorySelect.value;

    const categories = [...new Set(
        data.map(d => d.category)
    )].sort();

    categorySelect.innerHTML = "";

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categorySelect.appendChild(option);
    });

    if (categories.includes(previousSelection)) {
        categorySelect.value = previousSelection;
    }
}

// ==========================================
// 9. ISHIKAWA FISHBONE DIAGRAM
// ==========================================

function getBranch(cause) {

    const text = cause.toLowerCase();

    if (/css|software|tool|server|hardware|database|computer|system|network/.test(text)) {
        return "Machines";
    }

    if (/training|skill|developer|staff|employee|human|knowledge|operator/.test(text)) {
        return "Manpower";
    }

    if (/data|input|documentation|requirement|resource|material/.test(text)) {
        return "Materials";
    }

    return "Methods";
}

function drawFishbone(data) {

    ctx.clearRect(
        0, 0,
        fishboneCanvas.width,
        fishboneCanvas.height
    );

    const category = categorySelect.value;

    const selectedDefects = data.filter(
        d => d.category === category
    );

    const causes = [...new Set(
        selectedDefects.map(d => d.root_cause)
    )];

    const width = fishboneCanvas.width;
    const height = fishboneCanvas.height;

    const centerY = 275;
    const headX = width - 160;

    ctx.font = "bold 15px Arial";
    ctx.fillStyle = "#1e3a8a";

    // Main horizontal spine
    ctx.beginPath();
    ctx.moveTo(70, centerY);
    ctx.lineTo(headX, centerY);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Fish head
    ctx.beginPath();
    ctx.moveTo(headX, centerY - 55);
    ctx.lineTo(width - 30, centerY);
    ctx.lineTo(headX, centerY + 55);
    ctx.closePath();

    ctx.fillStyle = "#dbeafe";
    ctx.fill();
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#1e3a8a";
    ctx.textAlign = "center";
    ctx.font = "bold 13px Arial";

    ctx.fillText(
        category || "No Category",
        width - 95,
        centerY - 5
    );

    ctx.font = "11px Arial";
    ctx.fillText("EFFECT", width - 95, centerY + 15);

    // Tail
    ctx.beginPath();
    ctx.moveTo(70, centerY - 25);
    ctx.lineTo(30, centerY);
    ctx.lineTo(70, centerY + 25);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3;
    ctx.stroke();

    const branches = [
        { name: "Methods", x: 230, y: 140, side: "top" },
        { name: "Machines", x: 480, y: 140, side: "top" },
        { name: "Materials", x: 230, y: 410, side: "bottom" },
        { name: "Manpower", x: 480, y: 410, side: "bottom" }
    ];

    branches.forEach(branch => {

        const isTop = branch.side === "top";

        // Main branch
        ctx.beginPath();
        ctx.moveTo(branch.x, centerY);
        ctx.lineTo(branch.x + 65, branch.y);
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#1d4ed8";
        ctx.font = "bold 15px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            branch.name,
            branch.x + 65,
            isTop ? branch.y - 12 : branch.y + 24
        );

        const branchCauses = causes.filter(
            cause => getBranch(cause) === branch.name
        );

        const displayCauses = branchCauses.length
            ? branchCauses
            : ["No identified cause"];

        displayCauses.slice(0, 3).forEach((cause, index) => {

            const pointX = branch.x + 65 + index * 12;
            const pointY = isTop
                ? branch.y + 12 + index * 13
                : branch.y - 12 - index * 13;

            ctx.beginPath();
            ctx.moveTo(pointX, pointY);
            ctx.lineTo(pointX + 38, pointY);
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.fillStyle = "#475569";
            ctx.font = "12px Arial";
            ctx.textAlign = "left";

            ctx.fillText(
                cause.length > 27
                    ? cause.substring(0, 25) + "..."
                    : cause,
                pointX + 42,
                pointY + (isTop ? -3 : 14)
            );
        });
    });

    if (!selectedDefects.length) {
        ctx.fillStyle = "#64748b";
        ctx.font = "16px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
            "No defects available for this category.",
            width / 2,
            510
        );
    }
}

// ==========================================
// 10. IMPROVEMENT RECOMMENDATIONS
// ==========================================

function updateRecommendations(data) {

    const container = document.getElementById("recommendations");

    container.innerHTML = "";

    if (data.length === 0) {
        container.textContent = "No defect data available.";
        return;
    }

    const counts = {};

    data.forEach(d => {
        counts[d.category] = (counts[d.category] || 0) + 1;
    });

    const sorted = Object.entries(counts)
        .sort((a, b) => b[1] - a[1]);

    let cumulative = 0;
    const total = data.length;

    const actions = {
        "UI Bug": "Improve UI validation, conduct cross-browser testing and review CSS configurations.",
        "Performance": "Optimize database queries, introduce caching and conduct load testing.",
        "Security": "Strengthen authentication, perform security audits and implement access controls.",
        "Database": "Improve database indexing, review queries and validate database operations.",
        "Testing": "Increase automated test coverage and introduce regression testing."
    };

    const priorityCategories = [];

    for (const [category, count] of sorted) {

        cumulative += count;
        const percentage = (count / total * 100).toFixed(1);
        const cumulativePercentage =
            (cumulative / total * 100).toFixed(1);

        priorityCategories.push({
            category,
            count,
            percentage,
            cumulativePercentage
        });

        const item = document.createElement("div");
        item.className = "recommendation-item";

        const heading = document.createElement("h3");
        heading.textContent =
            category + " - " + count + " defects";

        const details = document.createElement("p");
        details.textContent =
            `Category contribution: ${percentage}%. Cumulative contribution: ${cumulativePercentage}%.`;

        const action = document.createElement("p");
        action.textContent =
            "Suggested action: " +
            (actions[category] ||
            "Investigate recurring root causes and introduce preventive quality controls.");

        item.appendChild(heading);
        item.appendChild(details);
        item.appendChild(action);

        if (cumulative - count < total * 0.8) {
            const badge = document.createElement("strong");
            badge.textContent = "Priority for 80/20 analysis";
            badge.style.color = "#2563eb";
            item.appendChild(badge);
        }

        container.appendChild(item);

        if (cumulative / total >= 0.8) {
            break;
        }
    }

    const summary = document.createElement("p");
    summary.textContent =
        `Pareto analysis: Focus on the ${priorityCategories.length} highest-contributing categories to address approximately 80% or more of the defects.`;

    summary.style.marginTop = "12px";
    summary.style.fontWeight = "bold";

    container.appendChild(summary);
}

// ==========================================
// 11. DEFECT RECORDS TABLE
// ==========================================

function updateTable(data) {

    const tableBody =
        document.getElementById("defectTableBody");

    tableBody.innerHTML = "";

    data.forEach(defect => {

        const row = document.createElement("tr");

        [
            defect.defect_id,
            defect.category,
            defect.severity,
            defect.root_cause,
            defect.date
        ].forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        tableBody.appendChild(row);
    });
}

// ==========================================
// 12. EVENT LISTENERS
// ==========================================

categorySelect.addEventListener("change", () => {
    drawFishbone(getFilteredDefects());
});

// ==========================================
// 13. INITIALIZE DASHBOARD
// ==========================================

loadDefects(sampleDefects);

console.log("Defect Causal Analysis Dashboard loaded successfully!");
