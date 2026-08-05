import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google";
import { ThemeProvider } from "@/context/ThemeContext";
import CursorGlow from "@/components/CursorGlow";
import GlowBackground from "@/components/GlowBackground";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SheCare AI | Trusted Women's Healthcare, Powered by AI",
  description:
    "SheCare AI is an AI-powered women's healthcare ecosystem connecting women with verified doctors, government schemes, NGOs, emergency support, and personalized health insights.",
  keywords: [
    "women's healthcare",
    "AI health assistant",
    "verified doctors",
    "PCOS",
    "pregnancy guidance",
    "menstrual health",
    "women wellness",
    "government health schemes",
    "women NGO",
    "emergency healthcare",
    "health passport",
    "mental health for women",
  ],
  authors: [{ name: "SheCare AI Technologies" }],
  openGraph: {
    title: "SheCare AI | Trusted Women's Healthcare, Powered by AI",
    description: "AI-powered women's healthcare ecosystem with verified experts, emergency support, and personalized health insights.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body
        className={`${poppins.variable} ${inter.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <AuthProvider>
            <CursorGlow />
            <GlowBackground />
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
