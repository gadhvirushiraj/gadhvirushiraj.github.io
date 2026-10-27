'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import type { Publication } from '@/lib/publications';

function AuthorToken({ name }: { name: string }) {
  const hasstar = name.endsWith('*');
  const clean = hasstar ? name.slice(0, -1) : name;
  const isMe = clean.trim() === 'Rushiraj Gadhvi';
  const inner = isMe ? <strong>{clean}</strong> : <>{clean}</>;
  return <>{inner}{hasstar && <sup>*</sup>}</>;
}

function AuthorsList({ authors, clamp }: { authors: string; clamp?: boolean }) {
  const parts = authors.split(', ');
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  // Collapsed: show as many whole lines as fit in the space left in the card,
  // then ellipsis. The box is flex: 1, so its height is the space available.
  useEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box || !text || !clamp) return;
    const fit = () => {
      const cs = getComputedStyle(text);
      const space = box.clientHeight - parseFloat(cs.marginTop);
      const lines = Math.max(1, Math.floor(space / parseFloat(cs.lineHeight)));
      text.style.setProperty('--author-lines', String(lines));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [clamp]);

  return (
    <div ref={boxRef} className={clamp ? 'pub-card__authors-box' : undefined}>
      <p ref={textRef} className={`pub-card__authors${clamp ? ' pub-card__authors--clamp' : ''}`}>
        {parts.map((name, i) => (
          <span key={i}><AuthorToken name={name} />{i < parts.length - 1 ? ', ' : ''}</span>
        ))}
      </p>
    </div>
  );
}

export function PubCard({ pub, expanded, onToggle, eager }: { pub: Publication; expanded: boolean; onToggle: () => void; eager?: boolean }) {
  const hasAbstract = !!pub.abstract;

  return (
    <div className={`pub-card${expanded ? ' pub-card--expanded' : ''}`}>
      <div className="pub-card__top">
        <div className="pub-card__img">
          {pub.preview_image ? (
            <Image
              src={pub.preview_image}
              alt={pub.title}
              width={118}
              height={168}
              loading={eager ? 'eager' : 'lazy'}
            />
          ) : (
            <span className="pub-card__img-placeholder">Yet to Release</span>
          )}
        </div>

        <div className="pub-card__body">
          <h3 className="pub-card__title">{pub.title}</h3>

          <div className="pub-card__meta">
            {pub.status
              .replace(/^Accepted,\s*/i, '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
              .map((venue) => (
                <span key={venue} className="pub-card__status">
                  {venue}
                </span>
              ))}
            {pub.arxiv && (
              <a href={pub.arxiv} target="_blank" rel="noopener noreferrer" className="pub-card__btn">
                <i className="ai ai-arxiv" /> arXiv
              </a>
            )}
            {pub.openreview && (
              <a href={pub.openreview} target="_blank" rel="noopener noreferrer" className="pub-card__btn">
                <i className="fas fa-file-alt" /> OR
              </a>
            )}
            {pub.paperurl && (
              <a href={pub.paperurl} target="_blank" rel="noopener noreferrer" className="pub-card__btn">
                <i className="fas fa-file-alt" /> DOI
              </a>
            )}
            {hasAbstract && (
              <button className="pub-abstract__toggle" onClick={onToggle} aria-expanded={expanded}>
                {expanded ? 'Hide Abstract' : 'Read Abstract'}
              </button>
            )}
          </div>

          <AuthorsList authors={pub.authors} clamp={!expanded} />
        </div>
      </div>

      {hasAbstract && (
        <div className="pub-abstract" aria-hidden={!expanded} inert={!expanded}>
          <div className="pub-abstract__inner">
            <p className="pub-abstract__text">{pub.abstract}</p>
          </div>
        </div>
      )}
    </div>
  );
}
