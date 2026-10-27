'use client';

import { useEffect, useLayoutEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

// Sidebar position at the moment a link is clicked, plus the height of the profile
// inside it (on long pages the sidebar is page-tall but the sticky profile is capped
// at the viewport, and that visible height is what the local time sits at the bottom of)
let sidebarSnapshot: { rect: DOMRect; profileHeight: number } | null = null;

const profileHeight = (sidebar: HTMLElement) =>
  (sidebar.querySelector('.author-profile') as HTMLElement | null)?.getBoundingClientRect().height
  ?? sidebar.getBoundingClientRect().height;

export function ViewTransitions() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleVisibility = () => {
      if (!document.hidden) {
        document.documentElement.style.cursor = 'none';
        requestAnimationFrame(() => {
          document.documentElement.style.cursor = '';
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('#')) return;
      if (anchor.getAttribute('target') === '_blank') return;

      // If a panel is open, snap #main back to its resting position instantly
      // before navigating so the new page doesn't inherit the shifted transform.
      if (document.body.classList.contains('panel-open')) {
        document.body.classList.remove('panel-open');
        const main = document.getElementById('main');
        if (main) {
          main.style.transition = 'none';
          main.style.transform = 'none';
          requestAnimationFrame(() => { main.style.transition = ''; main.style.transform = ''; });
        }
      }

      // Remember where the sidebar is; it stays visible while the next page loads,
      // and the layout effect below slides it from here to its new position.
      const sidebar = document.querySelector('.sidebar') as HTMLElement;
      if (sidebar) sidebarSnapshot = { rect: sidebar.getBoundingClientRect(), profileHeight: profileHeight(sidebar) };

      e.preventDefault();
      router.push(href);
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [router]);

  useLayoutEffect(() => {
    if (!sidebarSnapshot) return;
    const { rect: first, profileHeight: firstH } = sidebarSnapshot;
    sidebarSnapshot = null;

    const sidebar = document.querySelector('.sidebar') as HTMLElement;
    if (!sidebar) return;

    const last = sidebar.getBoundingClientRect();
    const deltaY = first.top - last.top;
    // The local time is pinned to the bottom of the (sticky, viewport-capped) profile, so
    // animate between the profile's visible heights, not the page-tall sidebar's
    const lastH = profileHeight(sidebar);
    const deltaH = lastH - firstH;

    // Animate the line growing in the direction of sidebar movement
    const line = document.getElementById('sidebar-line');
    if (line) {
      line.style.opacity = '1';
      if (Math.abs(deltaY) >= 2) {
        const clipStart = deltaY > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)';
        line.style.clipPath = clipStart;
        const anim = line.animate(
          [{ clipPath: clipStart }, { clipPath: 'inset(0 0 0 0)' }],
          { duration: 650, easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', fill: 'forwards' }
        );
        anim.finished.then(() => { anim.cancel(); line.style.clipPath = ''; });
      } else {
        line.style.clipPath = '';
      }
    }

    if (Math.abs(deltaY) < 2 && Math.abs(deltaH) < 2) return;

    const width = sidebar.offsetWidth;

    const sidebarMargin = parseFloat(getComputedStyle(sidebar).marginRight) || 0;
    const placeholder = document.createElement('div');
    placeholder.style.cssText = `width:${width}px; flex-shrink:0; margin-right:${sidebarMargin}px;`;
    sidebar.parentElement!.insertBefore(placeholder, sidebar);

    // Pin the sidebar at its FIRST position and visible height (top via translateY), so its
    // top (photo) and bottom (local time) each start where they were on the old page.
    // This all happens before the browser paints, so there is no flicker.
    sidebar.style.cssText = `position:fixed; top:${last.top}px; width:${width}px; height:${firstH}px; z-index:10; transform:translateY(${deltaY}px);`;

    requestAnimationFrame(() => {
      const anim = sidebar.animate(
        [
          { transform: `translateY(${deltaY}px)`, height: `${firstH}px` },
          { transform: 'translateY(0)', height: `${lastH}px` },
        ],
        {
          duration: 650,
          easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          fill: 'forwards',
        }
      );

      anim.finished.then(() => {
        anim.cancel();
        sidebar.style.cssText = '';
        placeholder.remove();
      });
    });
  }, [pathname]);

  return null;
}
