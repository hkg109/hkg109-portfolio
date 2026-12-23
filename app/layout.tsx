import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
export const metadata = { title: "Portfolio" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body suppressHydrationWarning>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{localStorage.theme==="dark"&&document.body.classList.add("dark")}catch{}',
          }}
        />
        {children}
      </body>
    </html>
  );
}
