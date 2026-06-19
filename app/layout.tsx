import './globals.css';

export const metadata = {
  title: 'Daily Task Tracker',
  description: 'ລະບົບຈັດການໜ້າວຽກທີ່ທັນສະໄໝ',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="lo">
      <body className="bg-slate-900 text-slate-100">
        {children}
      </body>
    </html>
  );
}