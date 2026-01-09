export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Đây là Server Component, KHÔNG thêm "use client"
  return children;
}
