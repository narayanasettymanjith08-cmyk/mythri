import { lazy, Suspense, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import FormationSection from './components/FormationSection';
import ProductionSection from './components/ProductionSection';
import ProductSection from './components/ProductSection';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import BottleFallback from './components/BottleFallback';
import { detectCapabilities } from './utils/capabilities';
import { clamp01, scrollState } from './utils/scrollState';

const ExperienceCanvas = lazy(() => import('./scenes/ExperienceCanvas'));

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [capabilities] = useState(detectCapabilities);
  const [webglFailed, setWebglFailed] = useState(!capabilities.webglSupported);

  useEffect(() => {
    const lenis = capabilities.reducedMotion
      ? null
      : new Lenis({
          duration: 1.05,
          smoothWheel: true,
          wheelMultiplier: 0.9,
          touchMultiplier: 1,
        });
    let tickLenis: ((time: number) => void) | null = null;

    if (lenis) {
      gsap.ticker.lagSmoothing(0);
      tickLenis = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tickLenis);
      lenis.on('scroll', ScrollTrigger.update);
    }

    const sceneTriggers = [
      { id: 'home', key: 'hero' as const },
      { id: 'formation', key: 'formation' as const },
      { id: 'production', key: 'production' as const },
      { id: 'products', key: 'products' as const },
      { id: 'about', key: 'about' as const },
      { id: 'contact', key: 'contact' as const },
    ];

    const triggers = sceneTriggers.map(({ id, key }) =>
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scrollState[key] = clamp01(self.progress);
        },
      })
    );

    const globalTrigger = ScrollTrigger.create({
      trigger: 'main',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        scrollState.global = clamp01(self.progress);
      },
    });

    const productTrigger = ScrollTrigger.create({
      trigger: '#products',
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        if (self.progress < 0.36) scrollState.activeProduct = 0;
        else if (self.progress < 0.71) scrollState.activeProduct = 1;
        else scrollState.activeProduct = 2;
      },
    });

    ScrollTrigger.refresh();

    return () => {
      triggers.forEach((trigger) => trigger.kill());
      globalTrigger.kill();
      productTrigger.kill();
      if (lenis && tickLenis) {
        gsap.ticker.remove(tickLenis);
        lenis.destroy();
      }
    };
  }, [capabilities.reducedMotion]);

  return (
    <>
      <Navigation />
      {!webglFailed ? (
        <Suspense fallback={<BottleFallback />}>
          <ExperienceCanvas
            isMobile={capabilities.isMobile}
            isLowPower={capabilities.isLowPower}
            reducedMotion={capabilities.reducedMotion}
            onWebGLFail={() => setWebglFailed(true)}
          />
        </Suspense>
      ) : (
        <BottleFallback />
      )}
      <main>
        <HeroSection />
        <FormationSection />
        <ProductionSection />
        <ProductSection />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
