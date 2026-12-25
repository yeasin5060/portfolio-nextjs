import { Outfit, Ovo } from "next/font/google";
import "./globals.css";
import AmbientBackground from "./components/AmbientBackground";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ovo = Ovo({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#020308" },
  ],
};

export const metadata = {
  title: "Yeasin Munshi | MERN Stack Developer",
  description: "Portfolio of Yeasin Munshi, a MERN Stack Developer based in Dhaka, Bangladesh.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${outfit.className} ${ovo.className} antialiased leading-8 overflow-x-clip scroll-smooth`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  document.documentElement.classList.add('dark');
                  localStorage.setItem('theme', 'dark');
                } catch (e) {
                  document.documentElement.classList.add('dark');
                }
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col text-slate-900 dark:text-slate-50 relative">
        <AmbientBackground />
        {children}
      </body>
    </html>
  );
}
