import type { Metadata } from 'next';
import './globals.css';
import './marketplace-interactions.css';

export const metadata: Metadata = {
  title: 'Nexus Market',
  description:
    'A personalized marketplace prototype for buyers, sellers, and admins.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
