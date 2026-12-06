import "./globals.css";
import { loadContent } from "../../lib/content.js";
import { themeToCss } from "../../lib/theme.js";

export async function generateMetadata() {
  const content = await loadContent();
  return { title: content.general.siteTitle, description: content.general.metaDescription };
}

export default async function RootLayout({ children }) {
  const { theme, customCss } = await loadContent();
  return (
    <html lang="en">
      <head>
        {theme.fontsUrl ? <><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" /><link rel="stylesheet" href={theme.fontsUrl} /></> : null}
        <style id="theme-variables" dangerouslySetInnerHTML={{ __html: themeToCss(theme) }} />
      </head>
      <body>
        {children}
        {/* Placed last so the admin's custom CSS always wins over the base stylesheet. */}
        {customCss ? <style id="custom-css" dangerouslySetInnerHTML={{ __html: customCss }} /> : null}
      </body>
    </html>
  );
}
