import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Đỗ Tiến Đạt (IsT1Lm1kSh3R) — Interactive Portfolio",
  description:
    "Portfolio cá nhân tương tác của Đỗ Tiến Đạt (@Bynta123) — Sinh viên năm cuối Đại học Nguyễn Tất Thành, Full-Stack Web Developer & AI Vibe Coder.",
  keywords: [
    "Đỗ Tiến Đạt",
    "Bynta123",
    "IsT1Lm1kSh3R",
    "Portfolio",
    "Web Developer",
    "Next.js",
    "Bến Tre",
    "Đại học Nguyễn Tất Thành",
  ],
  openGraph: {
    title: "Đỗ Tiến Đạt — Interactive Portfolio",
    description:
      "Khám phá hành trình, dự án GitHub, bộ ảnh cá nhân & số liệu khách tham quan realtime của Tiến Đạt.",
    type: "website",
    locale: "vi_VN",
  },
};

export const viewport: Viewport = {
  themeColor: "#04060e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Elsie+Swash+Caps:wght@400;900&family=Elsie:wght@400;900&family=JetBrains+Mono:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,700;1,700;1,800&family=Sora:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#04060e] text-[#eef1f8] antialiased selection:bg-[#7c6cff] selection:text-white overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
