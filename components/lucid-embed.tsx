"use client"

export function LucidEmbed() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border bg-background shadow-lg">
      <iframe
        title="Lucid Embed"
        src="https://lucid.app/documents/embedded/165000e2-d811-4e22-af14-310d13169692?invitationId=inv_3c649001-da1f-4874-b588-248372843f9c#"
        allowFullScreen
        className="h-full w-full"
        style={{ border: 0 }}
      />
      {/* Subtle edge fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-background/70 to-transparent"
      />
    </div>
  )
}
