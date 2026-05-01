import { Inter } from "next/font/google";
import "./globals.css";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = {
  title: "Aura Estates | Premium Real Estate",
  description: "Find your dream home with Aura Estates. Explore exclusive properties, virtual tours, and trusted agents.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        {/* Navigation Bar */}
        <Navigation />

        {children}

        {/* Footer */}
        <Footer />
      </body>
    </html>
  );
}
