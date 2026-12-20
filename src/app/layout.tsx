import "./globals.css";
import "@fontsource/cinzel/latin-500.css";
import "@fontsource/inter/latin-400.css";
export const metadata = {
  title: "Aether • The Shattered Vale",
  description:
    "An open-world fantasy adventure across the broken lands of Aether.",
};
export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
