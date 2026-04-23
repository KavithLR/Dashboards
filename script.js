const monthlyData = [
  { month: "Jan", forecast: 1180, actual: 1125 },
  { month: "Feb", forecast: 1240, actual: 1270 },
  { month: "Mar", forecast: 1330, actual: 1290 },
  { month: "Apr", forecast: 1410, actual: 1375 },
  { month: "May", forecast: 1490, actual: 1520 },
  { month: "Jun", forecast: 1560, actual: 1505 }
];

const skuDataByMonth = {
  Jan: [
    { sku: "SKU 1", forecast: 380, actual: 360 },
    { sku: "SKU 2", forecast: 420, actual: 405 },
    { sku: "SKU 3", forecast: 380, actual: 360 }
  ],
  Feb: [
    { sku: "SKU 1", forecast: 420, actual: 430 },
    { sku: "SKU 2", forecast: 390, actual: 405 },
    { sku: "SKU 3", forecast: 430, actual: 435 }
  ],
  Mar: [
    { sku: "SKU 1", forecast: 440, actual: 420 },
    { sku: "SKU 2", forecast: 430, actual: 425 },
    { sku: "SKU 3", forecast: 460, actual: 445 }
  ],
  Apr: [
    { sku: "SKU 1", forecast: 470, actual: 455 },
    { sku: "SKU 2", forecast: 460, actual: 450 },
    { sku: "SKU 3", forecast: 480, actual: 470 }
  ],
  May: [
    { sku: "SKU 1", forecast: 500, actual: 510 },
    { sku: "SKU 2", forecast: 490, actual: 500 },
    { sku: "SKU 3", forecast: 500, actual: 510 }
  ],
  Jun: [
    { sku: "SKU 1", forecast: 520, actual: 500 },
    { sku: "SKU 2", forecast: 520, actual: 500 },
    { sku: "SKU 3", forecast: 520, actual: 505 }
  ]
};

let selectedMonth = monthlyData[0].month;
let activeView = "overview";

function calculateAccuracy(actual, forecast) {
  if (!actual) return 0;
  return 1 - Math.abs(actual - forecast) / actual;
}

function formatPercent(value) {
  return `${(value * 100).toFixed(1)}%`;
}

function formatNumber(value) {
  return value.toLocaleString("en-US");
}

function buildDashboard() {
  const rows = monthlyData.map((row) => ({
    month: row.month,
    forecast: row.forecast,
    actual: row.actual,
    accuracy: calculateAccuracy(row.actual, row.forecast)
  }));

  const avgAccuracy = rows.reduce((sum, row) => sum + row.accuracy, 0) / rows.length;
  const totalForecast = rows.reduce((sum, row) => sum + row.forecast, 0);
  const totalActual = rows.reduce((sum, row) => sum + row.actual, 0);

  document.getElementById("avgAccuracy").textContent = formatPercent(avgAccuracy);
  document.getElementById("totalForecast").textContent = formatNumber(totalForecast);
  document.getElementById("totalActual").textContent = formatNumber(totalActual);

  bindNavigation();
  renderMonthSelector();
  renderMonthlyChart(rows);
  renderSkuChart(selectedMonth);
  setActiveView(activeView);
}

function bindNavigation() {
  document.getElementById("overviewTabBtn").addEventListener("click", () => {
    setActiveView("overview");
  });

  document.getElementById("skuTabBtn").addEventListener("click", () => {
    setActiveView("sku");
  });

  document.getElementById("backToOverviewBtn").addEventListener("click", () => {
    setActiveView("overview");
  });
}

function setActiveView(view) {
  activeView = view;
  const isOverview = view === "overview";

  document.getElementById("overviewView").classList.toggle("hidden", !isOverview);
  document.getElementById("skuView").classList.toggle("hidden", isOverview);
  document.getElementById("overviewTabBtn").classList.toggle("active", isOverview);
  document.getElementById("skuTabBtn").classList.toggle("active", !isOverview);
}

function renderMonthSelector() {
  const selector = document.getElementById("monthSelector");
  selector.innerHTML = "";

  monthlyData.forEach((row) => {
    const monthBtn = document.createElement("button");
    monthBtn.type = "button";
    monthBtn.className = row.month === selectedMonth ? "month-pill active" : "month-pill";
    monthBtn.textContent = row.month;
    monthBtn.addEventListener("click", () => {
      selectedMonth = row.month;
      renderMonthSelector();
      renderSkuChart(selectedMonth);
      setActiveView("sku");
    });
    selector.appendChild(monthBtn);
  });
}

