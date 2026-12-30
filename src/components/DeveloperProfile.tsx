import { useState } from 'react';
import { Award, BookOpen, Globe, Heart, Mic, X } from 'lucide-react';

interface PortraitItem {
  src: string;
  title: string;
  caption: string;
  featured?: boolean;
}

const PORTRAITS: PortraitItem[] = [
  {
    src: '/assets/aistudio/IMG-20261012-WA0030__1__55e0a924.jpg',
    title: 'Founder & Lead Developer',
    caption: 'TALENT BRUICE MYSTERY NKORE — stewarding Runyankore–Rukiga language technology.',
    featured: true,
  },
  {
    src: '/assets/aistudio/IMG-20261012-WA0019__1__65b4bdf4.jpg',
    title: 'Formal Portrait',
    caption: 'Dedicated to building world-class offline tools for Western Uganda.',
  },
  {
    src: '/assets/aistudio/IMG-20260916-WA0017__1__b0610450.jpg',
    title: 'Medical Scholar (MBChB)',
    caption: 'Bridging clinical precision and cultural preservation for Nkore & Kigezi.',
  },
  {
    src: '/assets/aistudio/IMG-20261028-WA0081_3521ad7f.jpg',
    title: 'Theatre & Clinical Dedication',
    caption: 'Serving humanity through medicine, discipline, and language innovation.',
  },
  {
    src: '/assets/aistudio/IMG-20261026-WA0070__1__869080d1.jpg',
    title: 'Research & Study',
    caption: 'Compiling phonology, grammar, oral literature, and lexicons into one offline studio.',
  },
  {
    src: '/assets/aistudio/PSX_20250416_234000__1__9a3e4f43.jpg',
    title: 'Nkore Heritage',
    caption: 'Grounded in the warmth, rhythm, and resilience of the Banyankore and Bakiga.',
  },
  {
    src: '/assets/aistudio/IMG_20240611_103531_572__1__346ef5b0.jpg',
    title: 'Aluta Continua',
    caption: 'The Extra Ordinary Untold — moving forward until every word is preserved.',
  },
];

export function DeveloperProfile() {
  const [selected, setSelected] = useState<PortraitItem | null>(null);

  return (
    <div className="space-y-8">
      <section className="hero-gradient rounded-3xl p-6 md:p-10 text-white shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-4">
            <button
              type="button"
              onClick={() => setSelected(PORTRAITS[0])}
              className="block w-full overflow-hidden rounded-2xl border-2 border-white/30 shadow-2xl transition-transform hover:scale-[1.02]"
            >
              <img
                src={PORTRAITS[0].src}
                alt="TALENT BRUICE MYSTERY NKORE"
                className="w-full h-80 object-cover object-top"
              />
            </button>
          </div>
          <div className="md:col-span-8 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/80">
              Developer
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight leading-tight">
              TALENT BRUICE MYSTERY NKORE
            </h1>
            <p className="font-display text-lg md:text-xl italic text-white/95">
              Aluta Continua — The Extra Ordinary Untold.
            </p>
            <p className="text-sm md:text-base text-white/85 max-w-2xl leading-relaxed">
              Creator and visionary behind Nkore-Kiga Studio — an uncompromisingly offline
              Runyankore–Rukiga dictionary, G2P pronunciation lab, formant speech synthesizer,
              ASR practice studio, translator, cultural archive, grammar academy, and 3D heritage
              showcase engineered for Android and desktop.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-xl bg-white/12 p-3">
                <BookOpen className="w-4 h-4 mb-1.5 text-white" />
                <div className="text-xs text-white/80">5 Source PDFs</div>
                <div className="font-display text-sm font-semibold">Strictly Verified</div>
              </div>
              <div className="rounded-xl bg-white/12 p-3">
                <Globe className="w-4 h-4 mb-1.5 text-white" />
                <div className="text-xs text-white/80">Language Focus</div>
                <div className="font-display text-sm font-semibold">Nkore–Kiga Only</div>
              </div>
              <div className="rounded-xl bg-white/12 p-3">
                <Mic className="w-4 h-4 mb-1.5 text-white" />
                <div className="text-xs text-white/80">Speech Engine</div>
                <div className="font-display text-sm font-semibold">100% On-Device</div>
              </div>
              <div className="rounded-xl bg-white/12 p-3">
                <Award className="w-4 h-4 mb-1.5 text-white" />
                <div className="text-xs text-white/80">Deployment</div>
                <div className="font-display text-sm font-semibold">Offline PWA / APK</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold">Portrait Gallery</h2>
            <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
              Click any portrait to view full resolution.
            </p>
          </div>
          <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
            {PORTRAITS.length} Portraits
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {PORTRAITS.map((item) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setSelected(item)}
              className="surface-card group text-left overflow-hidden rounded-2xl transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="aspect-[4/5] w-full overflow-hidden">
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h3 className="font-display text-base font-bold">{item.title}</h3>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="surface-card rounded-2xl p-6 md:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <Heart className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
          <h2 className="font-display text-xl font-bold">Vision & Scholarship</h2>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          Every word, sound rule, verb paradigm, riddle, children’s song, and folktale in
          Nkore-Kiga Studio is grounded strictly in Runyankore–Rukiga primary texts — never mixed
          with neighboring languages. Source works include <em>Kavunuuzi y’Orunyankore/Rukiga omu
          Rungyereza</em> (Makerere University / UNESCO), the <em>Runyankole Manual</em>,
          <em> Learn Runyankole — Letters of Alphabet</em>, <em>Rukiga Lessons</em>, and the
          Runyankore–Rukiga appendices (A, D, and G only) of Aaron Mushengyezi’s{' '}
          <em>Oral Literature for Children</em>.
        </p>
        <div
          className="pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
          style={{ borderColor: 'var(--border-color)', color: 'var(--ink-muted)' }}
        >
          <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
            Developer: TALENT BRUICE MYSTERY NKORE
          </span>
          <span className="italic">Aluta Continua — The Extra Ordinary Untold.</span>
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(8, 10, 14, 0.85)' }}
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
        >
          <div
            className="surface-card max-w-2xl w-full rounded-2xl overflow-hidden relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/60 text-white hover:bg-black/80"
              aria-label="Close portrait preview"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={selected.src}
              alt={selected.title}
              className="w-full max-h-[75vh] object-contain bg-black"
            />
            <div className="p-4">
              <h3 className="font-display text-lg font-bold">{selected.title}</h3>
              <p className="text-sm mt-1" style={{ color: 'var(--ink-secondary)' }}>
                {selected.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
