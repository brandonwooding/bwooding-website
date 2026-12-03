import React from 'react';
import { Page } from '../../types';

// base64 so the address isn't sitting in the HTML for scrapers
export const EMAIL = atob('aGVsbG9AYnJhbmRvbndvb2RpbmcuY29t');

// shared page heading: bold italic, as in the design
export const HEADING = 'font-bold italic uppercase tracking-[.02em]';

export const formatDate = (iso: string, day = true) =>
  new Date(iso).toLocaleDateString('en-GB', { ...(day && { day: '2-digit' }), month: 'short', year: 'numeric' });

const NAV: [Page, string][] = [[Page.Profile, 'profile'], [Page.Blog, 'blog'], [Page.Projects, 'projects']];
const item = 'self-start hover:underline';

// photo tinted into the site blue: luminance mapped from ink (#0d34a0) up to white
const Avatar = () => (
  <a href="/#profile" aria-label="profile" className="relative block w-[72px] h-[64px] mb-3">
    <svg width="0" height="0" className="absolute">
      <filter id="duotone" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values=".284 .557 .108 0 .051  .238 .467 .091 0 .204  .111 .219 .042 0 .627  0 0 0 1 0" />
      </filter>
    </svg>
    <span className="absolute inset-x-0 bottom-0 h-[38px] border border-ink" />
    <img src="/images/id-photo.png" alt="" className="relative -top-px -left-px w-full h-full object-cover object-top [filter:url(#duotone)_contrast(1.1)]" />
  </a>
);

const Layout: React.FC<{ children: React.ReactNode; currentPage: Page }> = ({ children, currentPage }) => (
  <div className="min-h-screen md:flex">
    <aside className="flex flex-col px-6 pt-8 md:fixed md:inset-y-0 md:w-[300px] md:pl-[100px] md:pt-8 md:pb-14">
      <Avatar />
      {/* narrow screens: menu sits on the right of the name's line, without "profile" (the name links there); desktop: stacked under it */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 md:block">
        <a href="/#profile" className={item}>brandon wooding</a>
        <nav className="flex flex-wrap md:flex-col gap-x-3 md:mt-[26px]">
          {NAV.map(([page, label]) => (
            <a key={page} href={`/#${page}`} aria-current={currentPage === page ? 'page' : undefined} className={`${item} ${currentPage === page ? 'underline' : ''} ${page === Page.Profile ? 'max-md:hidden' : ''}`}>
              {label}
            </a>
          ))}
          <a href={`mailto:${EMAIL}`} className={`${item} md:hidden`}>contact</a>
        </nav>
      </div>
      <a href={`mailto:${EMAIL}`} className={`${item} hidden md:block mt-auto`}>contact</a>
    </aside>
    {/* top padding = aside pt-8 (32) + avatar 64 + mb-3 (12), so the page heading lines up with "brandon wooding" */}
    <main className="md:ml-[300px] flex-1 min-w-0 px-6 pt-10 pb-16 md:pr-12 md:pt-[108px]">{children}</main>
  </div>
);

export default Layout;
