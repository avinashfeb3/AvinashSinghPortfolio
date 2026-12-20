import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const siteUrl = "https://avinashsingh.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Avinash Singh | Full-Stack Developer in Delhi",
    template: "%s | Avinash Singh",
  },
  description:
    "Avinash Singh is a Full-Stack Developer in Delhi specializing in Next.js, React, Laravel, PHP, MySQL, and high-performance web applications.",
  keywords: [
    "Avinash Singh",
    "Avinash Singh portfolio",
    "Avinash Singh developer",
    "Avinash Singh Delhi",
    "Full-Stack Developer",
    "Full-Stack Developer Delhi",
    "Next.js Developer",
    "React Developer",
    "Laravel Developer",
    "PHP Developer",
  ],
  authors: [{ name: "Avinash Singh" }],
  creator: "Avinash Singh",
  publisher: "Avinash Singh",
  alternates: {
    canonical: "/",
  },
  category: "technology",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: "Avinash Singh | Full-Stack Developer in Delhi",
    description:
      "Portfolio of Avinash Singh, Full-Stack Developer specializing in Next.js, React, Laravel, PHP, and MySQL.",
    siteName: "Avinash Singh Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Avinash Singh | Full-Stack Developer in Delhi",
    description:
      "Portfolio of Avinash Singh, Full-Stack Developer specializing in Next.js, React, Laravel, PHP, and MySQL.",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Avinash Singh",
      url: siteUrl,
      jobTitle: "Full-Stack Developer",
      description:
        "Full-Stack Developer specializing in Next.js, React, Laravel, PHP, MySQL, and responsive web applications.",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Delhi",
        addressCountry: "IN",
      },
      email: "mailto:avinashfeb03@gmail.com",
      telephone: "+91-8595196640",
      sameAs: [
        "https://github.com/avinashfeb3",
        "https://www.linkedin.com/in/avinash-singh-59645b237/",
      ],
      knowsAbout: [
        "Next.js",
        "React",
        "Laravel",
        "PHP",
        "MySQL",
        "JavaScript",
        "Full-Stack Development",
        "Web Development",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Avinash Singh Portfolio",
      description: "Official portfolio and resume of Avinash Singh.",
      inLanguage: "en-IN",
      publisher: {
        "@id": `${siteUrl}/#person`,
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <body
        className="min-h-screen bg-[#090a0f] text-slate-100 antialiased selection:bg-cyan-500 selection:text-black overflow-x-hidden"
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <Script
          src="https://smartai-chatbot.vercel.app/widget.js"
          data-site-id="avinash-portfolio"
          strategy="afterInteractive"
        />
        {children}
      </body>
    </html>
  );
}
