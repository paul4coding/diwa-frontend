import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Construction, CreditCard, Lightbulb, Phone, X, ZoomIn } from 'lucide-react';
import PageHero from '../components/common/PageHero';
import { type BonPlanPoster, useBonPlan } from '../utils/bonplan';
import './BonsPlansPage.css';

/*
 * « Bons Plans & ZenCard » : même mise en page que la page de Kapi Consult (compteur, affiches avec
 * visionneuse, cartes « bon plan », fenêtre ZenCard), aux couleurs de Diwa International (rouge et
 * bleu du logo, thèmes clair et sombre). Contenu et mise en page viennent de l'API Bon Plan du groupe
 * (voir src/utils/bonplan.ts) ; sans elle, la page affiche un état vide.
 */

/** Ferme sur Échap et bloque le défilement de la page tant qu'une fenêtre est ouverte. */
function useModal(onClose: () => void, onKey?: (e: KeyboardEvent) => void) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      onKey?.(e);
    };
    window.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onClose, onKey]);
}

function ZencardDialog({ onClose }: { onClose: () => void }) {
  useModal(onClose);
  return (
    <div
      className="dbp-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Recharge ZenCard"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="dbp-dialog">
        <button type="button" className="dbp-dialog-close" onClick={onClose} aria-label="Fermer">
          <X size={20} />
        </button>
        <div className="dbp-dialog-icon">
          <CreditCard size={30} />
        </div>
        <h2>Recharge ZenCard</h2>
        <p>Rechargez votre carte avantages en quelques clics.</p>
        <div className="dbp-notice">
          <Construction size={22} />
          <div>
            <b>Service bientôt disponible</b>
            La recharge en ligne est en cours de déploiement. Contactez-nous pour toute urgence.
          </div>
        </div>
        <div className="dbp-actions">
          <Link to="/contact" className="dbp-btn" onClick={onClose}>
            <Phone size={16} /> Nous contacter
          </Link>
          <button type="button" className="dbp-btn dbp-btn-outline" onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

function Viewer({
  items,
  index,
  onClose,
  onMove,
}: {
  items: BonPlanPoster[];
  index: number;
  onClose: () => void;
  onMove: (step: number) => void;
}) {
  const keys = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onMove(1);
      if (e.key === 'ArrowLeft') onMove(-1);
    },
    [onMove],
  );
  useModal(onClose, keys);
  const item = items[index];
  return (
    <div
      className="dbp-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <button type="button" className="dbp-close" onClick={onClose} aria-label="Fermer">
        <X size={22} />
      </button>
      {items.length > 1 && (
        <button type="button" className="dbp-nav dbp-prev" onClick={() => onMove(-1)} aria-label="Affiche précédente">
          <ChevronLeft size={26} />
        </button>
      )}
      <figure className="dbp-viewer">
        <img src={item.image} alt={item.title} />
        <figcaption>
          {item.title}
          <small>
            {index + 1} / {items.length}
          </small>
        </figcaption>
      </figure>
      {items.length > 1 && (
        <button type="button" className="dbp-nav dbp-next" onClick={() => onMove(1)} aria-label="Affiche suivante">
          <ChevronRight size={26} />
        </button>
      )}
    </div>
  );
}

const EMPTY = { posters: [], cards: [] };

const BonsPlansPage = () => {
  // Mise en page réglée dans l'admin Bon Plan (textes : null = texte du site).
  const { posters, cards: allCards, loading, page } = useBonPlan(EMPTY);
  const cards = page.showCards ? allCards : [];
  const t = page.texts;
  const [view, setView] = useState<number | null>(null);
  const [zencard, setZencard] = useState(false);
  const closeView = useCallback(() => setView(null), []);
  const closeZencard = useCallback(() => setZencard(false), []);
  const move = useCallback(
    (step: number) => setView((i) => (i === null ? i : (i + step + posters.length) % posters.length)),
    [posters.length],
  );

  return (
    <div className="dbp-page" style={{ paddingTop: '80px' }}>
      <PageHero
        tag={t.heroEyebrow ?? 'Diwa International'}
        titleWords={(t.heroTitle ?? 'Bons Plans & ZenCard').split(/\s+/)}
        subtitle={t.heroText ?? 'Offres spéciales, promotions et avantages exclusifs sélectionnés pour vous.'}
        bgImage="/paralax1.webp"
        height="55vh"
      />

      {(page.showZencardButton || page.showCounter) && (
        <div className="dbp-band">
          <div className="dbp-container dbp-band-in">
            {page.showZencardButton && (
              <button type="button" className="dbp-btn" onClick={() => setZencard(true)}>
                <CreditCard size={18} /> {t.buttonLabel ?? 'Recharger ma ZenCard'}
              </button>
            )}
            {page.showCounter && (
              <div className="dbp-stats">
                <div>
                  <b>{loading ? '…' : posters.length + cards.length}</b>
                  <span>Offres actives</span>
                </div>
                <i aria-hidden="true" />
                <div>
                  <b className="dbp-accent">ZenCard</b>
                  <span>Votre carte avantages</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <section className="dbp-section">
        <div className="dbp-container">
          <div className="dbp-head">
            <span className="dbp-tag">{t.sectionEyebrow ?? 'Offres & Promotions'}</span>
            <h2>{t.sectionTitle ?? 'Nos bons plans du moment'}</h2>
          </div>

          {loading ? (
            <div className="dbp-grid">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="dbp-skeleton" />
              ))}
            </div>
          ) : posters.length === 0 && cards.length === 0 ? (
            <div className="dbp-empty">
              <Lightbulb size={40} />
              <h3>Aucun bon plan pour le moment</h3>
              <p>Revenez bientôt pour découvrir nos prochaines offres.</p>
            </div>
          ) : (
            <div className={page.columns === 3 ? 'dbp-grid dbp-grid-3' : 'dbp-grid'}>
              {posters.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  className="dbp-card"
                  onClick={() => setView(i)}
                  aria-label={`Agrandir : ${p.title}`}
                >
                  <span className="dbp-media">
                    <img src={p.image} alt={p.title} loading="lazy" />
                    <span className="dbp-badge">{p.badge || 'ZenCard'}</span>
                    <span className="dbp-zoom" aria-hidden="true">
                      <ZoomIn size={18} />
                    </span>
                  </span>
                  <span className="dbp-foot">
                    <b>{p.title}</b>
                    <ArrowRight size={16} />
                  </span>
                </button>
              ))}
            </div>
          )}

          {cards.length > 0 && (
            <div className="dbp-cards">
              {cards.map((c) => (
                <article key={c.id} className="dbp-text-card">
                  <span className="dbp-icon">
                    <Lightbulb size={24} />
                  </span>
                  {c.badge && <span className="dbp-mini">{c.badge}</span>}
                  <h3>{c.title}</h3>
                  {c.text && <p>{c.text}</p>}
                  {c.url && (
                    <a href={c.url} target="_blank" rel="noopener noreferrer">
                      {c.linkLabel || 'Voir le détail'} <ArrowRight size={15} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {zencard && <ZencardDialog onClose={closeZencard} />}
      {view !== null && posters[view] && <Viewer items={posters} index={view} onClose={closeView} onMove={move} />}
    </div>
  );
};

export default BonsPlansPage;
