import "./globals.css";
import PwaRegister from "@/components/PwaRegister";

export const metadata = {
  title: "Choppy",
  description: "Your voice assistant for reminders and money.",
  appleWebApp: {
    capable: true,
    title: "Choppy",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full bg-black">
      <body className="min-h-full bg-black text-white antialiased">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
