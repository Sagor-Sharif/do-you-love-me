// components/LovePrank.tsx
"use client";

import React, { useEffect, useRef } from "react";

type Props = {
    /** Path under /public, e.g. "/my-photo.jpg" or "/clip.mp4" */
    mediaSrc: string;
    /** "image" | "video" */
    mediaType?: "image" | "video";
};

export default function LovePrank({ mediaSrc, mediaType = "image" }: Props) {
    const areaRef = useRef<HTMLDivElement>(null);
    const noRef = useRef<HTMLButtonElement>(null);
    const yesRef = useRef<HTMLButtonElement>(null);

    // Helpers
    const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));
    const centerOf = (el: HTMLElement, within: HTMLElement) => {
        const er = el.getBoundingClientRect();
        const wr = within.getBoundingClientRect();
        return { x: er.left - wr.left + er.width / 2, y: er.top - wr.top + er.height / 2 };
    };
    const dist = (x1: number, y1: number, x2: number, y2: number) => {
        const dx = x1 - x2,
            dy = y1 - y2;
        return Math.sqrt(dx * dx + dy * dy);
    };

    const setNoPos = (leftPx: number, topPx: number) => {
        const area = areaRef.current!;
        const btn = noRef.current!;
        const a = area.getBoundingClientRect();
        const b = btn.getBoundingClientRect();
        const pad = 6;
        const left = clamp(leftPx, pad, a.width - b.width - pad);
        const top = clamp(topPx, pad, a.height - b.height - pad);
        btn.style.left = `${left}px`;
        btn.style.top = `${top}px`;
    };

    const moveNoRandom = () => {
        const area = areaRef.current!;
        const noBtn = noRef.current!;
        const yesBtn = yesRef.current!;
        const a = area.getBoundingClientRect();
        const b = noBtn.getBoundingClientRect();
        const y = yesBtn.getBoundingClientRect();
        const yesCenter = centerOf(yesBtn, area);

        const pad = 6;
        const maxAttempts = 40;
        let attempt = 0;
        let chosen: { left: number; top: number } | null = null;

        while (attempt < maxAttempts) {
            attempt++;
            const left = Math.random() * (a.width - b.width - pad * 2) + pad;
            const top = Math.random() * (a.height - b.height - pad * 2) + pad;
            const cx = left + b.width / 2;
            const cy = top + b.height / 2;
            const d = dist(cx, cy, yesCenter.x, yesCenter.y);
            if (d > Math.max(y.width, y.height) * 0.9 + 40) {
                chosen = { left, top };
                break;
            }
        }

        if (!chosen) {
            chosen = {
                left: Math.random() > 0.5 ? pad : a.width - b.width - pad,
                top: Math.random() > 0.5 ? pad : a.height - b.height - pad,
            };
        }

        noBtn.style.transform = "scale(1.08)";
        setTimeout(() => (noBtn.style.transform = ""), 90);
        setNoPos(chosen.left, chosen.top);
    };

    useEffect(() => {
        const area = areaRef.current!;
        const noBtn = noRef.current!;
        const yesBtn = yesRef.current!;

        // initial placement for "No"
        const a = area.getBoundingClientRect();
        setNoPos(a.width * 0.7, a.height * 0.35);

        const onPointerMove = (clientX: number, clientY: number) => {
            const ar = area.getBoundingClientRect();
            const px = clientX - ar.left;
            const py = clientY - ar.top;

            const nr = noBtn.getBoundingClientRect();
            const noCenter = { x: nr.left - ar.left + nr.width / 2, y: nr.top - ar.top + nr.height / 2 };
            const threshold = Math.max(80, nr.width * 1.1);

            if (dist(px, py, noCenter.x, noCenter.y) < threshold) moveNoRandom();
        };

        const mouseMove = (e: MouseEvent) => onPointerMove(e.clientX, e.clientY);
        const touchMove = (e: TouchEvent) => {
            const t = e.touches[0];
            if (t) onPointerMove(t.clientX, t.clientY);
        };

        const onNoEnter = () => moveNoRandom();
        const onNoTouch = (e: TouchEvent) => {
            e.preventDefault();
            moveNoRandom();
        };

        area.addEventListener("mousemove", mouseMove);
        area.addEventListener("touchmove", touchMove, { passive: true });
        noBtn.addEventListener("mouseenter", onNoEnter);
        noBtn.addEventListener("touchstart", onNoTouch as any, { passive: false });

        const onResize = () => {
            const ar = area.getBoundingClientRect();
            setNoPos(ar.width * 0.7, ar.height * 0.35);
        };
        window.addEventListener("resize", onResize);

        // Yes click => simple modal
        const modal = document.getElementById("love-modal")!;
        const closeBtn = document.getElementById("love-close")!;
        const onYes = () => modal.classList.add("show");
        const onClose = () => modal.classList.remove("show");
        yesBtn.addEventListener("click", onYes);
        closeBtn.addEventListener("click", onClose);

        return () => {
            area.removeEventListener("mousemove", mouseMove);
            area.removeEventListener("touchmove", touchMove);
            noBtn.removeEventListener("mouseenter", onNoEnter);
            noBtn.removeEventListener("touchstart", onNoTouch as any);
            window.removeEventListener("resize", onResize);
            yesBtn.removeEventListener("click", onYes);
            closeBtn.removeEventListener("click", onClose);
        };
    }, []);

    return (
        <div className="card">
            <div className="left">
                {mediaType === "video" ? (
                    <video src={mediaSrc} autoPlay muted loop playsInline />
                ) : (
                    <img src={mediaSrc} alt="photo" />
                )}
            </div>

            <div className="content">
                <h1>Do you love me?</h1>
                <p className="lead">Be honest — choose your answer.</p>

                <div className="btn-area" ref={areaRef}>
                    <div className="btn-row">
                        <button className="yes" ref={yesRef}>
                            Yes ❤️
                        </button>
                    </div>
                    <button className="no" ref={noRef} aria-label="No">
                        No
                    </button>
                </div>

                <p className="note">Try clicking <strong>No</strong>… if you can 😅</p>
            </div>

            {/* Modal */}
            <div className="modal" id="love-modal" aria-hidden="true">
                <div className="modal-card">
                    <h3>Yay! 🥳</h3>
                    <p>Thank you — I love you too! 💖</p>
                    <button id="love-close">Close</button>
                </div>
            </div>

            <style jsx>{`
        :global(body) { margin: 0; }
        .card {
          width: 920px;
          max-width: 100%;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.02));
          border-radius: 14px;
          padding: 18px;
          color: #fff;
          overflow: hidden;
          position: relative;
          display: flex;
          gap: 18px;
          align-items: center;
          box-shadow: 0 10px 30px rgba(2, 6, 23, 0.6);
          backdrop-filter: blur(2px);
          background-color: #0b1020;
        }
        .left {
          width: 340px;
          max-width: 38%;
          aspect-ratio: 3 / 4;
          border-radius: 10px;
          overflow: hidden;
          flex-shrink: 0;
          background: #111;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .left img,
        .left video {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .content { flex: 1; padding: 8px 12px; }
        h1 { margin: 8px 0 6px; font-size: 28px; color: #fff; letter-spacing: 0.2px; }
        .lead { margin: 0 0 12px; color: rgba(255, 255, 255, 0.85); }

        .btn-area {
          position: relative;
          height: 220px;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.02), rgba(255, 255, 255, 0.01));
          border-radius: 10px;
          padding: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .btn-row { display: flex; gap: 18px; align-items: center; justify-content: center; position: relative; z-index: 2; }
        button { cursor: pointer; padding: 12px 20px; border-radius: 999px; border: 0; font-weight: 600; font-size: 16px; transition: transform 0.14s ease, box-shadow 0.14s ease; box-shadow: 0 6px 18px rgba(2, 6, 23, 0.45); user-select: none; }
        .yes { background: linear-gradient(180deg, #ff6b6b, #ff3b3b); color: white; }
        .yes:active { transform: scale(0.98); }
        .no {
          position: absolute;
          background: transparent;
          color: white;
          border: 2px solid rgba(255, 255, 255, 0.12);
          padding: 10px 16px;
          backdrop-filter: blur(6px);
          transition: transform 0.08s ease;
          pointer-events: auto;
        }
        .note { margin-top: 10px; color: rgba(255, 255, 255, 0.6); font-size: 13px; }

        .modal {
          position: fixed;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(2, 6, 23, 0.6);
          visibility: hidden;
          opacity: 0;
          transition: opacity 0.18s ease, visibility 0.18s;
          z-index: 9999;
        }
        .modal.show { visibility: visible; opacity: 1; }
        .modal-card {
          background: white;
          color: #0b1220;
          padding: 22px;
          border-radius: 10px;
          max-width: 420px;
          text-align: center;
          box-shadow: 0 14px 40px rgba(2, 6, 23, 0.4);
        }
        .modal-card h3 { margin: 0 0 8px; }
        .modal-card p { margin: 0 0 14px; color: #334155; }
        .modal-card button { background: #0b1220; color: white; padding: 10px 14px; border-radius: 8px; }
        @media (max-width: 720px) {
          .card { flex-direction: column; align-items: stretch; }
          .left { width: 100%; aspect-ratio: 16 / 9; }
          .btn-area { height: 180px; }
        }
      `}</style>
        </div>
    );
}
