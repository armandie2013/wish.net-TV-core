import "./globals.css";
import { THEME_SELECTION_ENABLED } from "@/config/ui-theme";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getGeneralSettings } from "@/services/general-settings.service";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getGeneralSettings();

  return {
    title: settings.nombreEmpresa,
    description: "Core administrativo IPTV",
  };
}

const themeScript = `
(() => {
  try {
    const canChoose = ${JSON.stringify(THEME_SELECTION_ENABLED)};
    // In the current release, ignore even a previously saved dark preference.
    const theme = canChoose && localStorage.getItem("theme") === "dark" ? "dark" : "light";
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  } catch (_) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-slate-100 text-slate-900 transition-colors dark:bg-slate-900 dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}