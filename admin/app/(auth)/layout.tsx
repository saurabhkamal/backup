export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F3F2EF] flex items-center justify-center p-4">
      {children}
    </div>
  );
}
