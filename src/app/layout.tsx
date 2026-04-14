import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { Sidebar } from "@/components/layout/sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Content Planner",
  description: "Manage your social media content efficiently.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased overflow-hidden">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <div className="flex bg-background text-foreground h-screen w-full">
            <Sidebar />
            <main className="flex-1 overflow-y-auto pl-17">
              {children}
            </main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
