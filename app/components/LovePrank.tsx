"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  /** Path under /public, e.g. "/my-photo.jpg" or "/clip.mp4" */
  mediaSrc: string;
  mediaType?: "image" | "video";
};

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const centerOf = (element: HTMLElement, container: HTMLElement) => {
  const elementRect = element.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();

  return {
    x: elementRect.left - containerRect.left + elementRect.width / 2,
    y: elementRect.top - containerRect.top + elementRect.height / 2,
  };
};

const distance = (x1: number, y1: number, x2: number, y2: number) =>
  Math.hypot(x1 - x2, y1 - y2);

export default function LovePrank({ mediaSrc, mediaType = "image" }: Props) {
  const areaRef = useRef<HTMLDivElement>(null);
  const noRef = useRef<HTMLButtonElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const setNoPosition = useCallback((leftPx: number, topPx: number) => {
    const area = areaRef.current;
    const button = noRef.current;
    if (!area || !button) return;

    const areaRect = area.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const padding = 6;
    const left = clamp(leftPx, padding, areaRect.width - buttonRect.width - padding);
    const top = clamp(topPx, padding, areaRect.height - buttonRect.height - padding);

    button.style.left = `${left}px`;
    button.style.top = `${top}px`;
  }, []);

  const moveNoRandomly = useCallback(() => {
    const area = areaRef.current;
    const noButton = noRef.current;
    const yesButton = yesRef.current;
    if (!area || !noButton || !yesButton) return;

    const areaRect = area.getBoundingClientRect();
    const noRect = noButton.getBoundingClientRect();
    const yesRect = yesButton.getBoundingClientRect();
    const yesCenter = centerOf(yesButton, area);
    const padding = 6;
    let chosenPosition: { left: number; top: number } | null = null;

    for (let attempt = 0; attempt < 40; attempt += 1) {
      const availableWidth = Math.max(0, areaRect.width - noRect.width - padding * 2);
      const availableHeight = Math.max(0, areaRect.height - noRect.height - padding * 2);
      const left = Math.random() * availableWidth + padding;
      const top = Math.random() * availableHeight + padding;
      const x = left + noRect.width / 2;
      const y = top + noRect.height / 2;

      if (distance(x, y, yesCenter.x, yesCenter.y) > Math.max(yesRect.width, yesRect.height) * 0.9 + 40) {
        chosenPosition = { left, top };
        break;
      }
    }

    const position = chosenPosition ?? {
      left: Math.random() > 0.5 ? padding : areaRect.width - noRect.width - padding,
      top: Math.random() > 0.5 ? padding : areaRect.height - noRect.height - padding,
    };

    noButton.style.transform = "scale(1.08)";
    window.setTimeout(() => {
      noButton.style.transform = "";
    }, 90);
    setNoPosition(position.left, position.top);
  }, [setNoPosition]);

  useEffect(() => {
    const area = areaRef.current;
    const noButton = noRef.current;
    if (!area || !noButton) return;

    const placeNoButton = () => {
      const areaRect = area.getBoundingClientRect();
      setNoPosition(areaRect.width * 0.7, areaRect.height * 0.35);
    };

    const handlePointerPosition = (clientX: number, clientY: number) => {
      const areaRect = area.getBoundingClientRect();
      const noRect = noButton.getBoundingClientRect();
      const pointerX = clientX - areaRect.left;
      const pointerY = clientY - areaRect.top;
      const noCenterX = noRect.left - areaRect.left + noRect.width / 2;
      const noCenterY = noRect.top - areaRect.top + noRect.height / 2;
      const threshold = Math.max(80, noRect.width * 1.1);

      if (distance(pointerX, pointerY, noCenterX, noCenterY) < threshold) {
        moveNoRandomly();
      }
    };

    const handleMouseMove = (event: MouseEvent) =>
      handlePointerPosition(event.clientX, event.clientY);
    const handleTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) handlePointerPosition(touch.clientX, touch.clientY);
    };
    const handleNoTouch = (event: TouchEvent) => {
      event.preventDefault();
      moveNoRandomly();
    };

    placeNoButton();
    area.addEventListener("mousemove", handleMouseMove);
    area.addEventListener("touchmove", handleTouchMove, { passive: true });
    noButton.addEventListener("mouseenter", moveNoRandomly);
    noButton.addEventListener("touchstart", handleNoTouch, { passive: false });
    window.addEventListener("resize", placeNoButton);

    return () => {
      area.removeEventListener("mousemove", handleMouseMove);
      area.removeEventListener("touchmove", handleTouchMove);
      noButton.removeEventListener("mouseenter", moveNoRandomly);
      noButton.removeEventListener("touchstart", handleNoTouch);
      window.removeEventListener("resize", placeNoButton);
    };
  }, [moveNoRandomly, setNoPosition]);

  useEffect(() => {
    if (!isModalOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsModalOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  return (
    <div className="card">
      <div className="media">
        {mediaType === "video" ? (
          <video src={mediaSrc} autoPlay muted loop playsInline />
        ) : (
          <Image
            src={mediaSrc}
            alt="Portrait"
            fill
            priority
            sizes="(max-width: 720px) 100vw, 340px"
          />
        )}
      </div>

      <div className="content">
        <h1>Do you love me?</h1>
        <p className="lead">Be honest — choose your answer.</p>

        <div className="btn-area" ref={areaRef}>
          <div className="btn-row">
            <button className="yes" ref={yesRef} onClick={() => setIsModalOpen(true)}>
              Yes ❤️
            </button>
          </div>
          <button className="no" ref={noRef} aria-label="No">
            No
          </button>
        </div>

        <p className="note">
          Try clicking <strong>No</strong>… if you can 😅
        </p>
      </div>

      <div
        className={`modal${isModalOpen ? " show" : ""}`}
        aria-hidden={!isModalOpen}
        onClick={() => setIsModalOpen(false)}
      >
        <div
          className="modal-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="love-modal-title"
          onClick={(event) => event.stopPropagation()}
        >
          <h2 id="love-modal-title">Yay! 🥳</h2>
          <p>Thank you — I love you too! 💖</p>
          <button onClick={() => setIsModalOpen(false)}>Close</button>
        </div>
      </div>

      <style jsx>{`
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
        .media {
          position: relative;
          width: 340px;
          max-width: 38%;
          aspect-ratio: 3 / 4;
          border-radius: 10px;
          overflow: hidden;
          flex-shrink: 0;
          background: #111;
        }
        .media :global(img),
        .media video {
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
        .btn-row { display: flex; align-items: center; justify-content: center; position: relative; z-index: 2; }
        button { cursor: pointer; padding: 12px 20px; border-radius: 999px; border: 0; font-weight: 600; font-size: 16px; transition: transform 0.14s ease, box-shadow 0.14s ease; box-shadow: 0 6px 18px rgba(2, 6, 23, 0.45); user-select: none; }
        button:focus-visible { outline: 3px solid #fef08a; outline-offset: 3px; }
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
        .modal-card h2 { margin: 0 0 8px; font-size: 1.3rem; }
        .modal-card p { margin: 0 0 14px; color: #334155; }
        .modal-card button { background: #0b1220; color: white; padding: 10px 14px; border-radius: 8px; }
        @media (max-width: 720px) {
          .card { flex-direction: column; align-items: stretch; }
          .media { width: 100%; max-width: none; aspect-ratio: 16 / 9; }
          .btn-area { height: 180px; }
        }
      `}</style>
    </div>
  );
}
