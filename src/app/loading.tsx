export default function Loading() {
  return (
    <div className="min-h-screen w-full bg-espresso-brown flex items-center justify-center p-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="w-8 h-8 rounded-full border-2 border-aged-gold/30 border-t-aged-gold animate-spin" />
        <p className="font-handwritten text-xl text-aged-gold/90">جاري تحضير الحكاية...</p>
      </div>
    </div>
  );
}
