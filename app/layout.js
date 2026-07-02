import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata = {
  title: "Docs",
  description: "A minimal documentation workspace",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-body">
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </body>
    </html>
  );
}
