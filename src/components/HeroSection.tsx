import { ArrowDown, ArrowRight } from 'lucide-react';
import { BRAND } from '../data/brand';

export default function HeroSection() {
  return (
    <section id="home" className="hero-section story-section" aria-labelledby="hero-title">
      <div className="hero-copy copy-scrim">
        <p className="eyebrow">PET Bottle Manufacturing · Srikakulam</p>
        <h1 id="hero-title">{BRAND.tagline}</h1>
        <p className="hero-description">{BRAND.supportingLine}</p>
        <div className="hero-actions">
          <a className="button button-primary" href="#products">
            Explore Products <ArrowRight size={18} />
          </a>
          <a className="button button-secondary" href="#contact">Contact Us</a>
        </div>
      </div>
      <a className="scroll-cue" href="#formation" aria-label="Scroll to bottle formation">
        <span>Discover the shape</span>
        <span className="scroll-cue-line"><ArrowDown size={17} /></span>
      </a>
    </section>
  );
}
