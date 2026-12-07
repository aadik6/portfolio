'use client';

import React, { useEffect, useRef, useState } from 'react';
import { getDefaultTechIcon, normalizeTechList } from '../lib/projectService';

function normalizeExternalUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function Card({ title, img, tech, techs, para, gitlink, hostedLink }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const desktopDescRef = useRef(null);
  const mobileDescRef = useRef(null);

  const imageSrc = typeof img === 'object' && img?.src ? img.src : img;
  const techList = normalizeTechList(techs ?? tech);
  const description = String(para || '').trim();

  const gitHref = normalizeExternalUrl(gitlink);
  const liveHref = normalizeExternalUrl(hostedLink);

  useEffect(() => {
    const checkOverflow = () => {
      if (isExpanded) return;
      const visibleEl = [desktopDescRef.current, mobileDescRef.current].find(
        (el) => el && el.clientHeight > 0
      );
      if (visibleEl) {
        setHasOverflow(visibleEl.scrollHeight > visibleEl.clientHeight + 1);
      }
    };

    const rafId = requestAnimationFrame(checkOverflow);
    document.fonts?.ready?.then(checkOverflow);

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(checkOverflow);
      if (desktopDescRef.current) observer.observe(desktopDescRef.current);
      if (mobileDescRef.current) observer.observe(mobileDescRef.current);
    }

    window.addEventListener('resize', checkOverflow);
    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', checkOverflow);
    };
  }, [description, techList.length, isExpanded]);

  const renderCardContent = (hoverBorderClass, descRef) => (
    <div
      className={`tw-card tw-bg-[#1e293b] tw-rounded-[8px] tw-shadow-lg tw-overflow-hidden tw-w-[300px] tw-flex tw-flex-col tw-border tw-border-transparent ${hoverBorderClass} tw-transition tw-duration-300`}
    >
      {/* Image Section */}
      <div className="tw-relative tw-flex-shrink-0 tw-bg-[#011221]">
        {imageSrc && (
          <img
            src={imageSrc}
            alt={title || 'Project_image'}
            className="tw-w-full tw-h-full tw-object-cover"
          />
        )}
        {techList.length > 0 && (
          <div className="tw-absolute tw-top-2.5 tw-right-2.5 tw-flex tw-items-center tw-gap-1.5 tw-bg-transparent">
            {techList.slice(0, 4).map((t) => (
              <span
                key={t}
                title={t}
                className="tw-w-7 tw-h-7 tw-flex tw-items-center tw-justify-center tw-rounded-full tw-bg-[#4D5BCE] tw-text-white tw-shadow-md"
              >
                <i className={`${getDefaultTechIcon(t)} tw-bg-transparent tw-text-white tw-text-sm tw-leading-none`}></i>
              </span>
            ))}
            {techList.length > 4 && (
              <span className="tw-w-7 tw-h-7 tw-flex tw-items-center tw-justify-center tw-rounded-full tw-bg-[#4D5BCE] tw-text-white tw-text-[10px] tw-font-bold tw-leading-none tw-shadow-md">
                +{techList.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="tw-p-3.5 tw-flex tw-flex-col">
        {title && (
          <h3 className="tw-text-white tw-text-sm tw-font-semibold tw-truncate tw-mb-1.5" title={title}>
            {title}
          </h3>
        )}

        {techList.length > 0 && (
          <div className="tw-flex tw-flex-wrap tw-gap-1.5 tw-mb-2">
            {techList.map((t) => (
              <span
                key={t}
                className="tw-inline-flex tw-items-center tw-gap-1 tw-bg-[#011221] tw-border tw-border-[#1E2D3D] tw-text-[#43D9AD] tw-text-[10px] tw-px-2 tw-py-0.5 tw-rounded-full"
              >
                <i className={getDefaultTechIcon(t)}></i>
                {t}
              </span>
            ))}
          </div>
        )}

        <p
          ref={descRef}
          className={`tw-text-[#607B96] tw-text-xs tw-leading-relaxed tw-text-left tw-break-words ${
            isExpanded ? '' : 'tw-line-clamp-4'
          }`}
        >
          {description}
        </p>

        {/* Footer Actions */}
        {(hasOverflow || isExpanded || gitHref || liveHref) && (
          <div className="tw-mt-3 tw-pt-2.5 tw-border-t tw-border-[#1E2D3D]/70 tw-flex tw-items-center tw-justify-between tw-gap-2">
            {hasOverflow || isExpanded ? (
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="tw-text-[11px] tw-text-[#43D9AD] hover:tw-underline tw-font-mono tw-cursor-pointer"
              >
                {isExpanded ? 'show less' : 'read more...'}
              </button>
            ) : (
              <span />
            )}

            <div className="tw-flex tw-items-center tw-gap-2.5">
              {gitHref && (
                <a
                  href={gitHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="View Repository"
                  className="tw-text-[#607B96] hover:tw-text-white tw-transition"
                >
                  <i className="ri-github-fill tw-text-[18px]"></i>
                </a>
              )}
              {liveHref && (
                <a
                  href={liveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="View Live Site"
                  className="tw-text-[#607B96] hover:tw-text-[#43D9AD] tw-transition"
                >
                  <i className="ri-cast-line tw-text-[18px]"></i>
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <div className="desktop">
        <div className="tw-flex tw-justify-center tw-items-start tw-gap-8 tw-p-6 tw-flex-wrap">
          {renderCardContent('hover:tw-border-[#43D9AD]', desktopDescRef)}
        </div>
      </div>
      <div className="mobile-card">
        <div className="tw-flex tw-justify-center tw-items-start tw-gap-8 tw-p-4 tw-flex-wrap">
          {renderCardContent('hover:tw-border-green-500', mobileDescRef)}
        </div>
      </div>
    </>
  );
}

export default Card;
