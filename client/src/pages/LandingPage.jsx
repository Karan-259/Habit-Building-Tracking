import HeroSection from '../components/landing/HeroSection.jsx';
import CatalogPreview from '../components/landing/CatalogPreview.jsx';
import InteractiveDemo from '../components/landing/InteractiveDemo.jsx';
import TestimonialsSection from '../components/landing/TestimonialsSection.jsx';
import EnrollmentCTA from '../components/landing/EnrollmentCTA.jsx';

export default function LandingPage() {
  return (
    <main>
      <HeroSection />
      <CatalogPreview />
      <InteractiveDemo />
      <TestimonialsSection />
      <EnrollmentCTA />
      <footer style={{ padding: '20px 0 36px', borderTop: '1px solid var(--border)', textAlign: 'center', color: 'var(--ink-muted)', fontSize: '0.84rem' }}>
        <div className="container">HabitFlow • Personal Habit & Streak Portal</div>
      </footer>
    </main>
  );
}
