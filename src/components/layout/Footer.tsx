"use client";

import { useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight, Check, Mail } from "lucide-react";
import { SiGithub, SiInstagram } from "@icons-pack/react-simple-icons";
import { TransitionLink } from "./TransitionLink";
import { RollingText } from "@/components/ui/rolling-text";
import { TextMaskReveal } from "@/components/ui/text-mask-reveal";

// Configure via .env.local to override defaults without modifying component code.
const GITHUB_URL = "https://github.com/jenil-149";
const INSTAGRAM_URL =
  process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() ||
  "https://www.instagram.com/jenil_captures";
const LINKEDIN_URL =
  process.env.NEXT_PUBLIC_LINKEDIN_URL?.trim() ||
  "https://www.linkedin.com/in/jenil-mistry-2754b531a";
const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "jenil140509@gmail.com";

function LinkedInIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM6.813 20.452H3.861V9h2.952v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

const FOOTER_NAV = [
  { label: "Home", href: "/", accent: "var(--color-yellow)" },
  { label: "Technology", href: "/tech", accent: "var(--color-purple)" },
  { label: "Photography", href: "/photography", accent: "var(--color-orange)" },
  { label: "About", href: "/about", accent: "var(--color-green)" },
] as const;

export function Footer() {
  const pathname = usePathname();
  const isInverse = pathname === "/tech";
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "sent">("idle");
  const [feedback, setFeedback] = useState("");

  const socials = [
    {
      name: "Instagram",
      href: INSTAGRAM_URL || null,
      brandColor: "var(--color-orange)",
      icon: <SiInstagram size={16} color="currentColor" aria-hidden="true" />,
      meta: INSTAGRAM_URL ? "Instagram" : "Add URL",
    },
    {
      name: "GitHub",
      href: GITHUB_URL,
      brandColor: "var(--color-purple)",
      icon: <SiGithub size={16} color="currentColor" aria-hidden="true" />,
      meta: "@jenil-149",
    },
    {
      name: "LinkedIn",
      href: LINKEDIN_URL || null,
      brandColor: "var(--color-green)",
      icon: <LinkedInIcon className="size-4" />,
      meta: LINKEDIN_URL ? "LinkedIn" : "Add URL",
    },
    {
      name: "Email",
      href: CONTACT_EMAIL ? `mailto:${CONTACT_EMAIL}` : null,
      brandColor: "var(--color-yellow)",
      icon: <Mail className="size-4" aria-hidden="true" />,
      meta: CONTACT_EMAIL || "Add email",
    },
  ];

  function handleGetInTouch() {
    nameInputRef.current?.focus();
    nameInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedSubject || !trimmedMessage) {
      setStatus("error");
      setFeedback("Please fill in all fields before sending.");
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    if (!emailValid) {
      setStatus("error");
      setFeedback("Please enter a valid email address.");
      return;
    }

    const mailSubject = encodeURIComponent(trimmedSubject);
    const mailBody = encodeURIComponent(
      `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\n${trimmedMessage}`,
    );
    const mailtoTarget = `mailto:${CONTACT_EMAIL}?subject=${mailSubject}&body=${mailBody}`;

    window.location.href = mailtoTarget;

    setStatus("sent");
    setFeedback(
      CONTACT_EMAIL
        ? "Opening your email client with the message pre-filled."
        : "Email draft prepared. Set NEXT_PUBLIC_CONTACT_EMAIL in .env.local to pre-fill the recipient.",
    );
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  }

  function handleBackToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div
      className="relative md:h-[640px]"
      style={{ clipPath: "polygon(0% 0, 100% 0%, 100% 100%, 0 100%)" }}
    >
      <footer
        id="contact"
        aria-labelledby="footer-contact-heading"
        className={`w-full transition-colors duration-300 md:fixed md:bottom-0 md:left-0 md:right-0 md:h-[640px] ${
          isInverse
            ? "bg-ink text-cream"
            : "border-t border-muted-grey bg-cream text-ink"
        }`}
      >
        <div className="page-shell flex h-full flex-col justify-between pb-7 pt-12 sm:pb-8 sm:pt-14">
          {/* Main Split: Heading + Socials (left) | Contact Form (right) */}
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-start md:gap-8">
            {/* Left Column */}
            <div className="flex flex-col justify-between md:col-span-6">
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <span className="h-2 w-2 bg-[#F28C28]" aria-hidden="true" />
                  <span className="h-2 w-2 bg-[#9B72CF]" aria-hidden="true" />
                  <span className="h-2 w-2 bg-[#83A96B]" aria-hidden="true" />
                  <p
                    className={`ml-1 font-mono text-[10px] uppercase tracking-[0.08em] ${
                      isInverse ? "text-cream/70" : "text-ink/70"
                    }`}
                  >
                    CONTACT &amp; COLLABORATION
                  </p>
                </div>

                <TextMaskReveal
                  as="h2"
                  id="footer-contact-heading"
                  className={`font-display text-[clamp(2.25rem,5vw,4.4rem)] font-bold uppercase leading-[0.9] tracking-[-0.045em] ${
                    isInverse ? "text-cream" : "text-ink"
                  }`}
                >
                  HAVE AN IDEA<span className="text-[#F28C28]">?</span>
                  <br />
                  LET&apos;S CONNECT<span className="text-[#83A96B]">.</span>
                </TextMaskReveal>

                <button
                  type="button"
                  onClick={handleGetInTouch}
                  className={`creative-btn group mt-6 inline-flex items-center gap-2 border px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] [--btn-accent:var(--color-orange)] [--btn-accent-ink:var(--color-accent-ink)] ${
                    isInverse
                      ? "border-cream/40 bg-cream text-ink"
                      : "border-ink/40 bg-ink text-cream"
                  }`}
                >
                  <RollingText>GET IN TOUCH</RollingText>
                  <ArrowUpRight
                    className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Social Links */}
              <div className="mt-8 grid grid-cols-2 gap-3 sm:max-w-md">
                {socials.map((item) => {
                  const content = (
                    <>
                      <span
                        className="flex items-center gap-2.5 transition-colors duration-300 group-hover:text-accent-ink"
                        style={{ color: item.brandColor }}
                      >
                        {item.icon}
                        <span
                          className={`font-mono text-[11px] uppercase tracking-[0.06em] transition-colors duration-300 group-hover:text-accent-ink ${
                            isInverse ? "text-cream" : "text-ink"
                          }`}
                        >
                          <RollingText>{item.name}</RollingText>
                        </span>
                      </span>
                      <ArrowUpRight
                        className={`size-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-ink ${
                          isInverse ? "text-cream/65" : "text-ink/65"
                        }`}
                        aria-hidden="true"
                      />
                    </>
                  );

                  if (item.href) {
                    const isExternal = !item.href.startsWith("mailto:");
                    return (
                      <a
                        key={item.name}
                        href={item.href}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        style={
                          {
                            "--btn-accent": item.brandColor,
                            "--btn-accent-ink": "var(--color-accent-ink)",
                          } as React.CSSProperties
                        }
                        className={`creative-btn group flex items-center justify-between border px-3.5 py-2.5 ${
                          isInverse
                            ? "border-cream/20 bg-cream/[0.04]"
                            : "border-ink/20 bg-ink/[0.04]"
                        }`}
                      >
                        {content}
                      </a>
                    );
                  }

                  return (
                    <span
                      key={item.name}
                      title={`${item.name} link not configured in .env.local yet`}
                      className={`group flex cursor-default items-center justify-between border px-3.5 py-2.5 opacity-75 ${
                        isInverse
                          ? "border-cream/15 bg-cream/[0.03]"
                          : "border-ink/15 bg-ink/[0.03]"
                      }`}
                    >
                      <span
                        className="flex items-center gap-2.5"
                        style={{ color: item.brandColor }}
                      >
                        {item.icon}
                        <span
                          className={`font-mono text-[11px] uppercase tracking-[0.06em] ${
                            isInverse ? "text-cream/70" : "text-ink/70"
                          }`}
                        >
                          {item.name}
                        </span>
                      </span>
                      <span
                        className={`font-mono text-[9px] uppercase tracking-[0.06em] ${
                          isInverse ? "text-cream/55" : "text-ink/55"
                        }`}
                      >
                        {item.meta}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Minimal Contact Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className={`flex flex-col gap-3.5 border p-5 sm:p-6 md:col-span-6 ${
                isInverse
                  ? "border-cream/20 bg-cream/[0.04]"
                  : "border-ink/20 bg-ink/[0.04]"
              }`}
            >
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.08em] ${
                      isInverse ? "text-cream/70" : "text-ink/70"
                    }`}
                  >
                    Name
                  </span>
                  <input
                    ref={nameInputRef}
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    required
                    className={`w-full border px-3 py-2 text-sm transition-colors duration-200 focus:border-[#9B72CF] focus:outline-none ${
                      isInverse
                        ? "border-cream/20 bg-ink text-cream placeholder:text-cream/40"
                        : "border-ink/20 bg-cream text-ink placeholder:text-ink/40"
                    }`}
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.08em] ${
                      isInverse ? "text-cream/70" : "text-ink/70"
                    }`}
                  >
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className={`w-full border px-3 py-2 text-sm transition-colors duration-200 focus:border-[#9B72CF] focus:outline-none ${
                      isInverse
                        ? "border-cream/20 bg-ink text-cream placeholder:text-cream/40"
                        : "border-ink/20 bg-cream text-ink placeholder:text-ink/40"
                    }`}
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.08em] ${
                    isInverse ? "text-cream/70" : "text-ink/70"
                  }`}
                >
                  Subject
                </span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Project, collaboration, or hello"
                  required
                  className={`w-full border px-3 py-2 text-sm transition-colors duration-200 focus:border-[#F28C28] focus:outline-none ${
                    isInverse
                      ? "border-cream/20 bg-ink text-cream placeholder:text-cream/40"
                      : "border-ink/20 bg-cream text-ink placeholder:text-ink/40"
                  }`}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.08em] ${
                    isInverse ? "text-cream/70" : "text-ink/70"
                  }`}
                >
                  Message
                </span>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your idea..."
                  rows={3}
                  required
                  className={`w-full resize-none border px-3 py-2 text-sm transition-colors duration-200 focus:border-[#83A96B] focus:outline-none ${
                    isInverse
                      ? "border-cream/20 bg-ink text-cream placeholder:text-cream/40"
                      : "border-ink/20 bg-cream text-ink placeholder:text-ink/40"
                  }`}
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  className={`creative-btn group inline-flex items-center gap-2 border bg-transparent px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] [--btn-accent:var(--color-green)] [--btn-accent-ink:var(--color-accent-ink)] ${
                    isInverse
                      ? "border-cream text-cream"
                      : "border-ink text-ink"
                  }`}
                >
                  <RollingText>SEND MESSAGE</RollingText>
                  <ArrowUpRight
                    className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>

                {status !== "idle" && (
                  <p
                    role="status"
                    className={`inline-flex items-center gap-1.5 font-mono text-[10px] ${
                      status === "error" ? "text-[#F28C28]" : "text-[#83A96B]"
                    }`}
                  >
                    {status === "sent" && (
                      <Check className="size-3.5 shrink-0" aria-hidden="true" />
                    )}
                    {feedback}
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* Footer Navigation + Bottom Info */}
          <div className="mt-10 md:mt-0">
            <div
              className={`flex flex-wrap items-center justify-between gap-4 border-t py-4 ${
                isInverse ? "border-cream/20" : "border-ink/20"
              }`}
            >
              <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5 sm:gap-7">
                {FOOTER_NAV.map((item) => (
                  <TransitionLink
                    key={item.href}
                    href={item.href}
                    transitionLabel={item.label}
                    transitionAccent={item.accent}
                    style={
                      { "--link-accent": item.accent } as React.CSSProperties
                    }
                    className={`creative-link group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] ${
                      isInverse ? "text-cream" : "text-ink"
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 transition-transform duration-300 group-hover:scale-125"
                      style={{ backgroundColor: item.accent }}
                      aria-hidden="true"
                    />
                    <RollingText>{item.label}</RollingText>
                  </TransitionLink>
                ))}
              </nav>

              <button
                type="button"
                onClick={handleBackToTop}
                style={
                  {
                    "--link-accent": "var(--color-yellow)",
                  } as React.CSSProperties
                }
                className={`creative-link group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] ${
                  isInverse
                    ? "text-cream/75 hover:text-cream"
                    : "text-ink/75 hover:text-ink"
                }`}
              >
                <RollingText>Back to top</RollingText>
                <ArrowUp
                  className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>

            <div
              className={`flex flex-wrap items-center justify-between gap-2 border-t pt-4 font-mono text-[10px] uppercase tracking-[0.06em] ${
                isInverse
                  ? "border-cream/15 text-cream/70"
                  : "border-ink/15 text-ink/70"
              }`}
            >
              <span>© 2026 Jenil Mistry</span>
              <span>Designed &amp; built with curiosity.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
