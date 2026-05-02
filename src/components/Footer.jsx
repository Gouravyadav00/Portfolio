export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-spider-red/20 mt-12">
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-white/40">
        <p>© {new Date().getFullYear()} GOURAV YADAV · BUILT WITH REACT, THREE.JS & TOO MUCH KRRISH ENERGY</p>
        <p className="text-spider-red/70 tracking-[0.3em] uppercase">▸ Hawa se tez. Code se behtar.</p>
      </div>
    </footer>
  );
}
