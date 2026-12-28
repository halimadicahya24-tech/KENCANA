"use client";

import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Maximize2,
  Minimize2,
  Search,
  Smartphone,
  Sparkles,
  Truck,
} from "lucide-react";
import { EDUCATION_TOPICS } from "@/data/mockData";

interface EdukasiTabProps {
  onStartKiosk: () => void;
  onStartPickup: () => void;
}

const SORTING_GUIDE: {
  name: string;
  path: "box" | "pickup";
  reason: string;
}[] = [
  { name: "HP / Smartphone Bekas", path: "box", reason: "Muat di loker Kiosk Box & poin instan" },
  { name: "Televisi Tabung / LED", path: "pickup", reason: "Ukuran besar & berisiko (timbal/kaca)" },
  { name: "Kabel, Charger & Earphone", path: "box", reason: "Langsung masuk slot kabel Kiosk Box" },
  { name: "Powerbank & Baterai Li-ion", path: "box", reason: "Masuk kompartemen anti-panas Kiosk Box" },
  { name: "Kulkas & Freezer", path: "pickup", reason: "Mengandung gas refrigeran bertekanan" },
  { name: "Mesin Cuci & AC Split", path: "pickup", reason: "Butuh armada kurir 2 personil" },
  { name: "PC Desktop & Printer", path: "pickup", reason: "Dimensi besar & komponen B3 PCB" },
];

