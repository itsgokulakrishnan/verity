import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BookOpenText, Building2, ChevronRight, CircleCheck,
  Eye, FileCheck2, Globe2, Info, LockKeyhole, MessageSquareText, Scale,
  Search, ShieldCheck, Star, X
} from 'lucide-react';
import { Footer, Header } from '../components/Layout';
import './about-us.css';
import '../india.css';

const knownRoutes = [
  '/', '/businesses', '/categories', '/search', '/compare', '/check-website', '/trust',
  '/write-a-review', '/login', '/signup', '/forgot-password', '/reset-password',
  '/explore', '/for-businesses', '/about', '/help', '/how-it-works', '/terms', '/privacy'
];

const principles = [
  {
    label: 'Independence',
    Icon: Scale,
    text: 'Customer experiences should not be hidden for payment. That is VERITY’s stated policy, not a claim that automated moderation is already in place.'
  },
  {
    label: 'Transparency',
    Icon: Eye,
    text: 'Make it clear what a label means, what is known, and what information is missing.'
  },
  {
    label: 'Fairness',
    Icon: CircleCheck,
    text: 'Give positive and critical accounts room in the same public record, with each voice clearly attributed.'
  },
  {
    label: 'Privacy',
    Icon: LockKeyhole,
    text: 'Keep personal and purchase documents out of public reviews. Evidence uploads are not connected in this preview.'
  },
  {
    label: 'Accountability',
    Icon: ShieldCheck,
    text: 'Be honest about the product’s limits. Review reporting and moderation workflows are still unavailable here.'
  }
];

const differences = [
  {
    label: 'Evidence-supported reviews',
    Icon: FileCheck2,
    copy: 'Supporting evidence can add context to a customer relationship; it cannot certify every claim. Evidence upload and verification are not connected in this preview.'
  },
  {
    label: 'Meaningful customer insights',
    Icon: MessageSquareText,
    copy: 'Pair a rating with the review count and the customer’s own account. Sample strengths and concerns are illustrative, not live analysis.'
  },
  {
    label: 'Independent discovery',
    Icon: Search,
    copy: 'Find and compare business experiences in one place. The directory shown in this preview uses fictional sample businesses.'
  },
  {
    label: 'Experiences that evolve',
    Icon: BookOpenText,
    copy: 'Follow-ups can show how an experience changes. Review updates and resolution history are not connected in this build.'
  }
];

