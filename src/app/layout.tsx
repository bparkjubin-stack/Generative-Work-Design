import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ExperimentProvider } from "@/lib/ExperimentContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Generative Work Design Experiment",
  description: "A research experiment on AI-personalized work experience design",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ExperimentProvider>
          <main className="min-h-screen bg-gray-50">
            {children}
          </main>
        </ExperimentProvider>
      </body>
    </html>
  );
}
