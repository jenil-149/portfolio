"use client";

import Link, { type LinkProps } from "next/link";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { usePageTransition } from "./PageTransitionProvider";

interface TransitionLinkProps
  extends LinkProps,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> {
  children: ReactNode;
  transitionLabel?: string;
  transitionAccent?: string;
  onNavigate?: () => void;
}

export function TransitionLink({
  href,
  children,
  onClick,
  transitionLabel,
  transitionAccent,
  onNavigate,
  ...rest
}: TransitionLinkProps) {
  const { navigate } = usePageTransition();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      rest.target === "_blank"
    ) {
      return;
    }

    const url = typeof href === "string" ? href : href.pathname ?? "/";
    if (url.startsWith("http") || url.startsWith("mailto:") || url.startsWith("#")) {
      return;
    }

    event.preventDefault();
    onNavigate?.();
    navigate(url, { label: transitionLabel, accent: transitionAccent });
  };

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
