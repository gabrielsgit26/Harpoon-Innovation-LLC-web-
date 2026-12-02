"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { reviewTemplates } from "@/data/reviews";
import { ArrowRight, ArrowUpRight, BadgeCheck, BrainCircuit, CalendarDays, Check, ChevronDown, Code2, Cpu, Globe2, Layers3, Mail, Menu, MessageSquareQuote, Network, ShieldCheck, Sparkles, Star, Target, Users, X, Zap } from "lucide-react";

const services = [
  { icon: BrainCircuit, number: "01", title: "AI training & evaluation", description: "Human-led expertise that helps AI systems become more accurate, useful, and reliable.", tags: ["Data annotation", "Model evaluation", "RLHF support", "Quality review"] },
  { icon: Users, number: "02", title: "Talent matching & collaboration", description: "Find a specialist whose skills match your project, then work directly with a capable, supported candidate.", tags: ["Candidate matching", "Skill assessment", "Team collaboration", "Project support"] },
  { icon: Code2, number: "03", title: "Technical support", description: "Practical engineering support to help you solve technical challenges and keep work moving.", tags: ["Software development", "Web technologies", "QA & testing", "Technical guidance"] },
  { icon: Network, number: "04", title: "Workflow & operations", description: "Build clear, repeatable processes for distributed teams and AI-focused projects.", tags: ["Workflow design", "Documentation", "Process improvement", "Remote operations"] }
];

const capabilities = [
  { icon: BrainCircuit, title: "AI & machine learning", detail: "Training data, annotation, model response evaluation, prompt quality, and human feedback." },
  { icon: Code2, title: "Software engineering", detail: "Frontend and backend development, APIs, debugging, testing, and technical problem-solving." },
  { icon: Layers3, title: "Data & quality", detail: "Data validation, structured review, quality assurance, and consistent evaluation workflows." },
  { icon: Globe2, title: "Remote collaboration", detail: "Clear communication, independent execution, documentation, and cross-functional teamwork." },
  { icon: Cpu, title: "Technical operations", detail: "Tool setup, platform support, workflow troubleshooting, and process coordination." },
  { icon: Target, title: "Project delivery", detail: "Scope clarification, milestone planning, progress updates, and delivery-focused support." }
];

const profiles = [
  { initials: "AI", role: "AI Training Specialist", focus: "Data quality · Model evaluation · Human feedback", skills: ["AI training", "Annotation", "Evaluation"], accent: "mint" },
  { initials: "SE", role: "Software Engineer", focus: "Web applications · APIs · Troubleshooting", skills: ["Next.js", "TypeScript", "APIs"], accent: "blue" },
  { initials: "QA", role: "Quality & Data Analyst", focus: "Review workflows · Validation · QA", skills: ["Data review", "QA", "Documentation"], accent: "violet" }
];

const faqs = [
  { q: "What does Harpoon Innovation do?", a: "We connect businesses and project owners with capable people for AI training, technical work, and project support. We can help clarify the need, identify a suitable candidate, and support collaboration." },
  { q: "Can I work directly with a team member?", a: "Yes. Our goal is to help you find a suitable candidate and establish a clear working relationship. The scope, availability, and engagement terms are discussed before work begins." },
  { q: "Do you support people who need technical guidance?", a: "Yes. We can help with technical setup, software development questions, workflow troubleshooting, and practical guidance based on the project." },
  { q: "How do I get started?", a: "Book an introductory call and tell us about your goals, timeline, and the skills you need. We’ll discuss the next steps and whether our team is a good fit." }
];

