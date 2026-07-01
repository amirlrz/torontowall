"use client";
import { useState } from "react";
import Image from "next/image";

export default function ImageSlider({ images }: { images: string[] }) {
    const [current, setCurrent] = useState(0);

    if (!images.length) return null;

    const prev = () => setCurrent(i => (i - 1 + images.length) % images.length);
    const next = () => setCurrent(i => (i + 1) % images.length);

    return (
        <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-6 bg-gray-100 group">
            <Image
                src={images[current]}
                alt={`Photo ${current + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 800px"
                priority
            />

            {images.length > 1 && (
                <>
                    <button
                        type="button"
                        onClick={prev}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white text-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition hover:bg-black/70"
                        aria-label="Previous"
                    >
                        ‹
                    </button>
                    <button
                        type="button"
                        onClick={next}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white text-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition hover:bg-black/70"
                        aria-label="Next"
                    >
                        ›
                    </button>

                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {images.map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => setCurrent(i)}
                                className={`w-2 h-2 rounded-full transition ${i === current ? "bg-white scale-125" : "bg-white/50 hover:bg-white/80"}`}
                                aria-label={`Go to slide ${i + 1}`}
                            />
                        ))}
                    </div>

                    <span className="absolute top-3 right-3 bg-black/50 text-white text-xs px-2.5 py-1 rounded-full">
                        {current + 1} / {images.length}
                    </span>
                </>
            )}
        </div>
    );
}
