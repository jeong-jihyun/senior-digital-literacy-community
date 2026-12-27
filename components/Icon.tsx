import type { IconName } from "@/lib/classes";

const P: Record<IconName, string> = {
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
