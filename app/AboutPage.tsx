'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './about.css';
import { Typewriter } from '@/components/Typewriter';
import { ImageGrid } from '@/components/ImageGrid';
import { Button } from '@/components/Button';
import { CloseButton } from '@/components/CloseButton';
import { ExperienceTimeline } from '@/components/ExperienceTimeline';
import type { Experience } from '@/lib/experience';
import type { Achievement } from '@/lib/achievements';
import { AchievementsList } from '@/components/AchievementsList';

type PanelId = 'achievements' | 'experience';

export function AboutPage({ experience, achievements }: { experience: Experience[]; achievements: Achievement[] }) {
  const [panel, setPanel] = useState<PanelId | null>(null);
  const [activePanel, setActivePanel] = useState<PanelId | null>(null);
  const [mounted, setMounted] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => { setMounted(true); }, []);

  // Promote #main to its own layer only while its transform animates (see globals.css)
  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    const start = (e: TransitionEvent) => {
      if (e.target === main && e.propertyName === 'transform') document.body.classList.add('panel-moving');
    };
    const end = (e: TransitionEvent) => {
      if (e.target === main && e.propertyName === 'transform') document.body.classList.remove('panel-moving');
    };
    main.addEventListener('transitionrun', start);
    main.addEventListener('transitionend', end);
    main.addEventListener('transitioncancel', end);
    return () => {
      main.removeEventListener('transitionrun', start);
      main.removeEventListener('transitionend', end);
      main.removeEventListener('transitioncancel', end);
      document.body.classList.remove('panel-moving');
    };
  }, []);

  useEffect(() => {
    // Fit #main into the space left of the panel: scale it down just enough,
    // then centre it there. Uses layout (untransformed) metrics, so it's safe on resize.
    function fit() {
      const main = document.getElementById('main');
      const shutter = document.querySelector<HTMLElement>('.roller-shutter');
      if (!main || !shutter) return;
      const free = shutter.offsetLeft; // panel's left edge (layout position, ignores its transform)
      const scale = Math.min(1, free / main.offsetWidth);
      const shift = (free - main.offsetWidth * scale) / 2 - main.offsetLeft;
      document.body.style.setProperty('--panel-scale', String(scale));
      document.body.style.setProperty('--panel-shift', `${shift}px`);
    }

    if (panel) {
      fit();
      window.addEventListener('resize', fit);
    }
    document.body.classList.toggle('panel-open', !!panel);
    return () => {
      window.removeEventListener('resize', fit);
      document.body.classList.remove('panel-open');
    };
  }, [panel]);

  // Close on Esc or on a click outside the panel (the Achievements/Experience
  // toggles are excluded so they can still switch or close the panel themselves)
  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('.roller-shutter, [data-panel-toggle]')) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [panel]);

  function toggle(id: PanelId) {
    if (panel === id) {
      setPanel(null);
      clearTimeout(closeTimer.current);
      closeTimer.current = setTimeout(() => setActivePanel(null), 300);
    } else {
      clearTimeout(closeTimer.current);
      setActivePanel(id);
      setPanel(id);
    }
  }

  function close() {
    setPanel(null);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setActivePanel(null), 300);
  }

  const shutter = (
    <div
      className={`roller-shutter${panel ? ' roller-shutter--open' : ''}`}
      role="dialog"
      aria-label={activePanel === 'achievements' ? 'Achievements' : 'Experience'}
    >
      <div className="roller-shutter__inner">
        <div className="roller-shutter__header">
          <h2 className="roller-shutter__title">
            {activePanel === 'achievements' ? 'Achievements' : 'Experience'}
          </h2>
          <CloseButton onClick={close} />
        </div>
        <div className="roller-shutter__body">
          {activePanel === 'achievements' && <AchievementsList items={achievements} />}
          {activePanel === 'experience' && <ExperienceTimeline items={experience} />}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="flex flex-wrap items-stretch gap-6 mb-6">

        {/* Left column: header + bio box */}
        <div className="flex-1 min-w-75 flex flex-col gap-3 seg-right">

          {/* Header */}
          <div className="px-1">
            <h1 style={{ fontFamily: 'var(--heading)', fontWeight: 300, marginBottom: '0.1rem' }}>
              Namaste World! 👋🏼 I&apos;m Rushiraj
            </h1>
            <Typewriter />
          </div>

          {/* Bio card */}
          <div className="flex-1 px-6 py-5" style={{ background: 'var(--card)', color: 'var(--font-col)', borderRadius: 'var(--radius)' }}>
            <p style={{ margin: `0 0 var(--para-gap) 0` }}>
              I&apos;m a Research Engineer at MBZUAI, working on post-training multimodal models with{' '}
              <a href="https://hishamcholakkal.com/" target="_blank" rel="noopener noreferrer">Dr. Hisham Cholakkal</a>.
            </p>
            <p style={{ margin: `0 0 var(--para-gap) 0` }}>
              My research interests span <i>Computer Vision, AI Safety, Human-AI Interaction, and Reinforcement Learning</i>.
              More recently, I&apos;ve developed a deeper interest in <i>Mechanistic Interpretability</i> and am actively exploring the space.
            </p>
            <p style={{ margin: `0 0 var(--para-gap) 0` }}>
              I hold a B.Tech in Computer Science majoring in Artificial Intelligence, from Plaksha University, India.
              I have published my research outputs at several top conferences and journals.
              Beyond research, I&apos;m an enthusiastic advocate for open source and an active contributor to its community.
            </p>
            <p style={{ margin: 0 }}>
              <i className="fas fa-bolt" style={{ color: 'var(--accent)' }} /> <i>Eager to explore new ideas, build stuff and make an impact through innovation!</i>
            </p>
          </div>

        </div>

        {/* Right column: image grid + vertical history strip */}
        <div className="flex items-start self-end justify-center gap-2 comp-grid-col about-img-section">
          <ImageGrid />
          <div className="comp-history-strip">
            curious corners of computing
          </div>
        </div>

        {/* Nav buttons */}
        <div className="flex flex-wrap gap-3 px-1 about-nav-section">
          <Button href="/projects">Projects</Button>
          <Button href="/publications">Publications</Button>
          <Button href="https://medium.com/@gadhvirushiraj" target="_blank" rel="noopener noreferrer">Blogs</Button>
          <Button href="/cv">CV</Button>
          <span className="mobile-hide-btn" data-panel-toggle>
            <Button variant="card" active={panel === 'achievements'} onClick={() => toggle('achievements')}>Achievements</Button>
          </span>
          <span className="mobile-hide-btn" data-panel-toggle>
            <Button variant="card" active={panel === 'experience'} onClick={() => toggle('experience')}>Experience</Button>
          </span>
        </div>

        {/* Mobile-only inline sections */}
        <div className="mobile-inline-section">
          <h3 style={{ fontFamily: 'var(--heading)', marginBottom: '0.75rem' }}>Achievements</h3>
          <AchievementsList items={achievements} />
        </div>
        <div className="mobile-inline-section">
          <h3 style={{ fontFamily: 'var(--heading)', marginBottom: '0.75rem' }}>Experience</h3>
          <ExperienceTimeline items={experience} />
        </div>

      </div>

      {mounted && createPortal(shutter, document.body)}
    </>
  );
}
