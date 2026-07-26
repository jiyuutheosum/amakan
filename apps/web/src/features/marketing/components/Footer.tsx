import { FOOTER } from '../content';
import { FacebookIcon, InstagramIcon } from './icons';

export function Footer() {
  return (
    <footer className="border-t border-cream-300 bg-cream-100 px-lg py-2xl">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-xl sm:grid-cols-4">
        <div className="col-span-2 flex flex-col gap-sm sm:col-span-1">
          <div className="flex items-center gap-xs">
            <img src="/amalogo.png" alt="Amakan" className="h-7 w-7" />
            <span className="font-display text-lg font-semibold text-ink-900">amakan</span>
          </div>
          <div className="flex items-center gap-sm">
            {/* Placeholder handles — swap hrefs once real social accounts exist. */}
            <a href="#" aria-label="Facebook" className="text-ink-400 hover:text-terracotta-600">
              <FacebookIcon className="h-5 w-5" />
            </a>
            <a href="#" aria-label="Instagram" className="text-ink-400 hover:text-terracotta-600">
              <InstagramIcon className="h-5 w-5" />
            </a>
          </div>
        </div>

        {FOOTER.columns.map((col) => (
          <div key={col.heading} className="flex flex-col gap-sm">
            <h3 className="text-sm font-semibold text-ink-800">{col.heading}</h3>
            {col.links.map((link) => (
              <a key={link.label} href={link.href} className="text-sm text-ink-600 hover:text-terracotta-600">
                {link.label}
              </a>
            ))}
          </div>
        ))}
      </div>

      <p className="mx-auto mt-xl max-w-6xl border-t border-cream-300 pt-lg text-xs text-ink-400">{FOOTER.credit}</p>
    </footer>
  );
}
