import "./globals.css";
import Providers from "./providers";

export const metadata = {
  title: "Absen & Nilai",
  description: "Aplikasi Absen dan Nilai Sekolah",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
