import { useEffect, useState } from 'react';
import ZoneOverlay from '../components/ZoneOverlay.jsx';
import ScrollPages from '../components/ScrollPages.jsx';
import ScrollTriggerController from '../components/ScrollTriggerController.jsx';
import BackgroundVideo from '../components/BackgroundVideo.jsx';
import Footer from '../components/site/Footer.jsx';
import PageSections from '../components/site/PageSections.jsx';
import DynamicSeo from '../components/site/DynamicSeo.jsx';
import { api, fallbackStats } from '../lib/api.js';
import { unlockAudio } from '../components/SoundManager.js';

export default function HomePage() {
  const [stats, setStats] = useState(fallbackStats);

  useEffect(() => {
    api.stats().then(setStats).catch(() => {});
  }, []);

  useEffect(() => {
    const unlock = () => { unlockAudio(); window.removeEventListener('pointerdown', unlock); };
    window.addEventListener('pointerdown', unlock);
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  return (
    <>
      <DynamicSeo page="home" />
      <BackgroundVideo />
      <ZoneOverlay stats={stats} />
      <ScrollPages />
      {/* Slides over the fixed scene once the last zone has passed. */}
      <div className="relative z-30 bg-packrs-ink">
        <PageSections path="/" className="mx-auto max-w-4xl px-4 pt-20 sm:px-6" />
        <Footer />
      </div>
      <ScrollTriggerController totalZones={5} />
    </>
  );
}
