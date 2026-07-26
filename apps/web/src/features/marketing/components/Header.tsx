import { Link } from 'react-router-dom';
import { NAV_LINKS } from '../content';

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-cream-300/80 bg-cream-50/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-lg py-md">
        <a href="#top" className="flex items-center gap-xs">
          <img src="/amalogo.png" alt="Amakan" className="h-8 w-8" />
          <span className="font-display text-xl font-semibold text-ink-900">amakan</span>
        </a>

        <nav className="hidden items-center gap-xl md:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="text-sm font-semibold text-ink-600 hover:text-ink-900">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-md">
          <Link to="/orders" className="hidden text-sm font-semibold text-ink-600 hover:text-ink-900 sm:inline">
            Log in
          </Link>
          <Link
            to="/orders"
            className="rounded-md bg-terracotta-500 px-md py-sm text-sm font-semibold text-cream-50 transition-colors hover:bg-terracotta-600"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
