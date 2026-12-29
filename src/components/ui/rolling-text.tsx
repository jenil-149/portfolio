interface RollingTextProps {
  children: string;
}

export function RollingText({ children }: RollingTextProps) {
  return (
    <span className="creative-text-roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}
