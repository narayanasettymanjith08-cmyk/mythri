import { FORMATION_BEATS } from '../data/brand';

export default function FormationSection() {
  return (
    <section id="formation" className="formation-section story-section" aria-labelledby="formation-title">
      <div className="formation-heading">
        <p className="eyebrow">Formation study · 02</p>
        <h2 id="formation-title">From compact preform to finished form.</h2>
      </div>
      <div className="formation-beats">
        {FORMATION_BEATS.map((beat) => (
          <article className="formation-beat" key={beat.index}>
            <span className="beat-index">{beat.index}</span>
            <div>
              <p className="beat-label">{beat.label}</p>
              <h3>{beat.title}</h3>
              <p>{beat.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
