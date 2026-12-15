export function PawIcon({
  size = 16,
  opacity = 1,
}: {
  size?: number;
  opacity?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <ellipse cx="18" cy="24" rx="7.2" ry="6" fill="#9BC5B8" fillOpacity={opacity} />
      <ellipse
        cx="9.2"
        cy="15.8"
        rx="3.1"
        ry="4"
        transform="rotate(-18 9.2 15.8)"
        fill="#9BC5B8"
        fillOpacity={opacity}
      />
      <ellipse
        cx="15"
        cy="11.2"
        rx="3.1"
        ry="4.1"
        transform="rotate(-6 15 11.2)"
        fill="#9BC5B8"
        fillOpacity={opacity}
      />
      <ellipse
        cx="21.5"
        cy="11.2"
        rx="3.1"
        ry="4.1"
        transform="rotate(6 21.5 11.2)"
        fill="#9BC5B8"
        fillOpacity={opacity}
      />
      <ellipse
        cx="27"
        cy="16"
        rx="3.1"
        ry="4"
        transform="rotate(18 27 16)"
        fill="#9BC5B8"
        fillOpacity={opacity}
      />
    </svg>
  );
}
