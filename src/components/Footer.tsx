import { BRAND } from '../data/brand';

export default function Footer() {
  return (
    <footer className="site-footer">
      <a className="footer-brand" href="#home">{BRAND.name}</a>
      <nav aria-label="Footer navigation">
        {BRAND.navLinks.map((link) => (
          <a key={link.href} href={link.href}>{link.label}</a>
        ))}
      </nav>
      <p>© {new Date().getFullYear()} {BRAND.name}</p>
    </footer>
  );
}
