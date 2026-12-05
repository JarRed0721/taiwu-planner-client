import type { Metadata } from "next";
import "./globals.css";
import NavBar from "./components/NavBar";
import Footer from "./components/Footer";
import PrivacyBanner from "./components/PrivacyBanner";
import { AccountProvider } from "./users/AccountContext";

export const metadata: Metadata = {
  title: "Taiwu Build Planner",
  description: "Plan, save and share character builds for The Scroll of Taiwu.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <AccountProvider>
          <NavBar />
          <main className="mx-auto w-full max-w-[96rem] min-w-0 flex-1 px-4 py-6">{children}</main>
          <Footer />
          <PrivacyBanner />
        </AccountProvider>
      </body>
    </html>
  );
}
