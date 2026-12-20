import React, { useState } from 'react';
import {
  ShieldAlert,
  HelpCircle,
  Mail,
  Send,
  Phone,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Droplets,
  Eye
} from 'lucide-react';
import Toast from '../components/Toast';

const HelpContactPage = () => {
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'Virtual Lab Query',
    message: ''
  });

  const faqs = [
    {
      q: 'How does 3DChem simulate titration?',
      a: 'The 3D simulator mathematically calculates the concentration of hydronium [H+] and hydroxide [OH-] ions at each added increment of titrant according to stoichiometry (M1V1 = M2V2). Phenolphthalein shifts to pink at pH 8.24 exactly as standard chemical indicators behave.'
    },
    {
      q: 'Can I access the 3D lab on mobile phones or tablets?',
      a: 'Yes, the 3D canvas is built with responsive Three.js and touch OrbitControls, allowing seamless rotating, zooming, and apparatus interaction across tablets, smartphones, and laptops.'
    },
    {
      q: 'How do teachers grade practical reports?',
      a: 'Students draft and submit their practical reports from the Results/Journal page. Instructors review submitted reports from their Teacher Dashboard, enter numerical marks out of 20, and leave detailed constructive feedback.'
    },
    {
      q: 'Are the chemical safety guidelines based on real-world SDS?',
      a: 'Yes, all 25+ chemical records contain GHS hazard symbols, physical densities, storage advice, and first-aid protocols referenced directly from chemical safety datasets.'
    }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    setFeedbackSent(true);
    setFormData({ name: '', email: '', subject: 'Virtual Lab Query', message: '' });
  };

  return (
    <div style={{ padding: 'clamp(1.25rem, 2.5vw, 2.5rem) clamp(1rem, 2vw, 1.5rem)', background: 'var(--bg-main)' }}>
      <div className="container" style={{ maxWidth: '1000px', display: 'flex', flexDirection: 'column', gap: 'clamp(1.5rem, 2.5vw, 2.5rem)' }}>
        {/* Header */}
        <div>
          <span className="badge badge-blue" style={{ marginBottom: '0.4rem' }}>Student & Faculty Support</span>
          <h1 style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.25rem)', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            Help Center & Chemical Safety Guidelines
          </h1>
          <p style={{ fontSize: '1rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Comprehensive laboratory safety protocols, emergency responses, platform FAQs, and academic support.
          </p>
        </div>

        {feedbackSent && (
          <Toast
            type="success"
            message="Thank you! Your academic support request has been submitted to the lab administration."
            onClose={() => setFeedbackSent(false)}
          />
        )}

        {/* Emergency Protocols Alert Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            className="chem-card"
            style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#b91c1c', fontWeight: 800 }}>
              <Eye size={20} /> Eye Chemical Exposure
            </div>
            <p style={{ fontSize: '0.85rem', color: '#991b1b', lineHeight: 1.5 }}>
              Proceed immediately to the emergency eyewash station. Hold eyelids open and flush with continuous water stream for at least 15 minutes. Call campus emergency immediately.
            </p>
          </div>

          <div
            className="chem-card"
            style={{ backgroundColor: '#fffbeb', borderColor: '#fde68a', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#b45309', fontWeight: 800 }}>
              <Droplets size={20} /> Acid & Base Spills
            </div>
            <p style={{ fontSize: '0.85rem', color: '#92400e', lineHeight: 1.5 }}>
              Alert all nearby students. For acid spills, neutralize with sodium bicarbonate before wiping with absorbent pads. For strong bases, use dilute boric acid solution.
            </p>
          </div>

          <div
            className="chem-card"
            style={{ backgroundColor: '#f0fdf4', borderColor: '#bbf7d0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#15803d', fontWeight: 800 }}>
              <Flame size={20} /> Thermal & Fire Safety
            </div>
            <p style={{ fontSize: '0.85rem', color: '#166534', lineHeight: 1.5 }}>
              Shut off the benchtop gas valve immediately. Use the carbon dioxide (CO2) or dry chemical fire extinguisher aiming at the base of the fire. Never use water on electrical or solvent fires.
            </p>
          </div>
        </div>

        {/* General Laboratory Rules */}
        <div className="chem-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <ShieldAlert size={22} color="var(--primary-600)" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Standard Laboratory PPE & Code of Conduct
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.9rem' }}>
              <CheckCircle2 size={16} color="var(--emerald-500)" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
              <span>Always wear splash goggles and closed-toe leather shoes in laboratory premises.</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.9rem' }}>
              <CheckCircle2 size={16} color="var(--emerald-500)" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
              <span>Long hair must be securely tied back when operating Bunsen gas burners.</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.9rem' }}>
              <CheckCircle2 size={16} color="var(--emerald-500)" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
              <span>Never taste, directly smell, or mouth-pipette any chemical reagent.</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.9rem' }}>
              <CheckCircle2 size={16} color="var(--emerald-500)" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
              <span>Dispose of heavy metal salts and organic waste in designated hazardous carboys.</span>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="chem-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <HelpCircle size={22} color="var(--cyan-600)" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Frequently Asked Questions (FAQ)
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {faqs.map((f, i) => (
              <div
                key={i}
                style={{
                  padding: '1rem',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
                  {f.q}
                </h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  {f.a}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Academic Contact & Feedback Form */}
        <div className="chem-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Mail size={22} color="var(--purple-600)" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Contact Lab Support & Faculty Coordinator
            </h2>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="ct-name">Your Name</label>
                <input
                  id="ct-name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Alex Rivera"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="ct-email">Your Email</label>
                <input
                  id="ct-email"
                  type="email"
                  className="form-input"
                  placeholder="name@college.edu"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="ct-subject">Inquiry Subject</label>
              <select
                id="ct-subject"
                className="form-select"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              >
                <option value="Virtual Lab Query">Virtual 3D Simulator Question</option>
                <option value="Experiment Report Assistance">Practical Report / Journal Submission</option>
                <option value="Chemical Safety Inquiry">Chemical SDS / Safety Information</option>
                <option value="Instructor Technical Support">Faculty Classroom Support</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="ct-msg">Message / Description</label>
              <textarea
                id="ct-msg"
                rows="4"
                className="form-textarea"
                placeholder="Type your message, question, or feedback..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }}>
              <Send size={16} /> Send Message to Lab Desk
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default HelpContactPage;
