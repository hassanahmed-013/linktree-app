import './globals.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import Providers from '../components/Providers';

export const metadata = {
  title: 'LinkHub - One Link for Everything',
  description: 'Connect your audience to all your content with just one link. Create your custom profile, add links, view analytics, and customize your theme.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="font-sans min-h-full bg-slate-950 text-slate-100 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
