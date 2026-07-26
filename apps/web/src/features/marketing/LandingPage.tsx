import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { StatsBar } from './components/StatsBar';
import { ChatPreview } from './components/ChatPreview';
import { Capabilities } from './components/Capabilities';
import { LaunchSteps } from './components/LaunchSteps';
import { WhereYouWork } from './components/WhereYouWork';
import { Testimonials } from './components/Testimonials';
import { FAQ } from './components/FAQ';
import { FinalCTA } from './components/FinalCTA';
import { Footer } from './components/Footer';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-cream-100">
      <Header />
      <main>
        <Hero />
        <StatsBar />
        <ChatPreview />
        <Capabilities />
        <LaunchSteps />
        <WhereYouWork />
        <Testimonials />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
