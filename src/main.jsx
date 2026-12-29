import React from "react";
import ReactDOM from "react-dom/client";
import { Chart as ChartJS } from "chart.js";
import App from "./App";
import "./index.css";

const chartColors = {
  "#204e43": "#14543c",
  "#2f436e": "#14734f",
  "#638865": "#10b981",
  "#487c60": "#14734f",
  "rgba(99,136,101,0.18)": "rgba(16,185,129,0.18)",
};

function greenColor(value) {
  if (Array.isArray(value)) {
    return value.map(greenColor);
  }

  if (typeof value !== "string") {
    return value;
  }

  const key = value.toLowerCase().replace(/\s+/g, "");
  return chartColors[key] || value;
}

ChartJS.register({
  id: "sisehatGreenTheme",

  beforeUpdate(chart) {
    chart.data.datasets.forEach((dataset) => {
      [
        "backgroundColor",
        "borderColor",
        "pointBackgroundColor",
        "pointBorderColor",
        "hoverBackgroundColor",
        "hoverBorderColor",
      ].forEach((property) => {
        if (dataset[property] !== undefined) {
          dataset[property] = greenColor(dataset[property]);
        }
      });
    });
  },
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);