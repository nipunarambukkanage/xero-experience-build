import Image from "next/image";
import founders from "@/assets/images/founders.webp";
import engineering from "@/assets/projects/engineering.webp";
import Header, { Brand, whatsapp } from "./header";
import Calculator from "./calculator";
import ExperienceEffects from "./experience-effects";
import { projects, services, markets, posts } from "@/lib/content";

const original = "https://www.positionxero.com/";
const link = (path: string) => `${original}${path}`;

function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    code: "m9 8-5 4 5 4m6-8 5 4-5 4m-2-11-2 14",
    search: "M20 20l-5-5m2-6a7 7 0 1 1-14 0 7 7 0 0 1 14 0",
    spark: "m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
    box: "m3 7 9-5 9 5v10l-9 5-9-5zm0 0 9 5 9-5M12 12v10",
    arrow: "M4 20 20 4M5 4h15v15",
    target: "M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5m-5 0 9-9m-5 0h5v5",
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <path d={paths[name] || paths.spark} />
    </svg>
  );
}

export default function Experience() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <ExperienceEffects />
      <main id="main">
        <div className="immersive-story" id="demand">
          <section className="hero story-section" aria-label="Introduction">
            <div className="hero-frame">
              <div className="hero-inner story-copy">
                <h1>
                  Web design and SEO <span>for South African businesses</span>
                </h1>
                <p className="hero-description">
                  For South African service businesses: websites that turn visitors into enquiries,
                  and SEO that gets you found on Google and in AI answers. Ads for leads sooner.
                </p>
                <ul className="specialities">
                  <li>WEB DEVELOPMENT</li>
                  <li>SEARCH & AI VISIBILITY</li>
                  <li>LEAD SYSTEMS</li>
                </ul>
                <p className="hero-note">
                  Position zero is the answer above the answers: the snippet Google reads out, the
                  source ChatGPT names.
                </p>
                <a className="pill hero-cta" href={link("packages")}>
                  Your website built free: see the packages
                </a>
              </div>
              <div className="opening">
                <div className="opening-copy">
                  <span className="eyebrow">SPECIALISTS IN</span>
                  <p>
                    Web design
                    <br />
                    <span>and SEO.</span>
                  </p>
                  <div>Websites that bring in enquiries, and search work that gets you found.</div>
                  <a className="pill" href={link("packages")}>
                    See the packages
                  </a>
                </div>
                <a className="explore-cue mono" href="#introduction">
                  SCROLL TO EXPLORE
                </a>
                <aside className="news">
                  <span className="eyebrow">NEWS</span>
                  {[
                    [
                      "2026. 12. 16",
                      "Local SEO or national SEO: which does your business need?",
                      "local-or-national-seo",
                    ],
                    [
                      "2026. 12. 09",
                      "Does blogging still help SEO for a small business website?",
                      "does-blogging-help-seo",
                    ],
                    [
                      "2026. 12. 02",
                      "Paying for your website monthly: what to check before you sign",
                      "pay-monthly-website-south-africa",
                    ],
                  ].map(([date, title, path]) => (
                    <a key={path} href={link("blog/" + path)}>
                      <time dateTime={date.replaceAll(". ", "-")}>{date}</time>
                      {title}
                    </a>
                  ))}
                </aside>
              </div>
            </div>
            <div id="introduction" aria-hidden="true" />
          </section>
          <section id="demand-copy" className="demand-section story-section">
            <div className="demand-copy story-copy">
              <p>Right now, someone within 16 km of you is searching for exactly what you do.</p>
              <p>They’ll call whoever looks like the answer.</p>
              <p>
                Today that’s an ad, a map pin, and increasingly a sentence an AI wrote about your
                competitor.
              </p>
              <span className="eyebrow cyan-line">
                POSITION ZERO IS WHERE THAT DECISION GETS MADE
              </span>
            </div>
          </section>
          <div id="proof" className="projects-section">
            <div
              className="project-stage"
              role="region"
              aria-label="Selected projects"
              aria-roledescription="carousel"
            >
              <div className="project-bar">
                <a className="eyebrow work-label" href={link("work")}>
                  SELECTED WORK ↗
                </a>
                <div className="project-controls mono">
                  <button type="button" aria-label="Previous project">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M20 12H4m7-7-7 7 7 7" />
                    </svg>
                  </button>
                  <span role="status" aria-atomic="true">
                    <b>01</b> / {String(projects.length).padStart(2, "0")}
                  </span>
                  <button type="button" aria-label="Next project">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 12h16m-7-7 7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
              {projects.map((project, index) => (
                <section
                  className="project-step"
                  key={project.name}
                  data-project={index}
                  aria-label={project.name}
                  aria-roledescription="slide"
                >
                  <div className="project-inner">
                    <div className="project-copy story-copy">
                      <div className="project-outcome">
                        <h3>{project.outcome}</h3>
                        <span className="eyebrow">{project.category}</span>
                      </div>
                      <h2>
                        <a href={project.href}>{project.name}</a>
                      </h2>
                      <p>{project.description}</p>
                      <ul className="tags">
                        {project.tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    </div>
                    <a
                      href={project.href}
                      className="project-preview"
                      aria-label={`View ${project.name} project`}
                    >
                      <Image
                        src={project.image}
                        alt={`${project.name} website concept`}
                        placeholder="blur"
                        unoptimized
                      />
                    </a>
                  </div>
                </section>
              ))}
            </div>
          </div>
          <section id="position-zero" className="position-section story-section">
            <div className="position-content">
              <h2>POSITION ZERO</h2>
              <ol className="position-statements">
                <li>
                  <span>03</span>Every enquiry is tracked.
                </li>
                <li>
                  <span>02</span>Reports show cost per lead.
                </li>
                <li>
                  <span>01</span>We judge the work by enquiries.
                </li>
              </ol>
              <p>
                Position zero is the answer above the answers.
                <br />
                That’s where we put service businesses.
              </p>
            </div>
          </section>
          <Calculator />
          <section id="method" className="method-section story-section">
            <div className="method-content">
              <h2>THE FIRST 90 DAYS</h2>
              <div className="method-grid">
                {[
                  [
                    "01 / AUDIT",
                    "We pull your search visibility, your ad accounts and the places your enquiries leak. You keep the findings whether you hire us or not.",
                  ],
                  [
                    "02 / BUILD",
                    "Tracking, landing pages and campaigns live by week four. You approve every rand before it spends.",
                  ],
                  [
                    "03 / COMPOUND",
                    "Search and AI visibility build behind the site and keep adding up. Ads can bring leads in sooner while they do.",
                  ],
                ].map(([title, text]) => (
                  <div key={title}>
                    <span className="eyebrow">{title}</span>
                    <p>{text}</p>
                  </div>
                ))}
              </div>
              <p className="mono method-note">
                Written down before you sign. No twelve-month lock-in.
              </p>
            </div>
          </section>
          <section id="services" className="feature-section story-section">
            <div className="feature-frame">
              <div className="feature-copy story-copy">
                <span className="eyebrow accent-label">01 / WEB DEVELOPMENT</span>
                <h2>Websites built for leads</h2>
                <p>
                  Websites and landing pages we design and build in code: quick to load, clear in
                  the first screen, and set up so every call and form fill is tracked. No WordPress,
                  and no plugin stack to keep patched.
                </p>
                <span className="mono feature-note">
                  The page every lead lands on, and you own it.
                </span>
              </div>
              <div className="browser-illustration" aria-hidden="true">
                <div className="panel-title">
                  HAND-BUILT<small>EVERY CALL + FORM TRACKED</small>
                </div>
                <div className="panel-screen">
                  <Image src={engineering} alt="" placeholder="blur" unoptimized />
                  <div className="panel-phone">
                    <Image src={engineering} alt="" placeholder="blur" unoptimized />
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section className="feature-section seo-feature story-section">
            <div className="feature-frame">
              <div className="feature-copy story-copy">
                <span className="eyebrow accent-label">02 / AI + TRADITIONAL SEO</span>
                <h2>Search & AI visibility</h2>
                <p>
                  Search work for Google results, AI Overviews and the answers ChatGPT and
                  Perplexity give, so the people already searching for what you do can find your
                  site. Technical, on-page and content SEO plus AI-answer optimisation, because a
                  growing share of your buyers ask a model before they ever open a search box.
                </p>
                <span className="mono feature-note">
                  Position zero on Google. Named source in AI answers.
                </span>
              </div>
              <div className="search-illustration" aria-hidden="true">
                <div className="panel-title">
                  POSITION ZERO<small>NAMED SOURCE IN AI ANSWERS</small>
                </div>
                <div className="panel-results">
                  <div className="panel-query">
                    emergency plumber near me <span>⌕</span>
                  </div>
                  <div className="panel-answer">
                    <span>✦ AI OVERVIEW</span>
                    <strong>YOUR BUSINESS ↗</strong>
                    <i />
                    <i />
                    <i />
                  </div>
                  <small>MORE RESULTS</small>
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            </div>
          </section>
        </div>
        <section id="cognexa" className="cognexa-section">
          <div className="container reveal">
            <span className="eyebrow">WHERE OUR AI SEARCH WORK COMES FROM</span>
            <a
              className="cognexa-word"
              href="https://cognexa.co.za/"
              aria-label="Visit cognexa.co.za"
            >
              Cognexa <span>(↗)</span>
            </a>
            <div className="cognexa-bottom">
              <p>
                We build AI systems for a living. That’s our second company,{" "}
                <a href="https://cognexa.co.za/">cognexa.co.za</a>. It’s why optimising for AI
                search (ChatGPT, Perplexity, Google AI Overviews) ships with every engagement here
                instead of appearing as a line item.
              </p>
              <span className="eyebrow">
                AUTOMATION
                <br />
                AI SEARCH OPTIMISATION
                <br />
                CUSTOM AI BUILDS
              </span>
            </div>
          </div>
        </section>
        <div className="content-sections">
          <section id="founders" className="container standard-section">
            <div className="reveal">
              <span className="eyebrow orange">WHO YOU’RE WORKING WITH</span>
              <h2>Founder-led, with open-book reporting</h2>
              <dl className="stats-grid">
                {[
                  ["100%", "Open-book reporting on every rand"],
                  ["24h", "To reply to every enquiry"],
                  ["0", "Long-term contracts required"],
                  ["7 days", "To a live package site, once we have your details"],
                ].map(([value, text]) => (
                  <div key={value}>
                    <dt>{value}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
              <ul className="tags founder-tags">
                <li>MONTH-TO-MONTH</li>
                <li>NO LOCK-IN CONTRACTS</li>
                <li>FOUNDER-LED</li>
              </ul>
            </div>
            <div className="founder-grid reveal">
              <figure>
                <Image
                  src={founders}
                  alt="Illustration of co-founders Ronnie James Botes and Keegan Shane Haumann"
                  placeholder="blur"
                  unoptimized
                />
                <figcaption className="mono">
                  RONNIE JAMES BOTES & KEEGAN SHANE HAUMANN, CO-FOUNDERS
                </figcaption>
              </figure>
              <div>
                <p>
                  Position Xero is founder-led: Ronnie James Botes and Keegan Shane Haumann started
                  it and still run it. Before this, we worked inside an international company whose
                  whole business was what we do now: lead generation, web development and SEO.
                  Keegan came from full-stack development, Ronnie from web builds and SEO. We set
                  this agency up so you see everything: every rand, every lead, every report. Day to
                  day you work with the person who runs your service, and a founder stays close to
                  the account.
                </p>
                <p>
                  Our AI edge comes from our second company,{" "}
                  <a href="https://cognexa.co.za/">Cognexa</a>, where we build AI solutions for
                  businesses. That’s why optimising for AI search (ChatGPT, Perplexity, Google AI
                  Overviews) comes as standard here instead of as an add-on.
                </p>
                <aside className="audit-note">
                  <strong>Don’t take our word for it. Audit us.</strong> Run positionxero.com
                  through any SEO auditor (try <a href="https://www.seoptimer.com/">SEOptimer</a>)
                  right now. You’ll find the on-page work in top shape and a weak backlink grade.
                  The domain is young, and link authority is the one thing in SEO you can’t buy or
                  rush: it compounds with age, content and real citations. We publish that anyway,
                  because an agency that hides its weak spots would be the real red flag. Watch it
                  climb.
                </aside>
                <p>
                  Every step is written down before you sign:{" "}
                  <a href={link("how-we-work")}>here’s your first 90 days</a>.
                </p>
                <div className="button-row">
                  <a className="pill outline" href={link("about")}>
                    Our Full Story →
                  </a>
                  <a className="pill" href={link("contact")}>
                    Work With Us →
                  </a>
                </div>
              </div>
            </div>
          </section>
          <section className="container standard-section">
            <div className="reveal">
              <span className="eyebrow orange">THE PROBLEM</span>
              <h2>Where the leads go missing</h2>
            </div>
            <div className="cards three-cards">
              {[
                [
                  "“Website looks great but doesn’t convert”",
                  "A site can look beautiful, cost a lot and still bring in no leads. We build pages engineered to turn visitors into booked calls.",
                ],
                [
                  "“Invisible on Google and AI search”",
                  "If you’re not on page 1, or in ChatGPT and Perplexity answers, your competitors are. We change that with SEO built for how people search in 2026 and beyond, on Google and in AI tools.",
                ],
                [
                  "“Running ads but not getting leads”",
                  "Clicks without conversions mean bad targeting, bad copy or a broken funnel. We fix each one, from the ad to the landing page to the follow-up.",
                ],
              ].map(([title, text], i) => (
                <article className="card reveal" key={title}>
                  <span className="eyebrow orange">0{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </section>
          <section className="container standard-section">
            <div className="section-heading reveal">
              <span className="eyebrow orange">WHAT WE DO</span>
              <h2>The website and the search come first</h2>
              <p>
                Your leads land on your website and find it through search, so that’s where we
                start. Lead generation runs on both, and Google and Meta Ads add speed when you want
                leads sooner.
              </p>
            </div>
            <div className="cards three-cards service-cards">
              {services.map((service) => (
                <a className="card reveal" href={link(service.path)} key={service.title}>
                  <Icon name={service.icon} />
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <span className="card-link">{service.link} →</span>
                </a>
              ))}
            </div>
            <div className="button-row">
              <a className="pill" href={link("packages")}>
                See the packages →
              </a>
              <a className="pill outline" href={whatsapp}>
                WhatsApp us →
              </a>
            </div>
          </section>
          <section className="container standard-section">
            <div className="reveal">
              <span className="eyebrow orange">WHY POSITION XERO</span>
              <h2>Why businesses work with us</h2>
            </div>
            <div className="cards three-cards">
              {[
                [
                  "Measured in leads and revenue",
                  "We measure cost per lead, return on ad spend and revenue rather than impressions and reach, so every conversation starts with the numbers that affect your bottom line.",
                  "NO VANITY METRICS",
                ],
                [
                  "No lock-in contracts",
                  "Month-to-month agreements only. We earn your business every single month with results, and we never trap you in a 12-month retainer.",
                  "NO LOCK-IN",
                ],
                [
                  "Full transparency",
                  "You see every rand spent and every decision we make, in plain-English reports.",
                  "OPEN-BOOK REPORTING",
                ],
              ].map(([title, text, tag]) => (
                <article className="card reveal" key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <span className="eyebrow orange">{tag}</span>
                </article>
              ))}
            </div>
          </section>
          <section className="container standard-section">
            <div className="section-heading reveal">
              <span className="eyebrow orange">OUR PROCESS</span>
              <h2>Up and running in 3 steps</h2>
              <p>
                There’s no long onboarding. This is what happens between your first message and your
                site going live.
              </p>
            </div>
            <ol className="process-grid">
              {[
                [
                  "Say hello on WhatsApp",
                  "Tell us about your business and what you need. We point you to the package that fits, or price your brief if it’s bigger.",
                  "NO FORMS OR CALLS NEEDED. WE REPLY WITHIN 24 HOURS.",
                ],
                [
                  "Your plan, in writing",
                  "Pick a package, or for bigger work we write down what we’ll build, the price and the timeline before you sign.",
                  "NOTHING STARTS UNTIL YOU’VE SAID YES.",
                ],
                [
                  "Live, then looked after",
                  "We build it, put it live and keep looking after it, with the changes, posts and reports your package includes.",
                  "PACKAGE SITES GO LIVE WITHIN 7 DAYS OF GETTING YOUR DETAILS.",
                ],
              ].map(([title, text, note], i) => (
                <li className="reveal" key={title}>
                  <span className="process-number">0{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <span className="eyebrow">{note}</span>
                </li>
              ))}
            </ol>
          </section>
          <section className="container standard-section">
            <div className="section-heading reveal">
              <span className="eyebrow orange">INDUSTRIES</span>
              <h2>Industries we serve</h2>
              <p>The kinds of businesses we already build for, from the sites on our work page.</p>
            </div>
            <div className="industries-grid">
              {[
                "Service businesses & trades",
                "Healthcare practices",
                "Online stores",
                "Industrial & engineering",
              ].map((title, i) => (
                <a className="industry reveal" href={link("work")} key={title}>
                  <span className="eyebrow orange">0{i + 1}</span>
                  <h3>{title}</h3>
                  <span>↗</span>
                </a>
              ))}
            </div>
          </section>
          <section className="container standard-section">
            <div className="section-heading reveal">
              <span className="eyebrow orange">MARKETS</span>
              <h2>Where we work</h2>
              <p>
                We work with businesses across South Africa, and we’re based in Centurion.
                Everything happens online, over WhatsApp and video, so where you are in the country
                makes no difference. The pages below cover each area and service.
              </p>
            </div>
            <div className="cards three-cards market-cards">
              {markets.map(([title, text, label, path]) => (
                <a className="card reveal" key={title} href={link(path)}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <span className="card-link">{label} →</span>
                </a>
              ))}
            </div>
          </section>
          <section id="latest-insights" className="container standard-section">
            <div className="section-heading reveal">
              <span className="eyebrow orange">FROM THE BLOG</span>
              <h2>Latest posts</h2>
              <p>
                Plain answers to the questions businesses ask before they spend on a website or SEO.
              </p>
            </div>
            <div className="posts-grid">
              {posts.map((post) => (
                <a className="post-card reveal" key={post.title} href={link(post.path)}>
                  <div className="post-image">
                    <Image src={post.image} alt={post.alt} placeholder="blur" unoptimized />
                  </div>
                  <div className="post-body">
                    <span className="eyebrow orange">{post.category}</span>
                    <h3>{post.title}</h3>
                    <p>{post.description}</p>
                    <span className="card-link">{post.link} →</span>
                  </div>
                </a>
              ))}
            </div>
            <a className="pill outline" href={link("blog/")}>
              Read the blog →
            </a>
          </section>
        </div>
        <section className="outro">
          <div className="outro-orbit" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="outro-content reveal">
            <span className="eyebrow orange">YOUR NEXT CHAPTER STARTS HERE</span>
            <h2>
              Your free website,
              <br />
              built in code.
            </h2>
            <p>
              We build it free, then from <strong>$49.90</strong> a month to host it and look after
              it. No contract. Bigger projects are priced on your brief.
            </p>
            <a className="pill" href={link("packages")}>
              See the packages ↗
            </a>
            <p className="outro-phone">
              Or call <a href="tel:+27662412155">+27 66 241 2155</a>
            </p>
            <p className="outro-small">
              Just need a website? <a href={link("packages")}>See our packages</a>
            </p>
            <span className="eyebrow">CENTURION, GAUTENG · WE REPLY WITHIN 24 HOURS</span>
          </div>
        </section>
      </main>
      <footer>
        <div className="container">
          <div className="footer-top">
            <a href="/experience" aria-label="Back to top">
              <Brand />
            </a>
            <div className="footer-main-links">
              {[
                ["Home", ""],
                ["Packages", "packages"],
                ["Blog", "blog/"],
                ["Work", "work"],
                ["SEO Packages", "seo"],
                ["About", "about"],
                ["Cognexa", "cognexa"],
                ["Contact", "contact"],
                ["How We Work", "how-we-work"],
                ["FAQ", "faq"],
              ].map(([label, path]) => (
                <a key={label} href={link(path)}>
                  {label}
                </a>
              ))}
            </div>
          </div>
          <div className="footer-columns">
            <div>
              <span className="eyebrow">MARKETS</span>
              {[
                ["Web Design South Africa", "web-design-south-africa"],
                ["Web Design Pretoria", "web-design-pretoria"],
                ["SEO South Africa", "seo-south-africa"],
                ["Web Design Johannesburg", "web-design-johannesburg"],
              ].map(([label, path]) => (
                <a key={label} href={link(path)}>
                  {label}
                </a>
              ))}
            </div>
            <div>
              <span className="eyebrow">LINKS</span>
              <a href={link("blog/")}>Blog</a>
              <a href={link("web-design-prices-south-africa")}>Web Design Prices</a>
              <a href="https://www.instagram.com/positionxero">Instagram</a>
              <a href="https://www.facebook.com/profile.php?id=61596318826336">Facebook</a>
              <a href="https://www.tiktok.com/@positionxero">TikTok</a>
              <a href="https://www.linkedin.com/company/position-xero/">LinkedIn</a>
              <a href="https://www.sortlist.com/agency/position-xero">Sortlist</a>
            </div>
            <div>
              <span className="eyebrow">LET’S TALK</span>
              <a href="tel:+27662412155">+27 66 241 2155</a>
              <a href={link("contact")}>Contact us ↗</a>
              <a href={link("privacy")}>Privacy Policy</a>
              <a href={link("terms")}>Terms</a>
            </div>
          </div>
          <div className="footer-bottom mono">
            <span>© 2026 POSITION XERO · CENTURION, GAUTENG, SOUTH AFRICA</span>
            <a href="#main">BACK TO TOP ↑</a>
          </div>
          <p className="recreation-credit">
            Independent interview recreation by Nipuna Rambukkanage.{" "}
          </p>
        </div>
      </footer>
    </>
  );
}
