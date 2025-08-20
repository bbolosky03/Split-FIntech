import type { Metadata } from "next";
import { PhoneShell, TopBar, ToastProvider } from "@/components/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: "SplitPay - Smart Expense Management",
  description: "Split expenses, track spending, and manage your finances with ease",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <PhoneShell>
            <TopBar />
            <main className="flex-1">
              {children}
            </main>
          </PhoneShell>
        </ToastProvider>
      </body>
    </html>
  );
}
