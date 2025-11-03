import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NTU Navigator - Smart Campus Assistant",
  description: "AI-powered campus navigation for Nottingham Trent University students. Find rooms, track shuttles, discover events, and navigate campus with ease.",
  keywords: ["NTU", "Nottingham Trent University", "campus navigator", "AI assistant", "student app"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link href='https://api.mapbox.com/mapbox-gl-js/v3.1.0/mapbox-gl.css' rel='stylesheet' />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}

