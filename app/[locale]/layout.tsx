import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { ReactNode } from "react";

// Định nghĩa các ngôn ngữ bạn hỗ trợ
const locales = ["vi", "en"];

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: ReactNode;
  params: { locale: string };
}) {
  // 1. Kiểm tra xem locale có hợp lệ không, nếu không thì hiện trang 404
  if (!locales.includes(locale)) {
    notFound();
  }

  // 2. Lấy dữ liệu ngôn ngữ (messages) từ thư mục messages/
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body className="antialiased">
        {/* Bọc toàn bộ ứng dụng bằng Provider ở đây */}
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
