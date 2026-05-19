import './globals.css';

export const metadata = {
  title: 'AtomQuest | Goal Setting & Tracking Portal',
  description: 'In-House Goal Setting & Tracking Portal for seamless performance management.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
