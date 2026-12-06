import "./admin.css";

export const metadata = {
  title: "Admin · Portfolio",
  robots: { index: false, follow: false },
};

// A separate root layout: the admin shares no markup or styles with the public site.
export default function AdminRootLayout({ children }) {
  return (
    <html lang="en">
      <body className="admin">{children}</body>
    </html>
  );
}
