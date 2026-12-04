import Script from 'next/script';
import './globals.css';
import './harbor-detail-cards.css';
import './ticker-carousel.css';
import './portfolio-theme.css';

export const metadata = {
  title: 'Noise to Action | Jacob McCarthy',
  description: 'A live portfolio experiment tracking repeated AI picks against random controls and market benchmarks.',
};

export default function RootLayout({ children }) {
  return (
    <html lang='en'>
      <body>
        <Script id='reset-scroll-position' strategy='beforeInteractive'>
          {`
            if ('scrollRestoration' in history) {
              history.scrollRestoration = 'manual';
            }
            window.scrollTo(0, 0);
            window.addEventListener('pageshow', function () {
              window.scrollTo(0, 0);
            });
            window.addEventListener('beforeunload', function () {
              window.scrollTo(0, 0);
            });
          `}
        </Script>
        {children}
      </body>
    </html>
  );
}
