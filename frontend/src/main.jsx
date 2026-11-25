import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SurveyProvider } from "./utils/SurveyContext.jsx";
import { ConfigProvider } from "antd";
import "./index.css";
import App from "./App.jsx";
import "antd/dist/reset.css";

const nonce = document
  .querySelector('meta[name="csp-nonce"]')
  ?.getAttribute("content");

createRoot(document.getElementById("root")).render(
  <ConfigProvider nonce={nonce}>
    <SurveyProvider>
      <App />
    </SurveyProvider>
  </ConfigProvider>,
);
