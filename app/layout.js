import { Outfit, Ovo } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"], weight : ['400' , '500' ,'600' , '700']
});

const ovo = Ovo({
  subsets: ["latin"], weight : ['400']
});

export const metadata = {
  title: "Yeasin Munshi | MERN Stack Developer",
  description: "Portfolio of Yeasin Munshi, a MERN Stack Developer based in Dhaka, Bangladesh.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${outfit.className} ${ovo.className} antialiased leading-8 overflow-x-hidden scroll-smooth`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  var isDark = saved ? saved === 'dark' : prefersDark;
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col text-slate-900 dark:text-slate-50 relative">
        {/* Refined Architectural Background Mesh for Light & Dark Modes */}
        <div aria-hidden="true" className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
          {/* Subtle top atmospheric light & restrained side depth */}
          <div className="absolute -top-48 left-1/2 -translate-x-1/2 w-[900px] h-[480px] bg-gradient-to-b from-sky-400/[0.08] via-indigo-400/[0.03] to-transparent rounded-full blur-[120px] dark:from-sky-400/[0.10] dark:via-indigo-500/[0.05]" />
          <div className="absolute top-[38%] -right-40 w-[520px] h-[520px] bg-gradient-to-bl from-indigo-400/[0.045] to-transparent rounded-full blur-[140px] dark:from-indigo-500/[0.06]" />
          <div className="absolute bottom-[-12%] -left-32 w-[560px] h-[560px] bg-gradient-to-tr from-slate-400/[0.06] via-cyan-400/[0.03] to-transparent rounded-full blur-[140px] dark:from-cyan-500/[0.05]" />

          {/* Ultra-fine neutral architectural dot grid */}
          <div className="absolute inset-0 bg-[radial-gradient(rgba(15,23,42,0.06)_1px,transparent_1px)] dark:bg-[radial-gradient(rgba(148,163,184,0.08)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_55%,transparent_100%)]" />
        </div>
        {children}
      </body>
    </html>
  );
}
