
import React from "react";
import "./Landing.css";

const features = [
  {
    icon: "▤",
    title: "Smart Invoice Processing",
    description:
      "Upload invoices and let AI extract vendor details, amounts, GST and due dates automatically.",
    color: "purple"
  },
  {
    icon: "◈",
    title: "AI Risk Detection",
    description:
      "Identify duplicate invoices, unusual amounts and missing information before approval.",
    color: "blue"
  },
  {
    icon: "✓",
    title: "Intelligent Approvals",
    description:
      "Review invoice insights and manage approval decisions through one simple workspace.",
    color: "green"
  },
  {
    icon: "₹",
    title: "Payment Tracking",
    description:
      "Monitor pending, overdue and completed invoice payments in one place.",
    color: "orange"
  },
  {
    icon: "◉",
    title: "Vendor Intelligence",
    description:
      "Understand vendor history, payment patterns and previous invoice decisions.",
    color: "pink"
  },
  {
    icon: "✦",
    title: "Hindsight AI Memory",
    description:
      "Use remembered business context to make smarter and more consistent decisions.",
    color: "violet"
  }
];

const steps = [
  {
    number: "01",
    title: "Upload Invoice",
    description: "Upload your invoice documents in PDF or image format."
  },
  {
    number: "02",
    title: "AI Analysis",
    description: "Extract invoice information and check for risks and mismatches."
  },
  {
    number: "03",
    title: "Review & Approve",
    description: "Review AI findings and approve or reject invoices."
  },
  {
    number: "04",
    title: "Track Payments",
    description: "Monitor payment progress and maintain invoice history."
  }
];

