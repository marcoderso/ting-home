import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Ting · Jede Stimme im Raum zählt',
  description:
    'Ting verwandelt jedes Meeting, jedes Klassenzimmer und jede Bürgerversammlung in einen lebendigen Dialog.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
