import "../globals.css";

export default function ExternalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <main className="w-full max-w-5xl mx-auto px-4 py-10 sm:py-16">{children}</main>
      </body>
    </html>
  );
}
