export type IconName =
  | "dashboard"
  | "emergency"
  | "activity"
  | "clipboard"
  | "ambulance"
  | "users"
  | "settings"
  | "profile"
  | "plus"
  | "close"
  | "check"
  | "save"
  | "edit"
  | "trash"
  | "camera"
  | "key"
  | "lock"
  | "bell"
  | "logout"
  | "arrowRight"
  | "arrowLeft"
  | "search"
  | "reset"
  | "mapPin";

type Props = {
  name: IconName;
  className?: string;
};

export default function Icon({ name, className = "ui-icon" }: Props) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {name === "dashboard" && (
        <>
          <path d="m3 10 9-7 9 7" />
          <path d="M5 9v11h14V9M9 20v-6h6v6" />
        </>
      )}
      {name === "emergency" && (
        <>
          <path d="M4 18h16l-1.4-2.3V11a6.6 6.6 0 0 0-13.2 0v4.7L4 18Z" />
          <path d="M12 2v2M4.9 5.1l1.4 1.4m11.4-1.4-1.4 1.4M3 21h18M9 21a3 3 0 0 0 6 0" />
        </>
      )}
      {name === "activity" && (
        <>
          <path d="M3 12h4l3-8 4 16 3-8h4" />
        </>
      )}
      {name === "clipboard" && (
        <>
          <rect x="5" y="4" width="14" height="17" rx="2" />
          <path d="M9 4V3h6v1M9 10h6m-6 4h6m-6 4h3" />
        </>
      )}
      {name === "ambulance" && (
        <>
          <path d="M3 7h11v11H3zM14 10h4l3 3v5h-7z" />
          <path d="M17 10v3h4M8.5 9v5m-2.5-2.5h5" />
          <circle cx="7" cy="18" r="1.8" />
          <circle cx="18" cy="18" r="1.8" />
        </>
      )}
      {name === "settings" && (
        <>
          <path d="m10 2 4 0 .6 2.2a8 8 0 0 1 1.6.9l2.1-.7 2 3.5-1.7 1.5a8 8 0 0 1 0 1.8l1.7 1.5-2 3.5-2.1-.7a8 8 0 0 1-1.6.9L14 19h-4l-.6-2.2a8 8 0 0 1-1.6-.9l-2.1.7-2-3.5 1.7-1.5a8 8 0 0 1 0-1.8L3.7 8.3l2-3.5 2.1.7a8 8 0 0 1 1.6-.9L10 2Z" />
          <circle cx="12" cy="11" r="2.5" />
        </>
      )}
      {name === "profile" && (
        <>
          <circle cx="12" cy="8" r="3" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </>
      )}
      {name === "users" && (
        <>
          <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="10" cy="7" r="4" />
          <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </>
      )}
      {name === "plus" && <path d="M12 5v14M5 12h14" />}
      {name === "close" && <path d="m18 6-12 12M6 6l12 12" />}
      {name === "check" && <path d="m5 12 4.5 4.5L19 7" />}
      {name === "save" && (
        <>
          <path d="M4 3h13l4 4v14H3V3h1Z" />
          <path d="M7 3v6h10V3M7 21v-8h10v8" />
        </>
      )}
      {name === "edit" && (
        <>
          <path d="m14 5 5 5M4 20l4.3-.9L20 7.4 16.6 4 4.9 15.7 4 20Z" />
        </>
      )}
      {name === "trash" && (
        <>
          <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
        </>
      )}
      {name === "camera" && (
        <>
          <path d="M4 7h3l1.5-2h7L17 7h3v12H4z" />
          <circle cx="12" cy="13" r="3" />
        </>
      )}
      {name === "key" && (
        <>
          <circle cx="8" cy="15" r="4" />
          <path d="m11 12 8-8 2 2-2 2 2 2-3 3-2-2-2 2" />
        </>
      )}
      {name === "lock" && (
        <>
          <rect x="5" y="10" width="14" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
        </>
      )}
      {name === "bell" && (
        <>
          <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </>
      )}
      {name === "logout" && (
        <>
          <path d="M10 17l5-5-5-5m5 5H3" />
          <path d="M12 4h7a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-7" />
        </>
      )}
      {name === "arrowRight" && <path d="M5 12h14m-6-6 6 6-6 6" />}
      {name === "arrowLeft" && <path d="M19 12H5m6 6-6-6 6-6" />}
      {name === "search" && (
        <>
          <circle cx="10.8" cy="10.8" r="6.3" />
          <path d="m16 16 4.5 4.5" />
        </>
      )}
      {name === "reset" && (
        <>
          <path d="M3 11a9 9 0 1 1 2.6 6.4" />
          <path d="M3 4v7h7" />
        </>
      )}
      {name === "mapPin" && (
        <>
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </>
      )}
    </svg>
  );
}
