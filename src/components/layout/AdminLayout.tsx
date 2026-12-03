export function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex-1 bg-white border border-stone-200 rounded-xl p-8 pt-0 mt-0 overflow-y-auto">
      {children}
    </main>
  );
}
