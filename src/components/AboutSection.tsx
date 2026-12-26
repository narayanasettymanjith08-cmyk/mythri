import { ABOUT_PILLARS, BRAND } from '../data/brand';

export default function AboutSection() {
  return (
    <section id="about" className="about-section story-section" aria-labelledby="about-title">
      <div className="about-heading">
        <p className="eyebrow">About Mythri · 05</p>
        <h2 id="about-title">A clear focus on PET bottle manufacturing.</h2>
      </div>
      <div className="about-layout">
        <p className="about-summary">
          {BRAND.name} is based in {BRAND.locationShort}, with a focused range of clear PET bottle formats for everyday and bulk packaging enquiries.
        </p>
        <div className="pillar-grid">
          {ABOUT_PILLARS.map((pillar) => (
            <article key={pillar.index}>
              <span>{pillar.index}</span>
              <h3>{pillar.title}</h3>
              <p>{pillar.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