type Review = { name: string; role: string; rating: number; message: string; date?: string };

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [reviewForm, setReviewForm] = useState({ name: "", role: "", rating: 5, message: "" });
  const [notice, setNotice] = useState("");
  const [reviews, setReviews] = useState<Review[]>(reviewTemplates.map(review => ({ ...review })));
  const [booking, setBooking] = useState({ name: "", email: "", company: "", topic: "AI training & evaluation", date: "", time: "", details: "" });
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const reviewAverage = useMemo(() => reviews.length ? (reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length).toFixed(1) : null, [reviews]);

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBookingSubmitting(true);
    setNotice("");
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(booking)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We could not send your request. Please try again.");
      setNotice("Thank you! Your call request has been sent to our support team. We’ll contact you soon.");
      setBooking({ name: "", email: "", company: "", topic: "AI training & evaluation", date: "", time: "", details: "" });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong. Please email support@harpooninnovation.com.");
    } finally {
      setBookingSubmitting(false);
    }
  }

  useEffect(() => {
    fetch("/api/reviews")
      .then(async response => {
        if (!response.ok) throw new Error("Reviews unavailable");
        const data = await response.json() as { reviews: Array<{ id: string; name: string; role: string; rating: number; message: string; createdAt: string }> };
        setReviews([...reviewTemplates, ...data.reviews.map(item => ({ name: item.name, role: item.role, rating: item.rating, message: item.message, date: new Date(item.createdAt).toLocaleDateString() }))]);
      })
      .catch(() => setNotice("Reviews are temporarily unavailable. Please try again later."));
  }, []);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReviewSubmitting(true);
    setNotice("");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewForm)
      });
      const result = await response.json() as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error || "We could not submit your review.");
      setReviewForm({ name: "", role: "", rating: 5, message: "" });
      setReviewOpen(false);
      setNotice(result.message || "Thank you. Your review is awaiting approval.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "We could not submit your review. Please try again.");
    } finally {
      setReviewSubmitting(false);
    }
  }

  const closeMenu = () => setMenuOpen(false);

  return (
    <main>
      <div className="announcement"><span className="announcement-dot" /> Building better AI experiences, together <a href="#contact">Let’s talk <ArrowUpRight size={13} /></a></div>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Harpoon Innovation home"><span className="brand-mark"><span /><span /><span /></span><span className="brand-name">HARPOON<span>INNOVATION</span></span></a>
        <button className="mobile-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#services" onClick={closeMenu}>What we do</a><a href="#team" onClick={closeMenu}>Our people</a><a href="#approach" onClick={closeMenu}>How it works</a><a href="#reviews" onClick={closeMenu}>Reviews</a><a href="#faq" onClick={closeMenu}>FAQ</a>
          <a className="nav-cta" href="#book" onClick={closeMenu}>Book a call <ArrowUpRight size={15} /></a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-grid" />
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> PEOPLE-POWERED. TECHNOLOGY-DRIVEN.</div>
          <h1>Great work starts with <span>the right people.</span></h1>
          <p className="hero-lead">We connect ambitious teams with skilled AI training specialists and technical talent — bringing the right expertise, support, and people together to move projects forward.</p>
          <div className="hero-actions"><a className="button button-primary" href="#book">Let’s discuss your project <ArrowUpRight size={17} /></a><a className="text-link" href="#services">Explore our services <ArrowRight size={16} /></a></div>
          <div className="hero-proof"><div className="proof-avatars"><span>AI</span><span>IT</span><span>QA</span></div><p><strong>People. Skills. Possibility.</strong><br />A more connected way to get work done.</p></div>
        </div>
        <div className="hero-visual" aria-label="Abstract illustration of connected expertise">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
          <div className="visual-glow" /><div className="core-card"><div className="core-icon"><Sparkles size={27} /></div><span className="core-label">THE RIGHT CONNECTION</span><strong>Human expertise<br />meets intelligent work.</strong><div className="core-rule" /><div className="core-footer"><span className="live-dot" /> Collaboration in motion</div></div>
          <div className="float-card float-top"><span className="float-icon mint-bg"><BrainCircuit size={17} /></span><span><strong>AI expertise</strong><small>Train · Evaluate · Improve</small></span><Check size={16} className="float-check" /></div>
          <div className="float-card float-bottom"><span className="float-icon blue-bg"><Code2 size={17} /></span><span><strong>Technical talent</strong><small>Build · Solve · Support</small></span><ArrowUpRight size={16} className="float-check" /></div>
          <div className="visual-caption">ONE TEAM. MANY POSSIBILITIES.</div>
        </div>
        <div className="hero-bottom"><span>01 / 04</span><span className="hero-bottom-line" /><span>AI TRAINING · TECHNICAL SUPPORT · TALENT</span></div>
      </section>

      <section className="trust-strip"><div className="trust-intro">EXPERTISE THAT<br />MOVES WORK FORWARD</div><div><BrainCircuit /><span>AI & model evaluation</span></div><div><Code2 /><span>Software development</span></div><div><ShieldCheck /><span>Quality & reliability</span></div><div><Globe2 /><span>Remote collaboration</span></div></section>

      <section className="section services-section" id="services">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> WHAT WE DO</div><h2>Expertise that meets<br /><span>real-world needs.</span></h2></div><p>From AI training to hands-on technical support, we help you find the skills and people your next project needs.</p></div>
        <div className="service-grid">{services.map((service) => { const Icon = service.icon; return <article className="service-card" key={service.number}><div className="service-top"><span>{service.number}</span><Icon size={22} /></div><h3>{service.title}</h3><p>{service.description}</p><div className="tag-list">{service.tags.map(tag => <span key={tag}>{tag}</span>)}</div><a href="#book" className="card-arrow" aria-label={"Discuss " + service.title}><ArrowUpRight size={19} /></a></article>; })}</div>
      </section>

      <section className="capabilities-section" id="capabilities"><div className="section capabilities-inner"><div className="capability-intro"><div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> OUR CAPABILITIES</div><h2>Specialized skills.<br /><span>Practical impact.</span></h2><p>Our team brings together complementary strengths across AI, engineering, data quality, and project delivery. Tell us what you’re trying to achieve — we’ll help identify the right fit.</p><a href="#team" className="light-link">Meet the team <ArrowRight size={16} /></a></div><div className="capability-grid">{capabilities.map((item) => { const Icon = item.icon; return <div className="capability-item" key={item.title}><Icon size={21} /><h3>{item.title}</h3><p>{item.detail}</p></div>; })}</div></div></section>

      <section className="section team-section" id="team">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE PEOPLE BEHIND THE WORK</div><h2>Meet your potential<br /><span>project partners.</span></h2></div><p>Choose a skill set that fits your goals. We’ll help you understand each candidate’s strengths and find the right person to collaborate with.</p></div>
        <div className="team-note"><Users size={18} /><p><strong>A team built around your needs.</strong> The profiles below show the specialist roles we can support. Individual team bios, verified experience, availability, and portfolio links can be added before launch.</p></div>
        <div className="profile-grid">{profiles.map((profile) => <article className="profile-card" key={profile.role}><div className={"profile-art " + profile.accent}><span>{profile.initials}</span><div className="profile-orbit" /></div><div className="profile-content"><div className="profile-role">SPECIALIST PROFILE</div><h3>{profile.role}</h3><p>{profile.focus}</p><div className="profile-tags">{profile.skills.map(skill => <span key={skill}>{skill}</span>)}</div><div className="profile-bottom"><span><BadgeCheck size={15} /> Candidate matching available</span><a href="#book" aria-label={"Ask about " + profile.role}><ArrowUpRight size={18} /></a></div></div></article>)}</div>
        <div className="team-cta"><p>Looking for a different skill set?</p><a href="#book">Tell us who you need <ArrowRight size={16} /></a></div>
      </section>

      <section className="approach-section" id="approach"><div className="section approach-inner"><div className="approach-copy"><div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> A CLEARER WAY TO COLLABORATE</div><h2>From first conversation<br />to <span>the right connection.</span></h2><p>Finding the right person shouldn’t be complicated. We keep the process focused, transparent, and centered on your goals.</p><a className="button button-white" href="#book">Start a conversation <ArrowUpRight size={16} /></a></div><div className="steps"><div className="step"><span className="step-number">01</span><div><h3>Tell us what you need</h3><p>Share your project, goals, timeline, and the skills you’re looking for.</p></div><MessageSquareQuote /></div><div className="step"><span className="step-number">02</span><div><h3>Meet suitable candidates</h3><p>We help identify people whose experience and strengths align with your needs.</p></div><Users /></div><div className="step"><span className="step-number">03</span><div><h3>Agree on the details</h3><p>Discuss scope, availability, expectations, and the best way to work together.</p></div><ShieldCheck /></div><div className="step"><span className="step-number">04</span><div><h3>Work, review, improve</h3><p>Collaborate, share feedback, and keep the work moving in the right direction.</p></div><Zap /></div></div></div></section>

      <section className="section reviews-section" id="reviews"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> TRUST & FEEDBACK</div><h2>Good work speaks.<br /><span>Feedback makes it better.</span></h2></div><p>We believe in transparent collaboration. Reviews help future clients understand what it’s like to work with our specialists.</p></div>
        <div className="reviews-panel"><div className="reviews-summary"><div className="review-stars">{[1,2,3,4,5].map(n => <Star key={n} size={17} fill="currentColor" />)}</div><strong>{reviewAverage ?? "—"}</strong><span>{reviews.length ? reviews.length + " review(s) shared" : "Client reviews are coming soon"}</span><p>Have you worked with our team? Share an honest review to help others make an informed choice.</p><button className="button button-primary" onClick={() => setReviewOpen(!reviewOpen)}>{reviewOpen ? "Close review form" : "Write a review"} <ArrowUpRight size={16} /></button></div><div className="review-content">{reviews.length ? reviews.map((review, index) => <article className="review-card" key={review.name + review.date + index}><div className="review-card-top"><div className="review-avatar">{review.name.slice(0,1).toUpperCase()}</div><div><strong>{review.name}</strong><span>{review.role || "Client"}{review.date ? " · " + review.date : ""}</span></div><div className="review-stars small">{[1,2,3,4,5].map(n => <Star key={n} size={13} fill={n <= review.rating ? "currentColor" : "none"} />)}</div></div><p>“{review.message}”</p></article>) : <div className="empty-reviews"><div className="empty-quote"><MessageSquareQuote size={24} /></div><h3>Your experience matters.</h3><p>We’re building a culture of accountability and continuous improvement. Be among the first to share feedback.</p><span>NO PUBLISHED REVIEWS YET</span></div>}</div></div>
        {(notice.startsWith("Thank you. Your review") || notice.startsWith("Reviews are") || notice.startsWith("Please check your name") || notice.startsWith("We could not submit")) && <p className="review-notice" role="status">{notice}</p>}
        {reviewOpen && <form className="review-form" onSubmit={submitReview}><div className="form-heading"><h3>Share your experience</h3><p>Your review will be checked by our team before it appears publicly.</p></div><div className="form-grid"><label>Your name<input required value={reviewForm.name} onChange={e => setReviewForm({...reviewForm,name:e.target.value})} placeholder="Name" /></label><label>How did you work with us?<input value={reviewForm.role} onChange={e => setReviewForm({...reviewForm,role:e.target.value})} placeholder="e.g. AI evaluation project" /></label></div><label className="rating-label">Your rating <span className="rating-picker">{[1,2,3,4,5].map(n => <button type="button" key={n} onClick={() => setReviewForm({...reviewForm,rating:n})} aria-label={n + " stars"}><Star size={21} fill={n <= reviewForm.rating ? "currentColor" : "none"} /></button>)}</span></label><label>Your review<textarea required minLength={12} rows={4} value={reviewForm.message} onChange={e => setReviewForm({...reviewForm,message:e.target.value})} placeholder="Tell us what went well and what could be improved..." /></label><button className="button button-primary" type="submit" disabled={reviewSubmitting}>{reviewSubmitting ? "Submitting…" : "Submit review"} <ArrowRight size={16} /></button></form>}
      </section>

      <section className="faq-section" id="faq"><div className="section faq-inner"><div className="faq-intro"><div className="eyebrow"><span className="eyebrow-line" /> GOOD TO KNOW</div><h2>Questions, <span>answered.</span></h2><p>Have something else in mind? We’re happy to talk through your project and help you figure out the next step.</p><a href="mailto:support@harpooninnovation.com" className="text-link">Ask us directly <ArrowUpRight size={16} /></a></div><div className="faq-list">{faqs.map((faq,index) => <div className={"faq-item " + (activeFaq===index ? "active" : "")} key={faq.q}><button onClick={() => setActiveFaq(activeFaq===index ? null : index)}><span>{faq.q}</span><ChevronDown size={19} /></button>{activeFaq===index && <p>{faq.a}</p>}</div>)}</div></div></section>

      <section className="booking-section" id="book"><div className="section booking-inner"><div className="booking-copy"><div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> YOUR NEXT STEP STARTS HERE</div><h2>Let’s find the<br /><span>right way forward.</span></h2><p>Book an introductory conversation. Tell us what you’re building, what’s challenging, or what kind of talent you need. We’ll take it from there.</p><div className="booking-benefits"><div><Check size={16} /> No-pressure introduction</div><div><Check size={16} /> Discuss your goals and requirements</div><div><Check size={16} /> Explore candidate and service fit</div></div><div className="contact-direct"><Mail size={17} /><span>Prefer email?</span><a href="mailto:support@harpooninnovation.com">support@harpooninnovation.com</a></div></div><form className="booking-form" onSubmit={submitBooking}><div className="booking-form-head"><div><span>LET’S CONNECT</span><h3>Request an introductory call</h3></div><CalendarDays size={23} /></div><div className="form-grid"><label>Full name *<input required value={booking.name} onChange={e=>setBooking({...booking,name:e.target.value})} placeholder="Your name" /></label><label>Work email *<input required type="email" value={booking.email} onChange={e=>setBooking({...booking,email:e.target.value})} placeholder="you@company.com" /></label></div><label>Company / organization<input value={booking.company} onChange={e=>setBooking({...booking,company:e.target.value})} placeholder="Company name (optional)" /></label><label>What would you like to discuss? *<select value={booking.topic} onChange={e=>setBooking({...booking,topic:e.target.value})}><option>AI training & evaluation</option><option>Find a technical candidate</option><option>Software development support</option><option>Workflow & operations</option><option>General partnership</option><option>Something else</option></select></label><div className="form-grid"><label>Preferred date<input type="date" min={new Date().toISOString().split("T")[0]} value={booking.date} onChange={e=>setBooking({...booking,date:e.target.value})} /></label><label>Preferred time<select value={booking.time} onChange={e=>setBooking({...booking,time:e.target.value})}><option value="">Flexible</option><option>09:00–12:00</option><option>12:00–15:00</option><option>15:00–18:00</option><option>18:00–21:00</option></select></label></div><label>Tell us a little about your project<textarea rows={3} value={booking.details} onChange={e=>setBooking({...booking,details:e.target.value})} placeholder="Your goals, requirements, timeline..." /></label><button className="button button-primary booking-submit" type="submit" disabled={bookingSubmitting}>{bookingSubmitting ? "Sending request…" : "Request a call"} <ArrowUpRight size={17} /></button><p className="form-privacy">Your request will be emailed securely to our support team. This does not automatically reserve a calendar slot.</p>{notice && <p className="form-notice" role="status">{notice}</p>}</form></div></section>

      <section className="final-cta"><div><span>HAVE A PROJECT IN MIND?</span><h2>Let’s make the right connection.</h2></div><a href="#book" className="button button-white">Talk with our team <ArrowUpRight size={17} /></a></section>
      <footer className="footer"><div className="footer-main"><div className="footer-brand"><a className="brand brand-light" href="#top"><span className="brand-mark"><span /><span /><span /></span><span className="brand-name">HARPOON<span>INNOVATION</span></span></a><p>People, skills, and technical support for the AI era.</p></div><div className="footer-col"><span>EXPLORE</span><a href="#services">Services</a><a href="#team">Our people</a><a href="#approach">How it works</a><a href="#reviews">Reviews</a></div><div className="footer-col"><span>GET IN TOUCH</span><a href="#book">Book a call</a><a href="mailto:support@harpooninnovation.com">Email us</a><a href="#faq">FAQs</a><a href="/member/login">Member login</a><a href="/member/register">Register as a member</a></div><div className="footer-contact"><span>READY WHEN YOU ARE</span><a href="mailto:support@harpooninnovation.com">support@harpooninnovation.com <ArrowUpRight size={14} /></a><p>Remote-first · Working across time zones</p></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Harpoon Innovation LLC. All rights reserved.</span><span>Built on people. Powered by possibility.</span><a href="#top">Back to top ↑</a></div></footer>
    </main>
  );
}
