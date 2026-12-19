export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-vortx-black" aria-busy="true">
      <div className="w-8 h-8 border-2 border-vortx-white/20 border-t-vortx-white rounded-full animate-spin" />
    </div>
  );
}
