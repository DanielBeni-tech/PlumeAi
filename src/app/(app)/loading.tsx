export default function AppLoading() {
  return (
    <div aria-busy="true" aria-label="Chargement" className="animate-pulse">
      <div className="h-8 w-56 rounded-lg bg-line" />
      <div className="mt-3 h-4 w-80 max-w-full rounded bg-line" />
      <div className="mt-7 grid gap-3">
        <div className="h-24 rounded-2xl border border-line bg-surface" />
        <div className="h-24 rounded-2xl border border-line bg-surface" />
        <div className="h-24 rounded-2xl border border-line bg-surface" />
      </div>
    </div>
  );
}
