import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BRAND } from '../data/brand';

export default function Navigation() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const closeOnResize = () => {
      if (window.innerWidth >= 768) setOpen(false);
    };
    window.addEventListener('resize', closeOnResize);
    return () => window.removeEventListener('resize', closeOnResize);
  }, []);

  return (
    <header className="site-header">
      <a className="brand-lockup" href="#home" aria-label="MYTHRI PET INDUSTRIES home">
        <span className="brand-mark" aria-hidden="true">M</span>
        <span>
          <strong>MYTHRI</strong>
          <small>PET INDUSTRIES</small>
        </span>
      </a>
      <button
        className="menu-button"
        type="button"
        aria-expanded={open}
        aria-controls="primary-navigation"
        aria-label={open ? 'Close navigation' : 'Open navigation'}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      <nav id="primary-navigation" className={open ? 'nav-links is-open' : 'nav-links'} aria-label="Primary navigation">
        {BRAND.navLinks.map((link) => (
          <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
            {link.label}
          </a>
        ))}
        <a className="nav-enquire" href="https://wa.me/919908846242" target="_blank" rel="noreferrer">
          WhatsApp
        </a>
      </nav>
    </header>
  );
}