export default function AboutUsPage() {
  const navigate = useNavigate();
  const futureDialog = useRef<HTMLDialogElement>(null);
  const [futurePath, setFuturePath] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  function open(path: string) {
    if (knownRoutes.some(route => path === route || path.startsWith(`${route}?`) || path.startsWith(`${route}/`))) {
      navigate(path);
      return;
    }
    setFuturePath(path);
    futureDialog.current?.showModal();
  }

  return <div className="verity-home au-page" lang="en-IN">
    <a className="v-skip" href="#au-main">Skip to content</a>
    <Header onOpen={open}/>
    <main id="au-main">
      <section className="au-hero">
        <div className="v-container au-hero-grid">
          <div className="au-hero-copy">
            <nav className="au-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={13}/><span aria-current="page">About VERITY</span></nav>
            <p className="v-eyebrow"><span/>ABOUT VERITY</p>
            <h1>Building a more informed world.</h1>
            <p className="au-lede">Choosing a business often means piecing together ratings, recommendations and scattered reviews. VERITY is being built to make customer experiences easier to find and understand—so people can decide with more context.</p>
            <span className="au-purpose-note"><Info size={15}/>A clearer view, not a decision made for you.</span>
          </div>
          <figure className="au-story-visual" aria-labelledby="au-visual-caption">
            <div className="au-visual-top"><span>THE WHOLE EXPERIENCE</span><span>CONTEXT, NOT A VERDICT</span></div>
            <div className="au-visual-paper">
              <span className="au-paper-label">A CUSTOMER EXPERIENCE</span>
              <h2>One rating can’t tell the whole story.</h2>
              <p>What happened, when it happened, and what someone else should know all matter.</p>
              <div className="au-paper-rule"><span/><span/><span/></div>
              <div className="au-paper-foot"><span><Star size={15}/>A rating</span><span><MessageSquareText size={15}/>An account</span><span><FileCheck2 size={15}/>Evidence, if available</span></div>
            </div>
            <figcaption id="au-visual-caption">Designed to bring useful context together without turning a review into a guarantee.</figcaption>
            <div className="au-orbit au-orbit-one" aria-hidden="true"/>
            <div className="au-orbit au-orbit-two" aria-hidden="true"/>
          </figure>
        </div>
      </section>

      <section className="v-container au-story" aria-labelledby="au-story-title">
        <div className="au-section-label"><span>01</span><p>OUR STORY</p></div>
        <div className="au-story-content">
          <h2 id="au-story-title">The decision is yours. Finding the context should be easier.</h2>
          <div className="au-story-copy">
            <p>Consumers see polished claims in one place and personal accounts scattered across many others. Reviews can be difficult to compare, and a star rating rarely explains what happened or how a business responded.</p>
            <p>VERITY exists to make those experiences easier to discover and read. Our aim is to give people a clearer view—not to tell them what to buy or which business to trust.</p>
          </div>
        </div>
      </section>

      <section className="au-mission-vision" aria-label="Our mission and vision">
        <div className="v-container au-mv-grid">
          <article className="au-mission">
            <span className="au-section-overline"><span>02</span> OUR MISSION</span>
            <h2>Make reliable customer experiences accessible to everyone.</h2>
            <p>Help people find the detail behind a decision, understand what is supported, and share their own experience with care.</p>
          </article>
          <article className="au-vision">
            <span className="au-section-overline"><span>03</span> OUR VISION</span>
            <h2>Build an independent platform where transparency helps consumers and businesses make better decisions.</h2>
            <p>Consumers deserve useful context. Businesses deserve a fair public record. Both benefit when experiences are clear and honestly presented.</p>
          </article>
        </div>
      </section>

      <section className="v-container au-difference" aria-labelledby="au-difference-title">
        <div className="au-section-heading">
          <div><span className="au-section-overline"><span>04</span> WHAT MAKES VERITY DIFFERENT</span><h2 id="au-difference-title">A customer experience has more than one signal.</h2></div>
          <p>These are the principles shaping the product. Some related workflows are still being built.</p>
        </div>
        <div className="au-difference-grid">
          {differences.map(({ label, Icon, copy }, index) => <article key={label}>
            <div className="au-difference-top"><span>0{index + 1}</span><Icon size={19}/></div>
            <h3>{label}</h3>
            <p>{copy}</p>
            <small>PRODUCT DIRECTION</small>
          </article>)}
        </div>
      </section>

      <section className="au-principles" aria-labelledby="au-principles-title">
        <div className="v-container au-principles-grid">
          <div className="au-principles-intro">
            <span className="au-section-overline"><span>05</span> OUR PRINCIPLES</span>
            <h2 id="au-principles-title">How we want to earn trust.</h2>
            <p>These principles set expectations for the platform and help us be clear about what is—and is not—available today.</p>
            <Link to="/trust" className="au-text-link">Visit the Trust Centre<ArrowRight size={15}/></Link>
          </div>
          <div className="au-principles-list">
            {principles.map(({ label, Icon, text }) => <article key={label}>
              <span className="au-principle-icon"><Icon size={17}/></span>
              <h3>{label}</h3>
              <p>{text}</p>
            </article>)}
          </div>
        </div>
      </section>

      <section className="v-container au-india" aria-labelledby="au-india-title">
        <div className="au-india-copy">
          <span className="au-section-overline"><span>06</span> BUILT FOR INDIA</span>
          <h2 id="au-india-title">India’s choices are as varied as its people.</h2>
          <p>As digital commerce grows, a purchase might happen on a marketplace, a brand’s own website, or at a neighbourhood business. People need clear, useful customer context across those different journeys—not another layer of marketing language.</p>
          <p>VERITY is shaped around everyday decisions in India. The current experience is English-first; making information accessible across languages and communities remains important work ahead.</p>
        </div>
        <div className="au-india-paths" aria-label="Different ways people shop in India">
          <div><span><Globe2 size={18}/></span><b>Online marketplace</b><small>Compare experiences across sellers</small></div>
          <div><span><Building2 size={18}/></span><b>Direct business</b><small>Understand service beyond a sales page</small></div>
          <div><span><Search size={18}/></span><b>Local discovery</b><small>Find context for nearby choices</small></div>
          <p><Info size={14}/>Examples describe the range of journeys, not live listings or coverage.</p>
        </div>
      </section>

      <section className="au-final">
        <div className="v-container au-final-inner">
          <div><span className="au-section-overline">YOUR NEXT STEP</span><h2>Better decisions begin with better context.</h2><p>Explore business experiences or share what you learned along the way.</p></div>
          <div className="au-final-actions">
            <Link className="v-button" to="/businesses">Explore VERITY<ArrowRight size={16}/></Link>
            <Link className="au-final-secondary" to="/write-a-review">Share Your Experience<ArrowRight size={15}/></Link>
          </div>
        </div>
      </section>
    </main>
    <Footer onOpen={open}/>
    <dialog ref={futureDialog} className="v-dialog" aria-labelledby="au-future-title"><button type="button" className="v-icon-button v-dialog-close" aria-label="Close notice" onClick={()=>futureDialog.current?.close()}><X/></button><p className="v-eyebrow">NOT AVAILABLE IN THIS PREVIEW</p><h2 id="au-future-title">This destination is coming later</h2><p>No information has been submitted.</p><p className="v-route"><small>Prepared destination</small><code>{futurePath}</code></p><button type="button" className="v-button" onClick={()=>futureDialog.current?.close()}>Back to About VERITY</button></dialog>
  </div>;
}
