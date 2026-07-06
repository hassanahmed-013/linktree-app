import Link from 'next/link';
import { Link2 } from 'lucide-react';

export default function LandingFooter() {
  const links = [
    { label: 'Products', href: '/products' },
    { label: 'Templates', href: '/templates' },
    { label: 'Marketplace', href: '/marketplace' },
    { label: 'Learn', href: '/learn' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Login', href: '/login' },
    { label: 'Sign Up', href: '/register' },
  ];

  return (
    <footer className="bg-slate-950 border-t border-slate-900 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2 text-slate-300 font-bold">
            <Link2 size={18} className="rotate-45 text-purple-500" />
            <span>LinkHub</span>
          </div>
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-slate-500 hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="text-center text-xs text-slate-600 mt-8">
          &copy; {new Date().getFullYear()} LinkHub. Created with Next.js, Tailwind CSS, Supabase, and Cloudinary.
        </p>
      </div>
    </footer>
  );
}
