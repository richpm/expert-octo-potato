"use client";

/**
 * Natural material close-up with an integrated magnifier (Rev 02 §16:
 * "Interactive close-ups may be integrated naturally into photography").
 * No section title, no laboratory chrome — the photograph is the interface.
 *
 * Input: fine pointer — the loupe follows the pointer. Touch — tap to
 * place the loupe (page scrolling is never captured). Keyboard — focus the image; arrow keys move the loupe (Shift for
 * larger steps); Escape hides it. Reduced motion: the loupe appears and
 * moves without easing.
 *
 * Only an approved image is magnified. Without one the slot is a labelled
 * placeholder and the magnifier is inactive.
 */

import { useCallback, useRef, useState, type CSSProperties } from "react";
import { Placeholder } from "@/components/placeholder/Placeholder";
import styles from "./CloseUp.module.css";

const ZOOM = 2.5;

type Props = {
  src?: string;
  alt: string;
  ratio: string;
  /** Labelled when the image is a temporary stand-in. */
  note?: string;
  placeholderSubject: string;
};

export function CloseUp({ src, alt, ratio, note, placeholderSubject }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const moveTo = useCallback((clientX: number, clientY: number) => {
    const r = frameRef.current?.getBoundingClientRect();
    if (!r) return;
    setPos({
      x: Math.min(1, Math.max(0, (clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (clientY - r.top) / r.height)),
    });
  }, []);

  if (!src) {
    return <Placeholder subject={placeholderSubject} reason="Awaiting photography" ratio={ratio} surface="media" />;
  }

  const onKey = (e: React.KeyboardEvent) => {
    const d = e.shiftKey ? 0.1 : 0.03;
    const map: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] };
    if (map[e.key]) {
      e.preventDefault();
      setPos((p) => {
        const base = p ?? { x: 0.5, y: 0.5 };
        return { x: Math.min(1, Math.max(0, base.x + map[e.key][0])), y: Math.min(1, Math.max(0, base.y + map[e.key][1])) };
      });
    } else if (e.key === "Escape") setPos(null);
  };

  return (
    <figure className={styles.closeUp} data-close-up>
      <div
        ref={frameRef}
        className={styles.frame}
        style={{ aspectRatio: ratio, "--src": `url("${src}")` } as CSSProperties}
        tabIndex={0}
        role="img"
        aria-label={`${alt}. Use arrow keys to magnify.`}
        data-surface="media"
        data-cursor="inspect"
        onPointerMove={(e) => e.pointerType === "mouse" && moveTo(e.clientX, e.clientY)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPos(null)}
        onClick={(e) => {
          // Touch / pen: tap places the loupe; mouse already tracks on move.
          if ((e.nativeEvent as PointerEvent).pointerType !== "mouse") moveTo(e.clientX, e.clientY);
        }}
        onKeyDown={onKey}
        onBlur={() => setPos(null)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- approved frame served as-is */}
        <img className={styles.image} src={src} alt="" draggable={false} loading="lazy" decoding="async" />
        {pos && (
          <span
            className={styles.loupe}
            aria-hidden="true"
            style={
              {
                left: `${pos.x * 100}%`,
                top: `${pos.y * 100}%`,
                backgroundSize: `${ZOOM * 100}% auto`,
                backgroundPosition: `${pos.x * 100}% ${pos.y * 100}%`,
              } as CSSProperties
            }
          />
        )}
      </div>
      {note && <figcaption className="t-annotation">{note}</figcaption>}
    </figure>
  );
}
