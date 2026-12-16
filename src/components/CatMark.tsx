export function CatMark({ id, size = 28 }: { id: number; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    "aria-hidden": true as const,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (id) {
    case 34:
      return (
        <svg {...common}>
          <circle cx="12" cy="7" r="3" />
          <path d="M6.5 20c.6-3.2 2.7-5 5.5-5s4.9 1.8 5.5 5" />
        </svg>
      );
    case 93:
      return (
        <svg {...common}>
          <path d="M12 3s5 5.2 5 9a5 5 0 0 1-10 0c0-3.8 5-9 5-9z" />
        </svg>
      );
    case 94:
      return (
        <svg {...common}>
          <path d="M12 3.5 13.6 9H19l-4.3 3.2 1.6 5.3L12 14.4 7.7 17.5l1.6-5.3L5 9h5.4L12 3.5z" />
        </svg>
      );
    case 95:
      return (
        <svg {...common}>
          <path d="M6 19c2.5-1 4-3 4.5-6L18 5.5" />
          <path d="M14.5 5.5 18 9" />
          <circle cx="7" cy="18" r="1.2" />
        </svg>
      );
    case 96:
      return (
        <svg {...common}>
          <path d="M8 7 6 4.5 9 6l3-2.5L15 6l3-1.5L16 7l2 3v9H6v-9l2-3z" />
        </svg>
      );
    case 97:
      return (
        <svg {...common}>
          <path d="M4 11.5 12 4l8 7.5" />
          <path d="M7 10.5V20h10v-9.5" />
        </svg>
      );
    case 98:
      return (
        <svg {...common}>
          <path d="M5 8h14M5 12h14M5 16h14" />
        </svg>
      );
    case 99:
      return (
        <svg {...common}>
          <path d="M7 8h10l-1 11H8L7 8z" />
          <path d="M9 8c0-2 6-2 6 0" />
        </svg>
      );
    case 100:
      return (
        <svg {...common}>
          <circle cx="7" cy="9" r="1.6" />
          <circle cx="12" cy="7" r="1.6" />
          <circle cx="17" cy="9" r="1.6" />
          <circle cx="9.2" cy="14" r="1.6" />
          <circle cx="14.8" cy="14" r="1.6" />
        </svg>
      );
    case 101:
      return (
        <svg {...common}>
          <path d="M4 14h16l-1.5-4.5H8L6 12" />
          <circle cx="8" cy="17" r="1.4" />
          <circle cx="16" cy="17" r="1.4" />
        </svg>
      );
    case 102:
      return (
        <svg {...common}>
          <rect x="4" y="10" width="16" height="9" rx="1" />
          <path d="M12 10v9M4 13.5h16M12 10c-2-2.5-5-2-5 .2M12 10c2-2.5 5-2 5 .2" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="5" y="5" width="6" height="6" />
          <rect x="13" y="5" width="6" height="6" />
          <rect x="5" y="13" width="6" height="6" />
          <rect x="13" y="13" width="6" height="6" />
        </svg>
      );
  }
}
