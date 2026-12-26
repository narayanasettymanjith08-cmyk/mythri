import { Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { BRAND } from '../data/brand';

export default function ContactSection() {
  return (
    <section id="contact" className="contact-section story-section dark-band" aria-labelledby="contact-title">
      <div className="contact-heading">
        <p className="eyebrow">Start a conversation · 06</p>
        <h2 id="contact-title">Ready to discuss your bottle requirement?</h2>
      </div>
      <div className="contact-layout">
        <div className="contact-actions">
          <a href={BRAND.phoneHref}><Phone size={20} /><span><small>Call</small>{BRAND.phoneFormatted}</span></a>
          <a href={BRAND.emailHref}><Mail size={20} /><span><small>Email</small>{BRAND.email}</span></a>
          <a href="https://wa.me/919908846242" target="_blank" rel="noreferrer"><MessageCircle size={20} /><span><small>WhatsApp</small>Start an enquiry</span></a>
          <a href={BRAND.mapsUrl} target="_blank" rel="noreferrer"><MapPin size={20} /><span><small>Directions</small>{BRAND.locationShort}</span></a>
        </div>
        <address>
          {BRAND.addressLines.map((line) => <span key={line}>{line}</span>)}
        </address>
      </div>
    </section>
  );
}
