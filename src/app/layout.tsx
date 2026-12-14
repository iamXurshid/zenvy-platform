import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"ZENVY — Crypto wallet concept",description:"ZENVY demo wallet platform. Test environment only."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
