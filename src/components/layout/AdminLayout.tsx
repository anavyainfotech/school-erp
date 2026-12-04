export function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex-1 bg-white border border-stone-200 rounded-xl my-2 mr-2 overflow-y-auto">
      {children}
    </main>
  );
}
