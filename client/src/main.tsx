import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider } from "antd";
import { store } from "./store";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
    mutations: {
      retry: 0,
    },
  },
});

const theme = {
  token: {
    colorPrimary: "#075fac",
    colorInfo: "#075fac",
    colorSuccess: "#16a34a",
    colorWarning: "#f59e0b",
    colorError: "#e11d48",
    colorTextBase: "#0f172a",
    colorBgLayout: "#f4f6fb",
    borderRadius: 10,
    borderRadiusLG: 14,
    fontFamily:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    controlHeight: 38,
    fontSize: 14,
  },
  components: {
    Layout: {
      headerBg: "#ffffff",
      siderBg: "#0b1220",
      bodyBg: "#f4f6fb",
      headerHeight: 68,
      headerPadding: "0 24px",
    },
    Card: {
      borderRadiusLG: 16,
      paddingLG: 20,
    },
    Table: {
      headerBg: "#f8fafc",
      headerColor: "#64748b",
      rowHoverBg: "#f8fbff",
      borderColor: "#eef2f7",
      headerSplitColor: "transparent",
    },
    Modal: {
      borderRadiusLG: 16,
    },
    Button: {
      primaryShadow: "0 4px 12px rgba(7, 95, 172, 0.22)",
    },
    Tabs: {
      itemSelectedColor: "#075fac",
      inkBarColor: "#075fac",
    },
  },
};

const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={routerBasename}>
        <ConfigProvider theme={theme}>
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
        </ConfigProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </Provider>
);
