import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/Components/Layout/Navbar/Navbar";
import TopBar from "@/Components/Layout/TopBar/TopBar";
import SideButtons from "@/Components/SideButtons/SideButtons";
import EnquiryPopup from "@/Components/EnquiryPopup/EnquiryPopup";
import Footer from "@/Components/Layout/Footer/Footer";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Scholar Point",
  description: "Scholar Point offers quality school tuition classes near Asalpha Metro Station, Mumbai. Focused learning, personal attention and academic support for students.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col"><TopBar/><Navbar/>{children}<EnquiryPopup /><SideButtons/><Footer/></body>
    </html>
  );
}