export default function Landing({ onNavigate = () => {} }) {
  return (
    <div className="landing-page">
      {/* NAVBAR */}
      <header className="landing-navbar">
        <a className="landing-brand" href="#home">
          <span className="brand-symbol">F</span>
          <span>FINANCE<span className="brand-highlight">AI</span></span>
        </a>

        <nav className="landing-nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="landing-nav-actions">
          <button
            className="landing-login-btn"
            onClick={() => onNavigate("Login")}
          >
            Login
          </button>
          <button
            className="landing-primary-btn nav-cta"
            onClick={() => onNavigate("Register")}
          >
            Get Started <span>↗</span>
          </button>
        </div>

        <button
          className="landing-mobile-cta"
          onClick={() => onNavigate("Login")}
        >
          Login
        </button>
      </header>

      {/* HERO */}
      <section className="landing-hero" id="home">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />

        <div className="landing-hero-inner">
          <div className="hero-content">
            <div className="hero-eyebrow">
              <span className="eyebrow-dot" />
              AI-POWERED ACCOUNTS PAYABLE
            </div>

            <h1>
              Smarter Finance.
              <br />
              <span>Simpler Payments.</span>
            </h1>

            <p className="hero-description">
              Transform your accounts payable process with intelligent
              automation. Process invoices, detect risks and manage approvals
              — all from one powerful AI workspace.
            </p>

            <div className="hero-actions">
              <button
                className="landing-primary-btn hero-start-btn"
                onClick={() => onNavigate("Register")}
              >
                Get Started Free <span>↗</span>
              </button>

              <a className="landing-secondary-btn" href="#how-it-works">
                Explore Platform <span>→</span>
              </a>
            </div>

            <div className="hero-trust">
              <div className="trust-avatars">
                <span>F</span>
                <span>A</span>
                <span>I</span>
              </div>
              <div>
                <strong>Intelligent finance operations</strong>
                <small>Built for modern businesses</small>
              </div>
            </div>
          </div>

          {/* DASHBOARD VISUAL */}
          <div className="hero-visual">
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />

            <div className="hero-dashboard">
              <div className="mini-dashboard-top">
                <div className="mini-brand">
                  <span className="mini-brand-icon">F</span>
                  FINANCE AI
                </div>
                <div className="mini-avatar">A</div>
              </div>

              <div className="mini-dashboard-body">
                <div className="mini-welcome">
                  <div>
                    <small>OVERVIEW</small>
                    <h3>Financial Dashboard</h3>
                  </div>
                  <span className="mini-date">This Month⌄</span>
                </div>

                <div className="mini-stats">
                  <div className="mini-stat">
                    <span>Total Invoices</span>
                    <strong>1,284</strong>
                    <small className="mini-positive">↗ 12.8%</small>
                  </div>
                  <div className="mini-stat">
                    <span>Total Payables</span>
                    <strong>₹8.42L</strong>
                    <small className="mini-positive">↗ 8.4%</small>
                  </div>
                </div>

                <div className="mini-chart-card">
                  <div className="mini-chart-heading">
                    <strong>Invoice Analytics</strong>
                    <span>Monthly overview</span>
                  </div>
                  <div className="mini-chart">
                    {[42, 65, 48, 80, 58, 91, 70, 100, 76, 88, 63, 95].map(
                      (height, index) => (
                        <div className="mini-chart-column" key={index}>
                          <span style={{ height: `${height}%` }} />
                        </div>
                      )
                    )}
                  </div>
                  <div className="mini-chart-labels">
                    <span>Jan</span>
                    <span>Mar</span>
                    <span>May</span>
                    <span>Jul</span>
                    <span>Sep</span>
                    <span>Dec</span>
                  </div>
                </div>

                <div className="mini-bottom-row">
                  <div className="mini-activity">
                    <span className="activity-icon">✓</span>
                    <div>
                      <strong>AI Verification</strong>
                      <small>Invoice successfully checked</small>
                    </div>
                    <span className="activity-status">Done</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="floating-card floating-ai">
              <span className="floating-ai-icon">✦</span>
              <div>
                <strong>AI Risk Analysis</strong>
                <small>Smart invoice verification</small>
              </div>
              <span className="floating-check">✓</span>
            </div>

            <div className="floating-card floating-memory">
              <span className="memory-icon">◉</span>
              <div>
                <strong>Hindsight Memory</strong>
                <small>Business context retained</small>
              </div>
            </div>

            <div className="hero-decoration decoration-one" />
            <div className="hero-decoration decoration-two" />
          </div>
        </div>

        <div className="hero-bottom-wave" />
      </section>

      {/* QUICK BENEFITS */}
      <section className="landing-benefits">
        <div className="benefit-item">
          <span className="benefit-icon">✦</span>
          <div>
            <strong>AI-Powered</strong>
            <small>Intelligent automation</small>
          </div>
        </div>
        <div className="benefit-item">
          <span className="benefit-icon">⌕</span>
          <div>
            <strong>Risk Detection</strong>
            <small>Proactive invoice checks</small>
          </div>
        </div>
        <div className="benefit-item">
          <span className="benefit-icon">◉</span>
          <div>
            <strong>Smart Memory</strong>
            <small>Context-aware decisions</small>
          </div>
        </div>
        <div className="benefit-item">
          <span className="benefit-icon">▣</span>
          <div>
            <strong>One Workspace</strong>
            <small>Complete AP visibility</small>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="landing-about landing-section" id="about">
        <div className="about-visual">
          <div className="about-main-card">
            <div className="about-card-header">
              <span className="about-card-logo">F</span>
              <div>
                <strong>Invoice Intelligence</strong>
                <small>AI processing overview</small>
              </div>
              <span className="about-live">LIVE</span>
            </div>

            <div className="invoice-preview">
              <div className="invoice-preview-top">
                <span>INVOICE</span>
                <span className="invoice-preview-status">Verified</span>
              </div>
              <div className="invoice-lines">
                <span />
                <span />
                <span />
              </div>
              <div className="invoice-preview-total">
                <span>Total Amount</span>
                <strong>₹1,25,000</strong>
              </div>
            </div>

            <div className="about-analysis">
              <div className="analysis-symbol">✦</div>
              <div>
                <strong>AI Analysis Complete</strong>
                <small>Invoice fields successfully reviewed</small>
              </div>
              <span>✓</span>
            </div>
          </div>

          <div className="about-floating-stat">
            <strong>AI</strong>
            <span>Powered<br />Intelligence</span>
          </div>
        </div>

        <div className="about-content">
          <span className="section-eyebrow">ABOUT FINANCE AI</span>
          <h2>
            Your Finance Workflow,
            <span> Reimagined.</span>
          </h2>
          <p>
            FINANCE AI is an intelligent Accounts Payable automation platform
            designed to simplify invoice management and help businesses make
            better financial decisions.
          </p>

          <div className="about-point">
            <span>✓</span>
            <div>
              <strong>Automate repetitive work</strong>
              <p>Reduce manual invoice entry and streamline everyday tasks.</p>
            </div>
          </div>

          <div className="about-point">
            <span>✓</span>
            <div>
              <strong>Make informed decisions</strong>
              <p>Use AI-driven risk insights before approving invoices.</p>
            </div>
          </div>

          <div className="about-point">
            <span>✓</span>
            <div>
              <strong>Build business intelligence</strong>
              <p>Retain useful context from vendor history and past decisions.</p>
            </div>
          </div>

          <a href="#features" className="about-link">
            Discover our features <span>→</span>
          </a>
        </div>
      </section>

      {/* FEATURES */}
      <section className="landing-features landing-section" id="features">
        <div className="section-heading">
          <span className="section-eyebrow">POWERFUL CAPABILITIES</span>
          <h2>
            Everything Your Finance Team
            <span> Needs in One Place.</span>
          </h2>
          <p>
            From invoice capture to payment tracking, bring your entire
            accounts payable workflow together.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <div className={`feature-icon ${feature.color}`}>
                {feature.icon}
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <a href="#how-it-works">
                Learn more <span>→</span>
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        className="landing-process landing-section"
        id="how-it-works"
      >
        <div className="section-heading">
          <span className="section-eyebrow">SIMPLE WORKFLOW</span>
          <h2>
            From Invoice to Payment,
            <span> Made Intelligent.</span>
          </h2>
          <p>
            A connected workflow that helps your team process invoices
            with clarity and control.
          </p>
        </div>

        <div className="process-grid">
          {steps.map((step, index) => (
            <div className="process-card" key={step.number}>
              <div className="process-number">{step.number}</div>
              <div className="process-connector">
                <span>{index === steps.length - 1 ? "✓" : "→"}</span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HINDSIGHT */}
      <section className="landing-memory landing-section">
        <div className="memory-content">
          <span className="section-eyebrow">POWERED BY HINDSIGHT</span>
          <h2>
            AI That Learns From
            <span> Business Context.</span>
          </h2>
          <p>
            FINANCE AI uses Hindsight memory to retain relevant business
            context, vendor patterns and previous decisions. This helps
            the system provide more context-aware insights over time.
          </p>
          <div className="memory-points">
            <div><span>✓</span> Vendor history context</div>
            <div><span>✓</span> Previous approval decisions</div>
            <div><span>✓</span> Recurring risk patterns</div>
          </div>
          <button
            className="landing-primary-btn"
            onClick={() => onNavigate("Register")}
          >
            Explore FINANCE AI <span>↗</span>
          </button>
        </div>

        <div className="memory-visual">
          <div className="memory-center-card">
            <div className="memory-center-orb">◉</div>
            <strong>Hindsight Memory</strong>
            <small>Business Context Intelligence</small>
            <div className="memory-node node-one">Vendor History</div>
            <div className="memory-node node-two">Risk Patterns</div>
            <div className="memory-node node-three">Past Decisions</div>
            <div className="memory-node node-four">Payment History</div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="landing-cta" id="contact">
        <div className="cta-glow" />
        <div className="cta-content">
          <span>READY TO TRANSFORM YOUR FINANCE OPERATIONS?</span>
          <h2>
            Make Every Invoice
            <br />
            <strong>Smarter With AI.</strong>
          </h2>
          <p>
            Bring intelligence, visibility and control to your accounts
            payable workflow.
          </p>
          <button
            className="cta-button"
            onClick={() => onNavigate("Register")}
          >
            Get Started Today <span>↗</span>
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="footer-main">
          <div className="footer-brand-column">
            <a className="landing-brand" href="#home">
              <span className="brand-symbol">F</span>
              <span>FINANCE<span className="brand-highlight">AI</span></span>
            </a>
            <p>
              Intelligent Accounts Payable automation for smarter
              financial operations.
            </p>
          </div>

          <div className="footer-column">
            <strong>Platform</strong>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#about">About Us</a>
          </div>

          <div className="footer-column">
            <strong>Account</strong>
            <button onClick={() => onNavigate("Login")}>User Login</button>
            <button onClick={() => onNavigate("Register")}>Create Account</button>
            <button onClick={() => onNavigate("Admin Login")}>Admin Login</button>
          </div>

          <div className="footer-column">
            <strong>Get Started</strong>
            <p>Discover a smarter way to manage accounts payable.</p>
            <button
              className="footer-start-btn"
              onClick={() => onNavigate("Register")}
            >
              Join FINANCE AI ↗
            </button>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 FINANCE AI. All rights reserved.</span>
          <span>Intelligent Finance. Better Decisions.</span>
        </div>
      </footer>
    </div>
  );
}
