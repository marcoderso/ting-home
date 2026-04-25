import fs from 'node:fs';
import path from 'node:path';
import Script from 'next/script';

export default function Home() {
  const contentPath = path.join(process.cwd(), 'app', 'home-content.html');
  const content = fs.readFileSync(contentPath, 'utf8');

  return (
    <>
      <main dangerouslySetInnerHTML={{ __html: content }} />
      <Script src="/scripts/demo.js" strategy="afterInteractive" />
    </>
  );
}
