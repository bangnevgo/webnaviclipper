// Pre-configured Sample Video Datasets
export interface SubtitleItem {
  text: string;
  start: number;
  end: number;
}

export interface ClipDiagnostics {
  hook: number;
  pacing: number;
  relevance: number;
  takeaway: string;
}

export interface ClipData {
  title: string;
  start: number;
  end: number;
  score: number;
  category: "viral" | "deep";
  justification: string;
  diagnostics: ClipDiagnostics;
  subtitles: SubtitleItem[];
}

export interface SampleVideo {
  url: string;
  spikes: number[];
  clips: ClipData[];
}

export const SAMPLE_VIDEOS: Record<string, SampleVideo> = {
  podcast: {
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    spikes: [0.15, 0.22, 0.45, 0.58, 0.82, 0.91],
    clips: [
      {
        title: "Kenapa AI Agent adalah Masa Depan UI?",
        start: 2.0,
        end: 7.5,
        score: 96,
        category: "viral",
        justification:
          "Hook sangat kuat! Ada peningkatan frekuensi audio saat pembicara mendiskusikan otomatisasi antarmuka.",
        diagnostics: {
          hook: 97,
          pacing: 94,
          relevance: 95,
          takeaway:
            "Menjelaskan pergeseran paradigma antarmuka tombol menuju otomatisasi agen pintar secara singkat dan padat.",
        },
        subtitles: [
          { text: "Jadi bayangkan sebuah dunia...", start: 2.0, end: 3.2 },
          { text: "di mana kita tidak perlu mengklik tombol,", start: 3.2, end: 4.8 },
          { text: "tetapi komputer langsung mengerti...", start: 4.8, end: 6.2 },
          { text: "apa yang ingin kita capai!", start: 6.2, end: 7.5 },
        ],
      },
      {
        title: "Mengganti Antarmuka Tradisional",
        start: 8.0,
        end: 13.0,
        score: 89,
        category: "deep",
        justification:
          "Menyajikan poin kontras yang mendalam mengenai pergeseran tren aplikasi konvensional.",
        diagnostics: {
          hook: 85,
          pacing: 90,
          relevance: 92,
          takeaway:
            'Pernyataan berani ("Aplikasi akan punah") yang sangat efektif memicu diskusi hangat di kolom komentar.',
        },
        subtitles: [
          { text: "Aplikasi tradisional akan punah,", start: 8.0, end: 9.5 },
          { text: "Agen AI akan menggantikannya...", start: 9.5, end: 11.2 },
          { text: "menjadi sebuah perintah suara tunggal.", start: 11.2, end: 13.0 },
        ],
      },
    ],
  },
  cooking: {
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    spikes: [0.08, 0.32, 0.55, 0.7, 0.92],
    clips: [
      {
        title: "Rahasia Searing Steak Sempurna!",
        start: 1.0,
        end: 6.0,
        score: 94,
        category: "viral",
        justification:
          "Visual api berkobar memicu emosi ketertarikan tinggi. Transisi audio desisan daging sangat kuat.",
        diagnostics: {
          hook: 96,
          pacing: 95,
          relevance: 91,
          takeaway:
            "Menggunakan stimulus audio (suara desisan wajan steak) dan visual (api membara) untuk retensi detik-detik awal.",
        },
        subtitles: [
          { text: "Panaskan wajan hingga berasap!", start: 1.0, end: 2.8 },
          { text: "Letakkan steak Anda secara perlahan...", start: 2.8, end: 4.5 },
          { text: "dan dengarkan desisan emas ini!", start: 4.5, end: 6.0 },
        ],
      },
      {
        title: "Minyak Terbaik Untuk Daging",
        start: 7.0,
        end: 12.0,
        score: 87,
        category: "deep",
        justification:
          "Penjelasan edukatif mengenai titik asap minyak yang sering salah dipahami di dapur.",
        diagnostics: {
          hook: 82,
          pacing: 88,
          relevance: 93,
          takeaway:
            "Memberikan informasi praktis dapur yang memancing pemirsa membagikan klip (shareable value).",
        },
        subtitles: [
          { text: "Jangan gunakan extra virgin olive oil,", start: 7.0, end: 8.8 },
          { text: "karena titik asapnya sangat rendah.", start: 8.8, end: 10.5 },
          { text: "Pilihlah minyak kanola atau ghee butter!", start: 10.5, end: 12.0 },
        ],
      },
    ],
  },
  tech: {
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    spikes: [0.12, 0.28, 0.42, 0.65, 0.78, 0.88],
    clips: [
      {
        title: "Desain Gadget Terbaik Tahun Ini!",
        start: 1.5,
        end: 7.0,
        score: 91,
        category: "deep",
        justification:
          "Kamera melakukan zoom close-up secara dramatis ke detail lekukan titanium produk.",
        diagnostics: {
          hook: 88,
          pacing: 92,
          relevance: 93,
          takeaway:
            "Fokus pada aspek desain premium detail makro yang memanjakan mata penonton (visual ASMR).",
        },
        subtitles: [
          { text: "Lihat lekukan titanium baru ini...", start: 1.5, end: 3.2 },
          { text: "terasa sangat kokoh, elegan,", start: 3.2, end: 5.0 },
          { text: "dan pas di dalam genggaman tangan Anda!", start: 5.0, end: 7.0 },
        ],
      },
      {
        title: "Baterai Tahan 3 Hari?!",
        start: 8.5,
        end: 14.0,
        score: 95,
        category: "viral",
        justification:
          "Klaim retensi ekstrem terdeteksi. Cocok sebagai hook pembuka video pendek.",
        diagnostics: {
          hook: 98,
          pacing: 93,
          relevance: 94,
          takeaway:
            'Menggunakan pertanyaan kontroversial rasa ingin tahu ("Baterai 3 hari?") yang memaksa pemirsa menonton hingga akhir.',
        },
        subtitles: [
          { text: "Mereka mengklaim baterainya...", start: 8.5, end: 10.0 },
          { text: "bisa bertahan sampai tiga hari penuh!", start: 10.0, end: 12.2 },
          { text: "Mari kita buktikan sekarang juga.", start: 12.2, end: 14.0 },
        ],
      },
    ],
  },
};

export const EMOJI_MAP: Record<string, string> = {
  ai: "🧠", agent: "🤖", dunia: "🌍", tombol: "🖱️", komputer: "💻",
  aplikasi: "📱", suara: "🗣️", steak: "🥩", daging: "🥩", wajan: "🍳",
  panaskan: "🔥", berasap: "💨", desisan: "🔊", emas: "✨", minyak: "🛢️",
  lekukan: "📐", titanium: "💎", kokoh: "💪", elegan: "👔", genggaman: "✊",
  tangan: "🖐️", baterai: "🔋", hari: "📅", bukti: "🔬", punah: "💀",
};

export type LogType = "system" | "success" | "working" | "accent";

export interface LogLine {
  id: string;
  message: string;
  type: LogType;
  timestamp: number;
}
