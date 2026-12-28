import type { PracticeIcon as IconName } from "@/lib/practice";

const P: Record<IconName, string> = {
  wifi: "M3 9c5-5 13-5 18 0M6 12.5c3.5-3.5 8.5-3.5 12 0M9 16c2-1.8 4-1.8 6 0M12 19.5h.01", video: "M3 7h12v10H3zM15 11l6-3v8l-6-3", down: "M12 4v11M8 11l4 4 4-4M5 20h14",
  train: "M6 4h12v12H6zM6 10h12M9 13h.01M15 13h.01M8 16l-2 4M16 16l2 4M9 4V2.5h6V4", car: "M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2.5M17 16v2.5M7.5 14h.01M16.5 14h.01", bank: "M3 9l9-5 9 5zM5 9v8M10 9v8M14 9v8M19 9v8M3 20h18M4 17h16",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5", gear: "M10.3 3h3.4l.5 2.6 2 1.2 2.5-.9 1.7 3-2 1.7v2.8l2 1.7-1.7 3-2.5-.9-2 1.2-.5 2.6h-3.4l-.5-2.6-2-1.2-2.5.9-1.7-3 2-1.7v-2.8l-2-1.7 1.7-3 2.5.9 2-1.2zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  hospital: "M4 5h16v15H4zM12 8v7M8.5 11.5h7", paper: "M6 3h9l4 4v14H6zM15 3v4h4M9 11h7M9 15h7", burger: "M4 10c0-4 4-6 8-6s8 2 8 6zM3 13.5h18M5 17h14v1c0 1.5-1 2-2 2H7c-1 0-2-.5-2-2z",
  pin: "M12 21c-4-5-7-8-7-11.5a7 7 0 0 1 14 0C19 13 16 16 12 21M12 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5", clock: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v4.5l3 2", star: "M12 4l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z", cart: "M3 5h3l2 10h10l2-7H7M9 19h.01M17 19h.01", key: "M8 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8M11 12l8-8M16 7l2.5 2.5M13.5 9.5l2 2",
  play: "M4 5h16v14H4zM10 9l5 3-5 3z", cal: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5", list: "M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1",
  bag: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2", cup: "M5 8h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h3v4h-3M8 5V3M12 5V3", card: "M3 6h18v12H3zM3 10h18",
  phone: "M8 3h8v18H8zM11 18h2", mail: "M3 6h18v12H3zM3 7l9 7 9-7", bin: "M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13", print: "M7 9V4h10v5M5 9h14v8H5zM8 14h8v6H8z",
  check: "M5 12l5 5 9-10", share: "M12 15V4M8 8l4-4 4 4M5 12v8h14v-8",
  home: "M4 11 12 4l8 7v9h-5v-6H9v6H4z", search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14m5 12 4 4",
  book: "M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2m0 0v14", talk: "M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 20c1-4 4-5 8-5s7 1 8 5",
  photo: "M4 7h4l2-3h4l2 3h4v12H4zM12 9.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7",
  kiosk: "M6 3h12v12H6zM9 6h6M9 9h6M9 12h3M10 15v4M14 15v4M7 21h10", album: "M3 7h6l2 2h10v11H3zM7 16l3-3 2 2 2-2 3 3",
  bus: "M5 5h14v12H5zM5 11h14M8 17v3M16 17v3M8 14h1M15 14h1", spark: "M12 3v5M12 16v5M3 12h5M16 12h5M12 9l1 2 2 1-2 1-1 2-1-2-2-1 2-1z",
  back: "M14 5l-7 7 7 7", next: "M10 5l7 7-7 7", sound: "M4 9v6h4l5 4V5L8 9zM16 9c1.5 2 1.5 4 0 6M18.5 6.5c3 3.5 3 7.5 0 11",
  stop: "M7 7h10v10H7z", text: "M4 19 9 6l5 13M5.5 15h7M15 19l3-8 3 8M16 16.5h4",
};

export default function Icon({ name, size = 28 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
    </svg>
  );
}
