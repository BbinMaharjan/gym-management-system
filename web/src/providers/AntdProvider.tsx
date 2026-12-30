"use client";

import type { ReactNode } from "react";
import { App, ConfigProvider, theme } from "antd";

interface AntdProviderProps {
  accent?: string;
  children: ReactNode;
}

export default function AntdProvider({
  accent = "#C6FF00",
  children,
}: AntdProviderProps) {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: accent,
          colorInfo: accent,
          colorLink: accent,
          colorBgBase: "#101110",
          colorBgContainer: "#191b19",
          colorBgElevated: "#1d201d",
          colorBorder: "rgba(255,255,255,0.14)",
          colorText: "#ffffff",
          colorTextSecondary: "#a6aaa4",
          colorError: "#ff5c5c",
          colorSuccess: "#c6ff00",
          borderRadius: 2,
          controlHeight: 44,
          fontFamily:
            '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        },
        components: {
          Button: {
            fontWeight: 700,
            primaryColor: "#101110",
            colorPrimaryHover: "#ffffff",
            colorPrimaryActive: "#d9ff4d",
            paddingInline: 24,
          },
          Input: {
            activeShadow: "0 0 0 1px rgba(198, 255, 0, 0.35)",
            paddingBlock: 10,
          },
          Select: {
            optionSelectedBg: "rgba(198, 255, 0, 0.14)",
            optionSelectedColor: "#C6FF00",
          },
          Modal: {
            contentBg: "#191b19",
            headerBg: "#191b19",
            titleColor: "#ffffff",
          },
          Drawer: {
            colorBgElevated: "#101110",
          },
        },
      }}
    >
      <App component={false}>{children}</App>
    </ConfigProvider>
  );
}