function renderMonthlyChart(rows) {
  const svg = document.getElementById("forecastChart");
  const width = 900;
  const height = 360;
  const padding = { top: 24, right: 40, bottom: 70, left: 48 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(...rows.flatMap((row) => [row.forecast, row.actual]));
  const monthWidth = chartWidth / rows.length;
  const barWidth = Math.min(24, monthWidth * 0.28);

  const yFromVolume = (value) => padding.top + chartHeight - (value / maxValue) * chartHeight;
  const yFromAccuracy = (value) => padding.top + chartHeight - value * chartHeight;

  svg.innerHTML = "";

  svg.appendChild(
    createSvgElement("line", {
      x1: padding.left,
      y1: padding.top,
      x2: padding.left,
      y2: padding.top + chartHeight,
      class: "axis"
    })
  );
  svg.appendChild(
    createSvgElement("line", {
      x1: padding.left,
      y1: padding.top + chartHeight,
      x2: padding.left + chartWidth,
      y2: padding.top + chartHeight,
      class: "axis"
    })
  );

  [0.25, 0.5, 0.75, 1].forEach((tick) => {
    const y = yFromAccuracy(tick);
    svg.appendChild(
      createSvgElement("line", {
        x1: padding.left,
        y1: y,
        x2: padding.left + chartWidth,
        y2: y,
        class: "grid"
      })
    );
    svg.appendChild(
      createSvgElement("text", {
        x: width - 4,
        y: y + 4,
        "text-anchor": "end",
        class: "axis-label"
      }, `${Math.round(tick * 100)}%`)
    );
  });

  const points = [];

  rows.forEach((row, index) => {
    const centerX = padding.left + monthWidth * index + monthWidth / 2;
    const forecastX = centerX - barWidth - 2;
    const actualX = centerX + 2;
    const forecastY = yFromVolume(row.forecast);
    const actualY = yFromVolume(row.actual);
    const pointY = yFromAccuracy(row.accuracy);

    points.push(`${centerX},${pointY}`);

    svg.appendChild(
      createSvgElement("rect", {
        x: forecastX,
        y: forecastY,
        width: barWidth,
        height: padding.top + chartHeight - forecastY,
        rx: 3,
        class: "forecast-bar"
      })
    );
    svg.appendChild(
      createSvgElement("rect", {
        x: actualX,
        y: actualY,
        width: barWidth,
        height: padding.top + chartHeight - actualY,
        rx: 3,
        class: "actual-bar"
      })
    );

    const hitWidth = barWidth * 2 + 16;
    svg.appendChild(
      createSvgElement("rect", {
        x: centerX - hitWidth / 2,
        y: padding.top,
        width: hitWidth,
        height: chartHeight + 28,
        class: "bar-click-target",
        "data-month": row.month
      })
    );

    svg.appendChild(
      createSvgElement("text", {
        x: centerX,
        y: padding.top + chartHeight + 20,
        "text-anchor": "middle",
        class: "axis-label"
      }, row.month)
    );
    svg.appendChild(
      createSvgElement("text", {
        x: centerX,
        y: pointY - 8,
        "text-anchor": "middle",
        class: "point-label"
      }, formatPercent(row.accuracy))
    );
  });

  svg.appendChild(
    createSvgElement("polyline", {
      points: points.join(" "),
      class: "accuracy-line"
    })
  );

  rows.forEach((row, index) => {
    const centerX = padding.left + monthWidth * index + monthWidth / 2;
    svg.appendChild(
      createSvgElement("circle", {
        cx: centerX,
        cy: yFromAccuracy(row.accuracy),
        r: 4,
        class: "accuracy-point"
      })
    );
  });

  svg.querySelectorAll(".bar-click-target").forEach((target) => {
    target.addEventListener("click", () => {
      selectedMonth = target.getAttribute("data-month");
      renderMonthSelector();
      renderSkuChart(selectedMonth);
      setActiveView("sku");
    });
  });
}

function createSvgElement(tagName, attributes, textContent) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tagName);

  Object.keys(attributes).forEach((key) => {
    element.setAttribute(key, attributes[key]);
  });

  if (textContent) {
    element.textContent = textContent;
  }

  return element;
}

function renderSkuChart(month) {
  const rows = skuDataByMonth[month] || [];
  const svg = document.getElementById("skuChart");
  const monthLabel = document.getElementById("skuMonthLabel");
  monthLabel.textContent = `Month: ${month}`;

  const width = 900;
  const height = 360;
  const padding = { top: 24, right: 40, bottom: 70, left: 70 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(...rows.flatMap((row) => [row.forecast, row.actual]), 1);
  const skuWidth = chartWidth / (rows.length || 1);
  const barWidth = Math.min(36, skuWidth * 0.28);

  const yFromValue = (value) => padding.top + chartHeight - (value / maxValue) * chartHeight;
  svg.innerHTML = "";

  svg.appendChild(
    createSvgElement("line", {
      x1: padding.left,
      y1: padding.top,
      x2: padding.left,
      y2: padding.top + chartHeight,
      class: "axis"
    })
  );
  svg.appendChild(
    createSvgElement("line", {
      x1: padding.left,
      y1: padding.top + chartHeight,
      x2: padding.left + chartWidth,
      y2: padding.top + chartHeight,
      class: "axis"
    })
  );

  [0.25, 0.5, 0.75, 1].forEach((tick) => {
    const y = yFromValue(maxValue * tick);
    svg.appendChild(
      createSvgElement("line", {
        x1: padding.left,
        y1: y,
        x2: padding.left + chartWidth,
        y2: y,
        class: "grid"
      })
    );
  });

  rows.forEach((row, index) => {
    const centerX = padding.left + skuWidth * index + skuWidth / 2;
    const forecastX = centerX - barWidth - 2;
    const actualX = centerX + 2;
    const forecastY = yFromValue(row.forecast);
    const actualY = yFromValue(row.actual);

    svg.appendChild(
      createSvgElement("rect", {
        x: forecastX,
        y: forecastY,
        width: barWidth,
        height: padding.top + chartHeight - forecastY,
        rx: 3,
        class: "forecast-bar"
      })
    );
    svg.appendChild(
      createSvgElement("rect", {
        x: actualX,
        y: actualY,
        width: barWidth,
        height: padding.top + chartHeight - actualY,
        rx: 3,
        class: "actual-bar"
      })
    );

    svg.appendChild(
      createSvgElement("text", {
        x: centerX,
        y: padding.top + chartHeight + 20,
        "text-anchor": "middle",
        class: "axis-label"
      }, row.sku)
    );
    svg.appendChild(
      createSvgElement("text", {
        x: centerX,
        y: Math.min(forecastY, actualY) - 8,
        "text-anchor": "middle",
        class: "point-label"
      }, `${formatNumber(row.forecast)} / ${formatNumber(row.actual)}`)
    );
  });
}

buildDashboard();