export function EdukasiTab({ onStartKiosk, onStartPickup }: EdukasiTabProps) {
  const [query, setQuery] = useState("");
  const [expandedGuide, setExpandedGuide] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{ isDown: boolean; startX: number; scrollLeft: number }>({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
  });

  const getStepWidth = () => {
    const el = carouselRef.current;
    if (!el || !el.firstElementChild) return 297;
    return (el.firstElementChild as HTMLElement).offsetWidth + 12;
  };

  const scrollToSlide = (index: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(EDUCATION_TOPICS.length - 1, index));
    el.scrollTo({ left: clamped * getStepWidth(), behavior: "smooth" });
    setActiveSlide(clamped);
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollLeft / getStepWidth());
    setActiveSlide(Math.max(0, Math.min(EDUCATION_TOPICS.length - 1, idx)));
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = carouselRef.current;
    if (!el) return;
    setIsDragging(true);
    dragState.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragState.current.isDown) return;
    const el = carouselRef.current;
    if (!el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = x - dragState.current.startX;
    el.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const stopDragging = () => {
    if (!dragState.current.isDown) return;
    dragState.current.isDown = false;
    setIsDragging(false);
    const el = carouselRef.current;
    if (!el) return;
    const nearest = Math.round(el.scrollLeft / getStepWidth());
    scrollToSlide(nearest);
  };

  const filteredGuide = SORTING_GUIDE.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase())
  );

  const isSearching = query.trim().length > 0;
  const visibleGuide =
    expandedGuide || isSearching ? filteredGuide : filteredGuide.slice(0, 2);
  const remainingCount = Math.max(0, filteredGuide.length - 2);

  return (
    <div className="flex flex-col gap-5 px-4 pt-4 pb-28">
      {/* Header */}
      <header>
        <h1 className="text-[22px] font-bold text-[#191C1B]">
          Edukasi & Panduan Aman
        </h1>
        <p className="mt-0.5 text-xs text-[#5F6368]">
          Kenali cara aman menangani limbah elektronik tanpa perlu istilah rumit.
        </p>
      </header>

      {/* 1. Artikel Singkat (Horizontal Swipe & Drag Carousel) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#1E8E3E]" />
            <h2 className="text-sm font-bold text-[#191C1B]">Artikel Singkat</h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollToSlide(activeSlide - 1)}
              disabled={activeSlide === 0}
              aria-label="Artikel sebelumnya"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#191C1B] transition hover:bg-[#F1F3F4] disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeSlide + 1)}
              disabled={activeSlide >= EDUCATION_TOPICS.length - 1}
              aria-label="Artikel berikutnya"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#191C1B] transition hover:bg-[#F1F3F4] disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          onMouseLeave={stopDragging}
          className={`-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 select-none no-scrollbar ${
            isDragging
              ? "cursor-grabbing snap-none"
              : "cursor-grab scroll-smooth snap-x snap-mandatory"
          }`}
        >
          {EDUCATION_TOPICS.map((topic) => (
            <article
              key={topic.id}
              className="md3-elevation-1 flex w-[285px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[#E8EAED] bg-white p-4"
            >
              <div>
                <span className="inline-block rounded-full bg-[#CEEAD6] px-2.5 py-0.5 text-[10px] font-bold text-[#0C5223]">
                  {topic.badge}
                </span>
                <h3 className="mt-2 text-sm leading-snug font-bold text-[#191C1B]">
                  {topic.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5F6368]">
                  {topic.summary}
                </p>
              </div>

              <ul className="mt-3 space-y-1.5 border-t border-[#E8EAED] pt-3">
                {topic.tips.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-1.5 text-[11px] text-[#191C1B]"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E8E3E]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Slide Indicator Dots */}
        <div className="flex items-center justify-center gap-1.5 pt-0.5">
          {EDUCATION_TOPICS.map((topic, idx) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              aria-label={`Lihat artikel ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                activeSlide === idx ? "w-5 bg-[#1E8E3E]" : "w-1.5 bg-[#D0D5DD]"
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Cek Jalur Penyetoran Barang (Collapsible Compact Card) */}
      <section className="md3-elevation-1 rounded-2xl border border-[#E8EAED] bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-[#1E8E3E]" />
            <h2 className="text-sm font-bold text-[#191C1B]">
              Cek Jalur Penyetoran Barang
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setExpandedGuide((prev) => !prev)}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E8EAED] bg-[#F8F9FA] px-2.5 py-1 text-[11px] font-semibold text-[#5F6368] transition hover:bg-[#ECEEEC]"
          >
            {expandedGuide ? (
              <>
                <Minimize2 className="h-3 w-3" />
                <span>Ringkas</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3 w-3" />
                <span>Perluas</span>
              </>
            )}
          </button>
        </div>

        <div className="relative mt-3">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5F6368]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari barang: TV, HP, kabel, kulkas..."
            className="h-11 w-full rounded-full border border-[#E8EAED] bg-[#F8F9FA] pr-4 pl-10 text-xs text-[#191C1B] outline-none focus:border-2 focus:border-[#1E8E3E]"
          />
        </div>

        <div className="mt-3 space-y-2">
          {visibleGuide.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#F8F9FA] p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#191C1B]">
                  {item.name}
                </p>
                <p className="truncate text-[11px] text-[#5F6368]">{item.reason}</p>
              </div>
              <button
                type="button"
                onClick={item.path === "box" ? onStartKiosk : onStartPickup}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full px-3 text-[11px] font-bold transition ${
                  item.path === "box"
                    ? "bg-[#CEEAD6] text-[#0C5223] hover:brightness-95"
                    : "bg-[#B2DFDB]/70 text-[#005047] hover:brightness-95"
                }`}
              >
                {item.path === "box" ? (
                  <>
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>Kiosk Box</span>
                  </>
                ) : (
                  <>
                    <Truck className="h-3.5 w-3.5" />
                    <span>Pickup</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>

        {!isSearching && remainingCount > 0 && (
          <button
            type="button"
            onClick={() => setExpandedGuide((prev) => !prev)}
            className="mt-3 flex w-full items-center justify-center gap-1 text-xs font-semibold text-[#1E8E3E] hover:underline"
          >
            {expandedGuide ? (
              <>
                <span>Tampilkan lebih sedikit</span>
                <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                <span>Lihat {remainingCount} barang lainnya</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        )}
      </section>

      {/* 3. Prinsip Utama Safety Banner (Bottom per Reference) */}
      <section className="rounded-2xl border border-[#FEEFC3] bg-[#FEF7E0] p-4 text-[#6D3900]">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B06000]" />
          <div>
            <h3 className="text-xs font-extrabold text-[#8C4B00]">
              Prinsip Utama: Jangan Dibongkar Sendiri
            </h3>
            <p className="mt-1 text-xs leading-relaxed">
              Membongkar perangkat elektronik tanpa alat pelindung berisiko melepaskan
              timbal, merkuri, atau gas pendingin berbahaya. Cukup foto, dapatkan QR,
              dan serahkan ke petugas resmi.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
