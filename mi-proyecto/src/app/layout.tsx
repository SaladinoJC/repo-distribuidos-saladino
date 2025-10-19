import Link from "next/link";
import "./globals.css";
import QueryProvider from "./providers/QueryProvider";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-gray-50 text-gray-900">
        <header className="bg-black text-white p-4 flex justify-between items-center">
          <h1 className="font-bold text-xl">Pokédex</h1>
          <nav>
            <Link href="/" className="hover:underline">Lista principal</Link>
          </nav>
        </header>

        <QueryProvider>
          <main className="min-h-screen p-6">{children}</main>
        </QueryProvider>

        <footer className="bg-black text-white text-center py-3 text-sm">
          © 2025 Pokédex — Proyecto educativo para práctica de App Router
        </footer>
      </body>
    </html>
  );
}