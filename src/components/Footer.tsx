export function Footer() {
  return (
    <footer
      className="sticky bottom-0 z-20 w-full border-t border-stone-border bg-paper/95 backdrop-blur-sm"
      role="contentinfo"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-10 flex items-center justify-center text-xs">
        <p className="font-medium text-roast whitespace-nowrap">
          Made with <span aria-label="love">❤️</span> by Souma
        </p>
      </div>
    </footer>
  )
}
