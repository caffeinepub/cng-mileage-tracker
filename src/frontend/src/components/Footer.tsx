export function Footer() {
  const year = new Date().getFullYear();
  const link = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  return (
    <footer
      className="w-full mt-16 py-6 px-6"
      style={{ background: "oklch(var(--footer-bg))" }}
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-sm text-white/70">
          &copy; {year} CNG FuelMate. All rights reserved.
        </p>
        <p className="text-sm text-white/50">
          Built with ❤️ using{" "}
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/70 hover:text-white underline transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </footer>
  );
}
