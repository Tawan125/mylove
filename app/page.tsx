"use client";

import Image from "next/image";
import type { CSSProperties, FormEvent, PointerEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

const audioSrc = encodeURI("/LANDOKMAI.mp3");

type GalleryItem =
  | { kind: "image"; src: string; title: string; note: string }
  | { kind: "video"; src: string; title: string; note: string };

const GALLERY: GalleryItem[] = [
  {
    kind: "image",
    src: "/1.jpg",
    title: "คิดถึงกันมั้ย",
    note: "รูปแรกที่เราถ่ายด้วยกันเป็นอี่หมวยไอ่แว่นน",
  },
  {
    kind: "image",
    src: "/2.jpg",
    title: "อยากจะบอกว่า",
    note: "เค้ารักเธอมากๆนะอยู่ด้วยกันไปนานๆละ",
  },
  {
    kind: "video",
    src: "/4.mp4",
    title: "รักเธอนะ",
    note: "อยากกลับไปบ้านอยากไปหาเธอมากม๊ากก",
  },
];

const HEARTS = [
  { left: "4%", delay: -1, duration: 12, size: 16, opacity: 0.6 },
  { left: "12%", delay: -3.5, duration: 9, size: 18, opacity: 0.8 },
  { left: "22%", delay: -2.2, duration: 11, size: 14, opacity: 0.7 },
  { left: "33%", delay: -4.4, duration: 10, size: 20, opacity: 0.9 },
  { left: "45%", delay: -1.8, duration: 8, size: 15, opacity: 0.75 },
  { left: "57%", delay: -3.8, duration: 12, size: 19, opacity: 0.85 },
  { left: "63%", delay: -2.6, duration: 9, size: 17, opacity: 0.8 },
  { left: "70%", delay: -5.2, duration: 11.5, size: 16, opacity: 0.7 },
  { left: "78%", delay: -1.4, duration: 10.5, size: 15, opacity: 0.9 },
  { left: "86%", delay: -3.1, duration: 9.5, size: 18, opacity: 0.8 },
  { left: "92%", delay: -2, duration: 12.5, size: 16, opacity: 0.65 },
  { left: "15%", delay: -6.1, duration: 13, size: 14, opacity: 0.75 },
  { left: "38%", delay: -5.5, duration: 9.8, size: 17, opacity: 0.85 },
  { left: "51%", delay: -6.7, duration: 12.2, size: 15, opacity: 0.7 },
  { left: "67%", delay: -7.1, duration: 10.8, size: 16, opacity: 0.9 },
  { left: "82%", delay: -6.4, duration: 11.7, size: 18, opacity: 0.8 },
];

export default function Home() {
  const [message, setMessage] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [lastAnswer, setLastAnswer] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);
  const [currentItem, setCurrentItem] = useState(0);
  const [countdown, setCountdown] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const swipeStartX = useRef<number | null>(null);

  const unlockAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = true;
    audio
      .play()
      .then(() => {
        audio.muted = false;
        return audio.play().catch(() => {});
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.loop = true;
    audio.preload = "auto";
    audio.autoplay = true;
    audio.muted = false;

    let unlocked = false;
    let retryId: ReturnType<typeof setInterval> | null = null;

    const clearRetry = () => {
      if (retryId !== null) {
        clearInterval(retryId);
        retryId = null;
      }
    };

    const playAudio = async () => {
      try {
        // Start muted to satisfy aggressive autoplay policies, then unmute.
        audio.muted = true;
        await audio.play();
        audio.muted = false;
        if (audio.paused) {
          await audio.play();
        }
        unlocked = true;
        clearRetry();
      } catch {
        // keep trying in case autoplay is still blocked
      }
    };

    const resume = async () => {
      await playAudio();
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && !unlocked) {
        void playAudio();
      }
    };

    window.addEventListener("pointerdown", resume, { once: true });
    window.addEventListener("keydown", resume, { once: true });
    document.addEventListener("visibilitychange", handleVisibility);

    void playAudio();
    retryId = setInterval(playAudio, 1800);

    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearRetry();
    };
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = message.trim();

    if (trimmed !== "คิดถึง") {
      const nextCount = wrongCount + 1;
      setWrongCount(nextCount);
      setLastAnswer(trimmed);
      setShowModal(true);
      return;
    }

    setWrongCount(0);
    setLastAnswer("");
    setShowModal(false);
    setShowSuccessModal(true);
    setShowGallery(false);
  };

  const openGallery = useCallback(() => {
    setShowSuccessModal(false);
    setShowGallery(true);
    setCurrentItem(0);
  }, []);

  const goNext = () => {
    setCurrentItem((prev) => {
      const next = prev + 1;
      if (next >= GALLERY.length) {
        setShowEndModal(true);
        return prev; // stay on last until modal handled
      }
      return next;
    });
  };

  const goPrev = () => {
    setCurrentItem((prev) => (prev - 1 + GALLERY.length) % GALLERY.length);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    swipeStartX.current = event.clientX;
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null) return;
    const delta = event.clientX - swipeStartX.current;
    swipeStartX.current = null;

    const threshold = 40;
    if (Math.abs(delta) < threshold) return;

    if (delta < 0) {
      goNext();
    } else {
      goPrev();
    }
  };

  const handlePointerCancel = () => {
    swipeStartX.current = null;
  };

  const handleEndModalClose = () => {
    setShowEndModal(false);
    setCurrentItem(0);
  };

  const currentMedia = GALLERY[currentItem];

  useEffect(() => {
    if (!showSuccessModal) return undefined;
    const timer = setTimeout(() => {
      openGallery();
    }, 3000);
    return () => clearTimeout(timer);
  }, [openGallery, showSuccessModal]);

  useEffect(() => {
    const calcCountdown = () => {
      const now = new Date();
      const target = new Date(now);
      target.setHours(0, 0, 0, 0);
      if (target.getDate() >= 27) {
        target.setMonth(target.getMonth() + 1);
      }
      target.setDate(27);

      const diffMs = target.getTime() - now.getTime();
      if (diffMs <= 0) return "วันนี้แล้ว!";

      const totalSeconds = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      return `เหลือ ${days} วัน ${hours} ชม. ${minutes} นาที ${seconds
        .toString()
        .padStart(2, "0")} วิ`;
    };

    setCountdown(calcCountdown());
    const timer = setInterval(() => {
      setCountdown(calcCountdown());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const modalTitle =
    wrongCount >= 3
      ? "ต้องตอบว่า คิดถึง"
      : wrongCount === 2
        ? `ไม่ใช่ตอบว่า ${lastAnswer || "..."}`
        : "ตอบใหม่อีกทีสิ";

  const modalBody =
    wrongCount >= 3
      ? "ตอบก็ไม่ถูกไปตอบใหม่เลยยย"
      : "";

  return (
    <main className="page" onPointerDown={unlockAudio} onClick={unlockAudio}>
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="auto"
        loop
        playsInline
        autoPlay
        aria-hidden="true"
        tabIndex={-1}
        style={{
          position: "absolute",
          width: 0,
          height: 0,
          opacity: 0,
          pointerEvents: "none",
        }}
      />
      <div className="ambient-glow" />
      <div className="hearts" aria-hidden="true">
        {HEARTS.map((heart, index) => (
          <span
            key={`heart-${heart.left}-${index}`}
            className="heart"
            style={
              {
                left: heart.left,
                animationDuration: `${heart.duration}s`,
                animationDelay: `${heart.delay}s`,
                width: `${heart.size}px`,
                height: `${heart.size}px`,
                opacity: heart.opacity,
              } satisfies CSSProperties
            }
          />
        ))}
      </div>

      {!showGallery && (
        <section className="card">
          <h1 className="text-center">คิดถึงกันมั้ยจ้ะที่รัก</h1>
          <form className="input-area" onSubmit={handleSubmit}>
            <input
              type="text"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              aria-label="ตอบว่าคิดถึง"
              required
            />
            <button type="submit">ส่งความคิดถึง</button>
          </form>



          {showModal && (
            <div
              className="modal-backdrop"
              role="alertdialog"
              aria-modal="true"
              aria-label={modalTitle}
              onClick={() => setShowModal(false)}
            >
              <div
                className="modal"
                onClick={(event) => event.stopPropagation()}
              >
                <p
                  className={`modal-title${
                    wrongCount >= 3 ? " angry" : ""
                  }`}
                >
                  {modalTitle}
                </p>
                <p className="modal-text">{modalBody}</p>
                <button
                  type="button"
                  className="modal-button"
                  onClick={() => setShowModal(false)}
                >
                  ลองอีกที
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {showGallery && (
        <section className="card gallery-card">
         

          <div
            className="gallery-frame"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onClick={goNext}
        >
          <div className="gallery-glow" aria-hidden="true" />
          <div className="gallery-media">
            <div className="media-item" key={`${currentItem}-${currentMedia.kind}`}>
              {currentMedia.kind === "image" ? (
                <Image
                  src={currentMedia.src}
                  alt={currentMedia.title}
                  fill
                  sizes="(max-width: 768px) 90vw, 520px"
                  className="media-image"
                  priority
                />
              ) : (
                <video
                  src={currentMedia.src}
                  controls
                  playsInline
                  loop
                  muted
                  autoPlay
                  poster="/4.mp4"
                />
              )}
            </div>
          </div>

            
          </div>

          <div className="gallery-footer">
            <p className="gallery-title">{currentMedia.title}</p>
            <p className="gallery-note">{currentMedia.note}</p>
          </div>
        </section>
      )}

      {showEndModal && (
        <div
          className="modal-backdrop success-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Love note"
          onClick={handleEndModalClose}
        >
          <div className="burst" aria-hidden="true">
            {Array.from({ length: 120 }).map((_, index) => (
              <span
                key={`end-burst-${index}`}
                className={`burst-heart burst-${(index % 24) + 1}`}
              />
            ))}
          </div>
          <div
            className="modal success-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="modal-title">ไอ่อ้วนนนนของเค้า</p>
            <p className="modal-text">
              อ่านเปิดมาถึงตรงนี้แล้วสินะ <p>Happy anniversary❤️</p>  ตอนนี้กำลังทำอะไรอยู่น่าา คิดถึงกันหรือป่าว
              อยากบอกว่าเค้าคิดถึงเธอมากม๊ากเลยนะ ทำงานเหนื่อยมั้ยไว้จะไปกอดให้หายเหนื่อยนะ
              อดทนกับหน้าที่ของตัวเองก่อนนะ แต่ถ้าเหนื่อยก็คิดถึงเค้าให้เค้าเหนื่อยแทนมันคงได้มั้ง เค้ารักเธอนะจุ้บบบ
            </p>
            อีกไม่กี่วันก็ได้เจอกันแล้วนับเวลาก่อน
            {countdown && (
               
              <p className="modal-text" style={{ fontWeight: 700 }}>
                {countdown}
              </p>
            )}
            {/* <button
              type="button"
              className="modal-button"
              onClick={handleEndModalClose}
            >
              เริ่มวนใหม่อีกครั้ง
            </button> */}
          </div>
        </div>
      )}

      {showSuccessModal && (
        <div
          className="modal-backdrop success-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="คิดถึงเหมือนกันนะ"
          onClick={openGallery}
        >
          <div className="burst" aria-hidden="true">
            {Array.from({ length: 24 }).map((_, index) => (
              <span
                key={`burst-${index}`}
                className={`burst-heart burst-${(index % 12) + 1}`}
              />
            ))}
          </div>
          <div
            className="modal success-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="modal-title text-4xl">คิดถึงเหมือนกันนะ</p>
          </div>
        </div>
      )}
    </main>
  );
}
