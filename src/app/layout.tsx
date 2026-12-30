import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "OnSet Solutions — Technology That Moves Your Business Forward",
  description:
    "Custom websites, web applications, mobile apps, business automation, UI/UX branding, and AI-powered solutions engineered with precision.",
  openGraph: {
    title: "OnSet Solutions — Technology That Moves Your Business Forward",
    description:
      "Complete digital partner building websites, custom software, mobile apps, automation, and AI systems.",
    type: "website",
    siteName: "OnSet Solutions",
  },
  twitter: {
    card: "summary_large_image",
    title: "OnSet Solutions — Digital Engineering & Business Transformation",
    description:
      "Websites, custom software, mobile apps, business automation, and AI solutions built around your business.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "OnSet Solutions",
  description:
    "Technology solutions company providing customized websites, web applications, mobile apps, business automation, UI/UX design, and AI-powered systems.",
  url: "https://onsetsolutions.in",
  email: "onsetsolutions.in@gmail.com",
  telephone: "+91-94960-53728",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('onset-theme-titanium');
    var root = document.documentElement;
    if (saved === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${jakarta.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
