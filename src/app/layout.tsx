import type { Metadata } from "next";
import { ClerkProvider, SignIn, SignedOut, SignedIn, UserButton } from '@clerk/nextjs';
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
// IMPORT THE NEW COMPONENT
import { AuthReloader } from "@/components/ui/auth-reloader";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Loan Dashboard",
  description: "Personalized Loan Picks",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>

          {/* ADD THIS HERE: It runs on the client to refresh page on login */}
          <AuthReloader />

          <header className="flex justify-between items-center p-4 border-b">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-xl font-bold hover:opacity-80 transition-opacity">
                Loan Dashboard
              </Link> 
            </div>
            <SignedIn>
              <UserButton showName />
            </SignedIn>
          </header>

          <SignedOut>
            <div className="flex items-center justify-center h-screen">
              <SignIn routing="hash" />
            </div>
          </SignedOut>

          <SignedIn>
            {children}
          </SignedIn>
        </body>
      </html>
    </ClerkProvider>
  );
}