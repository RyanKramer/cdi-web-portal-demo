/* Constructive Dialogue Institute — Interactive Prototype Logic */
(function () {
  'use strict';

  // --- Telemetry (Simulated GA4 & HubSpot event logger) ---
  const telemetryEvents = [];
  function trackEvent(source, name, payload) {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    telemetryEvents.unshift({ time, source, name, payload });
    const countEl = document.getElementById('telemetry-count');
    if (countEl) countEl.textContent = String(telemetryEvents.length);
    const logEl = document.getElementById('telemetry-log');
    if (logEl) {
      logEl.innerHTML = telemetryEvents.slice(0, 15).map(e =>
        '<div class="telemetry-line">[' + e.time + '] <strong style="color:#FFD97D;">' + e.source + '</strong> ' +
        e.name + ' <span style="color:#8EA4C8;">' + JSON.stringify(e.payload || {}) + '</span></div>'
      ).join('');
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('is-visible'), 3200);
  }

  // --- View Navigation ---
  function switchView(viewName) {
    document.querySelectorAll('.view-section').forEach(s => s.classList.remove('is-active'));
    const target = document.getElementById('view-' + viewName);
    if (target) target.classList.add('is-active');

    document.querySelectorAll('.nav-tab').forEach(btn => {
      const active = btn.dataset.nav === viewName;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    const nav = document.getElementById('main-nav');
    const menuBtn = document.getElementById('mobile-menu-btn');
    if (nav && nav.classList.contains('is-open')) {
      nav.classList.remove('is-open');
      if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu'; }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    trackEvent('GA4', 'page_view', { virtual_section: viewName });
  }

  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', (e) => {
      const v = el.dataset.nav;
      if (v) {
        e.preventDefault();
        switchView(v);
      }
    });
  });

  // Mobile Menu
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');
  if (mobileBtn && mainNav) {
    mobileBtn.addEventListener('click', () => {
      const open = mainNav.classList.toggle('is-open');
      mobileBtn.setAttribute('aria-expanded', String(open));
      mobileBtn.textContent = open ? 'Close' : 'Menu';
    });
  }

  // --- Accessibility Controls ---
  const a11yDrawer = document.getElementById('a11y-drawer');
  const a11yToggle = document.getElementById('a11y-toggle');
  const a11yClose = document.getElementById('a11y-close');

  function setA11yOpen(open) {
    a11yDrawer.classList.toggle('is-open', open);
    a11yToggle.setAttribute('aria-expanded', String(open));
    a11yToggle.classList.toggle('active', open);
  }
  a11yToggle.addEventListener('click', () => setA11yOpen(!a11yDrawer.classList.contains('is-open')));
  a11yClose.addEventListener('click', () => setA11yOpen(false));

  document.querySelectorAll('.a11y-size').forEach(btn => {
    btn.addEventListener('click', () => {
      document.documentElement.dataset.textSize = btn.dataset.size;
      trackEvent('A11Y', 'text_size_change', { size: btn.dataset.size });
      showToast('Text size updated to ' + btn.textContent);
    });
  });
  document.getElementById('a11y-contrast').addEventListener('change', (e) => {
    document.documentElement.dataset.contrast = e.target.checked ? 'high' : 'normal';
    trackEvent('A11Y', 'high_contrast_toggle', { enabled: e.target.checked });
  });
  document.getElementById('a11y-dyslexia').addEventListener('change', (e) => {
    document.documentElement.dataset.dyslexia = e.target.checked ? 'true' : 'false';
    trackEvent('A11Y', 'dyslexia_spacing_toggle', { enabled: e.target.checked });
  });
  document.getElementById('a11y-motion').addEventListener('change', (e) => {
    document.documentElement.dataset.motion = e.target.checked ? 'reduced' : 'normal';
    trackEvent('A11Y', 'reduce_motion_toggle', { enabled: e.target.checked });
  });
  document.getElementById('a11y-reset').addEventListener('click', () => {
    document.documentElement.dataset.textSize = 'normal';
    document.documentElement.dataset.contrast = 'normal';
    document.documentElement.dataset.dyslexia = 'false';
    document.documentElement.dataset.motion = 'normal';
    document.getElementById('a11y-contrast').checked = false;
    document.getElementById('a11y-dyslexia').checked = false;
    document.getElementById('a11y-motion').checked = false;
    showToast('Accessibility settings reset');
  });

  // --- Audience Pathway Widget ---
  const audiences = {
    'higher-ed': {
      title: 'Higher Education Presidents, Provosts & Student Affairs',
      desc: 'Build a multi-year campus culture of constructive dialogue and free expression across orientation, general education, and residential life.',
      bullets: [
        'Perspectives Campus Package: scalable 6-module blended learning validated by 3 RCTs',
        'Senior Leadership Programs & Strategic Advisory for institutional alignment',
        'Campus Speaker Event Playbook to turn high-stakes events into civic learning'
      ],
      ctaLabel: 'Request Campus Package Consultation',
      ctaAudience: 'Higher Education',
      ctaProgram: 'Perspectives Campus Package'
    },
    'faculty': {
      title: 'Faculty, Academic Advisors & Student Life Staff',
      desc: 'Embed evidence-based dialogue exercises directly into syllabi, first-year seminars, and student leadership cohorts.',
      bullets: [
        'Ready-to-adopt Canvas & Blackboard modules with peer-to-peer discussion guides',
        'Live Programs for Faculty & Staff (public cohorts and custom campus workshops)',
        'Practical Guide to Designing Dialogues that are engaging and psychologically safe'
      ],
      ctaLabel: 'Explore Faculty Live Programs',
      ctaAudience: 'Higher Education',
      ctaProgram: 'Live Programs for Faculty & Staff'
    },
    'high-school': {
      title: 'High School Leaders, Principals & Educators',
      desc: 'Equip high school students with civic inquiry and respectful disagreement skills before graduation.',
      bullets: [
        'Age-adapted Perspectives modules for humanities, civics, and advisory blocks',
        'Educator facilitation training and parent/board communication templates',
        'Evidence-backed alignment with social-emotional and civic readiness standards'
      ],
      ctaLabel: 'Connect with High School Partnerships',
      ctaAudience: 'High School / K-12',
      ctaProgram: 'High School / Workplace Suite'
    },
    'workplace': {
      title: 'Workplace Leaders, HR & Civic Organizations',
      desc: 'Strengthen team collaboration, psychological safety, and decision-making across diverse viewpoints.',
      bullets: [
        'Structured dialogue workshops for executive teams and people managers',
        'Self-paced behavioral science modules tailored to organizational culture',
        'Actionable facilitation frameworks for navigating polarizing moments at work'
      ],
      ctaLabel: 'Inquire About Workplace Programs',
      ctaAudience: 'Workplace / Civic Org',
      ctaProgram: 'High School / Workplace Suite'
    },
    'partner': {
      title: 'Existing Institutional Partners & Facilitators',
      desc: 'Log in to access your program toolkits, LMS integration guides, campus communications kits, and live cohort completion dashboards.',
      bullets: [
        'Role-gated Perspectives curriculum packs & implementation checklists',
        'Cohort module completion tracking & CSV reporting for institutional assessment',
        'Direct entry point to the Perspectives learning platform'
      ],
      ctaLabel: 'Open Partner Portal Now',
      openPortal: true
    }
  };

  function renderPathway(key) {
    const data = audiences[key] || audiences['higher-ed'];
    const out = document.getElementById('pathway-output');
    out.innerHTML =
      '<h3>' + data.title + '</h3>' +
      '<p>' + data.desc + '</p>' +
      '<ul class="pathway-bullets">' + data.bullets.map(b => '<li>' + b + '</li>').join('') + '</ul>' +
      '<div class="pathway-footer">' +
        '<button type="button" class="btn btn-primary btn-sm" id="pathway-cta-btn">' + data.ctaLabel + '</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="pathway-res-btn">View Relevant Research →</button>' +
      '</div>';

    document.getElementById('pathway-cta-btn').addEventListener('click', () => {
      if (data.openPortal) {
        switchView('portal');
      } else {
        jumpToInquiry(data.ctaAudience, data.ctaProgram);
      }
    });
    document.getElementById('pathway-res-btn').addEventListener('click', () => switchView('research'));
  }

  document.querySelectorAll('.pathway-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.pathway-pill').forEach(p => {
        p.classList.remove('is-active');
        p.setAttribute('aria-selected', 'false');
      });
      pill.classList.add('is-active');
      pill.setAttribute('aria-selected', 'true');
      renderPathway(pill.dataset.audience);
      trackEvent('GA4', 'audience_pathway_select', { audience: pill.dataset.audience });
    });
  });
  renderPathway('higher-ed');

  // --- Programs & Solutions Matrix ---
  const programs = [
    {
      id: 'perspectives',
      cat: 'online',
      badge: 'Flagship Online Learning',
      badgeClass: 'badge-crimson',
      title: 'Perspectives Blended Learning',
      desc: 'Self-paced online lessons paired with structured peer-to-peer exercises. Grounded in behavioral science and validated across 3 randomized controlled trials.',
      format: '6 Modules · 2.5 Hours',
      audience: 'Students & Campus-Wide',
      inquiryProgram: 'Perspectives Campus Package',
      inquiryAudience: 'Higher Education'
    },
    {
      id: 'faculty-live',
      cat: 'live',
      badge: 'Live Facilitated Program',
      badgeClass: 'badge-indigo',
      title: 'Live Programs for Faculty & Staff',
      desc: 'Interactive workshops and public cohorts that equip educators and student affairs staff to model inquiry and facilitate difficult classroom conversations.',
      format: 'Virtual or On-Campus',
      audience: 'Faculty & Staff',
      inquiryProgram: 'Live Programs for Faculty & Staff',
      inquiryAudience: 'Higher Education'
    },
    {
      id: 'student-leaders',
      cat: 'live',
      badge: 'Live Facilitated Program',
      badgeClass: 'badge-indigo',
      title: 'Live Programs for Student Leaders',
      desc: 'Hands-on training for RAs, orientation leaders, and student government representatives to bridge campus divides and lead constructive peer dialogues.',
      format: 'Cohort Workshops',
      audience: 'Student Leaders & RAs',
      inquiryProgram: 'Live Programs for Student Leaders',
      inquiryAudience: 'Higher Education'
    },
    {
      id: 'senior-leadership',
      cat: 'leadership',
      badge: 'Leadership Development',
      badgeClass: 'badge-ochre',
      title: 'Senior Leadership Programs',
      desc: 'Executive-level cohorts and briefings designed for university presidents, provosts, deans, and cabinet leaders navigating campus speech and institutional trust.',
      format: 'Executive Cohorts',
      audience: 'Presidents & Provosts',
      inquiryProgram: 'Senior Leadership Programs',
      inquiryAudience: 'Higher Education'
    },
    {
      id: 'advisory',
      cat: 'advisory',
      badge: 'Strategic Advisory',
      badgeClass: 'badge-sage',
      title: 'Strategic Advisory Services',
      desc: 'Multi-year institutional consulting to assess campus climate, align dialogue initiatives across divisions, and measure longitudinal impact.',
      format: 'Custom Engagement',
      audience: 'Campus Leadership',
      inquiryProgram: 'Strategic Advisory Services',
      inquiryAudience: 'Higher Education'
    },
    {
      id: 'k12-workplace',
      cat: 'k12-workplace',
      badge: 'High Schools & Workplaces',
      badgeClass: 'badge-crimson',
      title: 'High School & Workplace Suites',
      desc: 'Adapted Perspectives curricula and facilitated workshops tailored to secondary school educators, district leaders, and mission-driven workplace teams.',
      format: 'Blended & Live',
      audience: 'High Schools & Orgs',
      inquiryProgram: 'High School / Workplace Suite',
      inquiryAudience: 'High School / K-12'
    }
  ];

  function renderPrograms(cat) {
    const grid = document.getElementById('program-grid');
    const items = cat === 'all' ? programs : programs.filter(p => p.cat === cat);
    grid.innerHTML = items.map(p =>
      '<article class="card">' +
        '<div class="card-meta"><span class="badge ' + p.badgeClass + '">' + p.badge + '</span></div>' +
        '<h3>' + p.title + '</h3>' +
        '<p>' + p.desc + '</p>' +
        '<div class="card-specs">' +
          '<div><strong>Format</strong>' + p.format + '</div>' +
          '<div><strong>Primary Audience</strong>' + p.audience + '</div>' +
        '</div>' +
        '<div class="card-actions">' +
          '<button type="button" class="btn btn-primary btn-sm prog-inquire" data-prog="' + p.inquiryProgram + '" data-aud="' + p.inquiryAudience + '">Request Info</button>' +
          '<button type="button" class="btn btn-ghost btn-sm prog-portal">Preview Toolkit →</button>' +
        '</div>' +
      '</article>'
    ).join('');

    grid.querySelectorAll('.prog-inquire').forEach(btn => {
      btn.addEventListener('click', () => jumpToInquiry(btn.dataset.aud, btn.dataset.prog));
    });
    grid.querySelectorAll('.prog-portal').forEach(btn => {
      btn.addEventListener('click', () => switchView('portal'));
    });
  }

  document.querySelectorAll('#program-filters .filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#program-filters .filter-chip').forEach(c => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      renderPrograms(chip.dataset.cat);
      trackEvent('GA4', 'program_filter', { category: chip.dataset.cat });
    });
  });
  renderPrograms('all');

  function jumpToInquiry(audienceVal, programVal) {
    switchView('home');
    if (audienceVal) document.getElementById('inq-audience').value = audienceVal;
    if (programVal) document.getElementById('inq-interest').value = programVal;
    setTimeout(() => {
      const sec = document.getElementById('inquiry-section');
      if (sec) sec.scrollIntoView({ behavior: 'smooth' });
      document.getElementById('inq-name').focus();
    }, 80);
    trackEvent('GA4', 'cta_click_partnership', { audience: audienceVal, program: programVal });
  }

  document.getElementById('header-partner-cta').addEventListener('click', () => jumpToInquiry('Higher Education', 'Perspectives Campus Package'));
  document.getElementById('hero-inquire-btn').addEventListener('click', () => jumpToInquiry('Higher Education', 'Perspectives Campus Package'));
  document.getElementById('evidence-cta').addEventListener('click', () => jumpToInquiry('Higher Education', 'Strategic Advisory Services'));
  document.getElementById('press-inquiry-btn').addEventListener('click', () => jumpToInquiry('Press / Media', 'Strategic Advisory Services'));

  // --- HubSpot Form Submission ---
  document.getElementById('hubspot-inquiry-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('inq-name').value.trim();
    const email = document.getElementById('inq-email').value.trim();
    const org = document.getElementById('inq-org').value.trim();
    const audience = document.getElementById('inq-audience').value;
    const interest = document.getElementById('inq-interest').value;
    const fb = document.getElementById('inquiry-feedback');

    if (!name || !email || !email.includes('@') || !org) {
      fb.style.color = 'var(--crimson)';
      fb.textContent = 'Please complete your name, valid institutional email, and organization.';
      return;
    }

    fb.style.color = 'var(--sage)';
    fb.textContent = 'Thank you, ' + name + '. Your inquiry for ' + org + ' has been routed to CDI\'s ' + audience + ' Partnerships pipeline (HubSpot demo confirmation).';
    trackEvent('HubSpot', 'partnership_inquiry_submit', { audience, interest, org });
    trackEvent('GA4', 'generate_lead', { lead_segment: audience, program: interest });
    showToast('Partnership inquiry routed to HubSpot CRM');
  });

  // --- Research & Publications Library ---
  const publications = [
    {
      title: 'Why Dialogue Skills Matter More Than Ever for Career Readiness',
      authors: 'Sam Moulton, PhD',
      date: 'April 17, 2026',
      topic: 'Career Readiness',
      format: 'Research Brief',
      summary: 'Employers consistently rank communication and teamwork among top hiring criteria—yet graduates increasingly struggle to navigate disagreement in diverse teams. This brief examines how structured dialogue training directly strengthens workplace readiness.',
      takeaways: [
        'Connects constructive disagreement skills to employer-reported team effectiveness.',
        'Shows how campuses integrate Perspectives into career services and capstone courses.'
      ]
    },
    {
      title: 'Can AI Teach Dialogue Skills to College Students?',
      authors: 'Ryan Carlson, PhD',
      date: 'March 25, 2026',
      topic: 'AI & Dialogue',
      format: 'White Paper',
      summary: 'New CDI white paper evaluating how generative AI tools can support—and complicate—dialogue skill development in higher education, with empirical recommendations for faculty and campus leaders.',
      takeaways: [
        'Identifies where AI role-play aids practice versus where peer-to-peer human dialogue remains irreplaceable.',
        'Provides institutional guardrails for responsible classroom adoption.'
      ]
    },
    {
      title: 'Engaging Students Across Difference: A Practical Guide to Designing Dialogues',
      authors: 'Mary Aviles, Mylien Duong, PhD',
      date: 'November 14, 2025',
      topic: 'Campus Events',
      format: 'Playbook',
      summary: 'A practitioner-focused guide for faculty and student affairs teams on structuring campus dialogue sessions that are intellectually rigorous, engaging, and psychologically safe.',
      takeaways: [
        'Step-by-step facilitation protocols for small- and large-group campus sessions.',
        'Includes framing norms, debrief prompts, and pre/post reflection tools.'
      ]
    },
    {
      title: 'Colleges and Universities as Public Forums: A Playbook for Designing Impactful Campus Speaker Events',
      authors: 'Jake Fay, Ed.D, Kaleigh Mrowka, PhD, Mary Aviles, Mylien Duong, PhD',
      date: 'October 20, 2025',
      topic: 'Campus Events',
      format: 'Playbook',
      summary: 'A blueprint for university presidents, provosts, and campus programmers on transforming high-visibility speaker events into durable opportunities for civic learning and community resilience.',
      takeaways: [
        'Pre-event framing, moderator preparation, and post-event dialogue integration.',
        'Case models from partner institutions navigating contentious national topics.'
      ]
    },
    {
      title: 'Moral Reframing Accuracy Is Enhanced Through an Educational Intervention: Evidence from the Perspectives Program',
      authors: 'Dylan Selterman et al.',
      date: '2024',
      topic: 'Perspectives RCT',
      format: 'Peer-Reviewed Study',
      summary: 'Randomized controlled trial evidence demonstrating that students completing Perspectives show significant gains in accurately understanding and articulating moral perspectives different from their own.',
      takeaways: [
        'Gold-standard RCT design across collegiate student cohorts.',
        'Validates behavioral science foundations of CDI\'s 6-module Perspectives curriculum.'
      ]
    },
    {
      title: 'Scaling Constructive Dialogue Across Higher Education: Multi-Campus Implementation Insights',
      authors: 'CDI Research & Partnerships Team',
      date: '2026',
      topic: 'Higher Ed',
      format: 'Research Brief',
      summary: 'Lessons learned from partnering with more than 150 colleges and universities to embed dialogue skills across orientation, general education, and residential life.',
      takeaways: [
        'Compares single-course adoption vs. institution-wide Campus Package outcomes.',
        'Highlights administrative champions and faculty incentive models that sustain participation.'
      ]
    }
  ];

  function renderResearch() {
    const q = document.getElementById('res-search').value.trim().toLowerCase();
    const topic = document.getElementById('res-topic').value;
    const format = document.getElementById('res-format').value;

    const filtered = publications.filter(p => {
      const matchQ = !q || (p.title + ' ' + p.authors + ' ' + p.summary + ' ' + p.topic).toLowerCase().includes(q);
      const matchT = topic === 'all' || p.topic === topic;
      const matchF = format === 'all' || p.format === format;
      return matchQ && matchT && matchF;
    });

    document.getElementById('research-count').textContent = filtered.length + ' Publication' + (filtered.length === 1 ? '' : 's');
    const grid = document.getElementById('research-grid');

    if (filtered.length === 0) {
      grid.innerHTML = '<div class="card" style="grid-column:1/-1;text-align:center;"><p>No publications match those filters. Try clearing your search query.</p></div>';
      return;
    }

    grid.innerHTML = filtered.map((p, idx) =>
      '<article class="card">' +
        '<div class="card-meta">' +
          '<span class="badge badge-indigo">' + p.format + '</span>' +
          '<span class="badge badge-ochre">' + p.topic + '</span>' +
        '</div>' +
        '<h3>' + p.title + '</h3>' +
        '<div style="font-size:0.8rem;color:var(--ink-soft);font-weight:600;">' + p.authors + ' · ' + p.date + '</div>' +
        '<p>' + p.summary + '</p>' +
        '<div class="card-actions">' +
          '<button type="button" class="btn btn-outline btn-sm read-pub-btn" data-idx="' + publications.indexOf(p) + '">Read Summary &amp; Cite</button>' +
        '</div>' +
      '</article>'
    ).join('');

    grid.querySelectorAll('.read-pub-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const pub = publications[Number(btn.dataset.idx)];
        openDetailModal(
          pub.format + ' · ' + pub.topic,
          pub.title,
          '<p><strong>Authors:</strong> ' + pub.authors + ' (' + pub.date + ')</p>' +
          '<p>' + pub.summary + '</p>' +
          '<h4 style="margin-top:14px;">Key Findings</h4>' +
          '<ul>' + pub.takeaways.map(t => '<li>' + t + '</li>').join('') + '</ul>' +
          '<div style="margin-top:14px;padding:12px;background:var(--surface-subtle);border-radius:6px;border:1px solid var(--border);font-size:0.82rem;">' +
            '<strong>Suggested Citation:</strong> ' + pub.authors + ' (' + pub.date + '). <em>' + pub.title + '</em>. Constructive Dialogue Institute.' +
          '</div>'
        );
        trackEvent('GA4', 'research_summary_open', { title: pub.title });
      });
    });
  }

  ['res-search', 'res-topic', 'res-format'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderResearch);
    document.getElementById(id).addEventListener('change', renderResearch);
  });
  renderResearch();

  // --- Press & Media Experts ---
  const experts = [
    { name: 'Mylien Duong, PhD', role: 'Senior Director of Research & Innovation', topic: 'Research & RCTs', bio: 'Leads empirical evaluation of Perspectives and campus dialogue interventions across higher education.' },
    { name: 'Sam Moulton, PhD', role: 'Research Fellow, Career & Civic Readiness', topic: 'Research & RCTs', bio: 'Studies how constructive dialogue skills translate to student learning outcomes and workplace collaboration.' },
    { name: 'Jake Fay, Ed.D', role: 'Director of Higher Education Strategy', topic: 'Campus Leadership', bio: 'Advises presidents, provosts, and deans on campus public forums, free expression, and institutional trust.' },
    { name: 'Mary Aviles', role: 'Lead Facilitation & Dialogue Designer', topic: 'Facilitation', bio: 'Designs practical dialogue playbooks and facilitator training for faculty, staff, and student leaders.' },
    { name: 'Ryan Carlson, PhD', role: 'Behavioral Scientist, AI & Dialogue', topic: 'Research & RCTs', bio: 'Investigates the intersection of generative AI, cognitive empathy, and structured student dialogue.' },
    { name: 'Kaleigh Mrowka, PhD', role: 'Higher Education Program Advisor', topic: 'Campus Leadership', bio: 'Partners with student affairs divisions to build resilient campus speaker series and civic programming.' }
  ];

  function renderExperts(topic) {
    const grid = document.getElementById('experts-grid');
    const list = topic === 'all' ? experts : experts.filter(e => e.topic === topic);
    grid.innerHTML = list.map(e =>
      '<article class="card">' +
        '<span class="badge badge-indigo" style="align-self:flex-start;">' + e.topic + '</span>' +
        '<h3 style="margin-bottom:2px;">' + e.name + '</h3>' +
        '<div style="font-size:0.82rem;color:var(--crimson);font-weight:600;">' + e.role + '</div>' +
        '<p>' + e.bio + '</p>' +
      '</article>'
    ).join('');
  }
  document.querySelectorAll('#expert-filters .filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#expert-filters .filter-chip').forEach(c => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      renderExperts(chip.dataset.topic);
    });
  });
  renderExperts('all');

  document.getElementById('download-media-kit').addEventListener('click', () => {
    const content = [
      'CONSTRUCTIVE DIALOGUE INSTITUTE — MEDIA KIT & FACT SHEET',
      '========================================================',
      'Founded: 2017 by Jonathan Haidt and Caroline Mehl',
      'Status: Nonpartisan 501(c)(3) Nonprofit Organization',
      'Reach: 150+ Partner Colleges & Universities Nationwide',
      'Flagship Program: Perspectives (2.5-hour, 6-module blended learning; validated by 3 RCTs)',
      'Media Contact: press@constructivedialogue.org',
      'Website: https://constructivedialogue.org'
    ].join('\n');
    downloadTextFile('CDI-Media-Kit-Fact-Sheet.txt', content);
    trackEvent('GA4', 'file_download', { file: 'CDI-Media-Kit-Fact-Sheet.txt' });
  });

  // --- Partner Portal ---
  const portalRoles = {
    'campus-admin': {
      avatar: 'EM',
      name: 'Dr. Elena Morales',
      meta: 'Campus Admin · Midwest State University · Campus Package + Strategic Advisory',
      kpis: [
        { label: 'Active Learners', val: '1,842', sub: '+18% vs Fall 2025' },
        { label: '6-Module Completion', val: '84.6%', sub: 'Above 78% national avg' },
        { label: 'Dialogue Confidence Gain', val: '+36%', sub: 'Pre/Post RCT Survey' },
        { label: 'Active Campus Cohorts', val: '14', sub: 'Orientation + 9 Depts' }
      ],
      cohorts: {
        'fall-orientation': {
          label: 'Fall 2026 First-Year Orientation (1,120 learners)',
          modules: [
            { name: 'M1: Understanding Polarization', pct: 98 },
            { name: 'M2: Moral Psychology & Lenses', pct: 94 },
            { name: 'M3: Managing Cognitive Biases', pct: 90 },
            { name: 'M4: Asking Curious Questions', pct: 87 },
            { name: 'M5: Navigating Disagreement', pct: 85 },
            { name: 'M6: Peer Dialogue Capstone', pct: 84 }
          ],
          insight: 'Strong retention through Module 6 (+7% above prior year) after integrating 20-minute residence hall peer debriefs.'
        },
        'ra-cohort': {
          label: 'Resident Advisor Leadership Cohort (148 learners)',
          modules: [
            { name: 'M1: Understanding Polarization', pct: 100 },
            { name: 'M2: Moral Psychology & Lenses', pct: 99 },
            { name: 'M3: Managing Cognitive Biases', pct: 97 },
            { name: 'M4: Asking Curious Questions', pct: 95 },
            { name: 'M5: Navigating Disagreement', pct: 93 },
            { name: 'M6: Peer Dialogue Capstone', pct: 92 }
          ],
          insight: '92% completion across student leaders; 96% rated the facilitation prompts immediately usable in floor meetings.'
        }
      },
      unlockedTiers: ['campus-admin', 'faculty', 'workplace']
    },
    'faculty': {
      avatar: 'DC',
      name: 'Prof. David Chen',
      meta: 'Faculty Facilitator · Pacific Valley College · Perspectives Blended Learning',
      kpis: [
        { label: 'Enrolled Students', val: '164', sub: 'SOC-101 & POL-204' },
        { label: '6-Module Completion', val: '91.2%', sub: 'Graded syllabus credit' },
        { label: 'Peer Exercises Logged', val: '412', sub: '94% participation' },
        { label: 'Avg. Completion Time', val: '2.4 hrs', sub: 'Right on 2.5-hr target' }
      ],
      cohorts: {
        'soc-101': {
          label: 'SOC-101 Intro to Civic Inquiry (96 students)',
          modules: [
            { name: 'M1: Understanding Polarization', pct: 100 },
            { name: 'M2: Moral Psychology & Lenses', pct: 97 },
            { name: 'M3: Managing Cognitive Biases', pct: 95 },
            { name: 'M4: Asking Curious Questions', pct: 94 },
            { name: 'M5: Navigating Disagreement', pct: 92 },
            { name: 'M6: Peer Dialogue Capstone', pct: 91 }
          ],
          insight: 'Students who completed Modules 1–3 before Week 4 seminar demonstrated measurably richer peer questioning.'
        }
      },
      unlockedTiers: ['faculty']
    },
    'workplace': {
      avatar: 'SJ',
      name: 'Sarah Jenkins',
      meta: 'Workplace Partner · Civic Health Partners · Workplace Dialogue Suite',
      kpis: [
        { label: 'Team Members Enrolled', val: '310', sub: '6 Regional Offices' },
        { label: 'Module Completion', val: '88.4%', sub: 'Q4 Leadership Rollout' },
        { label: 'Manager Workshops', val: '8', sub: '100% attendance' },
        { label: 'Team Trust Index', val: '+29%', sub: 'Post-workshop pulse' }
      ],
      cohorts: {
        'people-managers': {
          label: 'Q4 People Managers & Directors (120 learners)',
          modules: [
            { name: 'M1: Understanding Polarization', pct: 96 },
            { name: 'M2: Moral Psychology & Lenses', pct: 94 },
            { name: 'M3: Managing Cognitive Biases', pct: 91 },
            { name: 'M4: Asking Curious Questions', pct: 90 },
            { name: 'M5: Navigating Disagreement', pct: 89 },
            { name: 'M6: Workplace Dialogue Lab', pct: 88 }
          ],
          insight: 'Managers highlighted the Moral Reframing toolkit as the highest-impact exercise for cross-functional decision meetings.'
        }
      },
      unlockedTiers: ['workplace']
    }
  };

  const toolkits = [
    {
      id: 'tk-syllabus',
      title: 'Perspectives 6-Module Curriculum & Syllabus Integration Pack',
      cat: 'Curriculum',
      tier: 'faculty',
      format: 'PDF + LMS Cartridge Guide',
      desc: 'Ready-to-paste syllabus language, grading rubrics, and Canvas/Blackboard LTI setup instructions for 2.5-hour blended delivery.'
    },
    {
      id: 'tk-peer-guides',
      title: 'Peer-to-Peer Classroom & Residence Hall Discussion Guides',
      cat: 'Curriculum',
      tier: 'faculty',
      format: 'Facilitator Packet',
      desc: 'Structured 30- and 50-minute dialogue prompts aligned with Modules 1–6 to reinforce intellectual humility and active listening.'
    },
    {
      id: 'tk-campus-launch',
      title: 'Campus-Wide Implementation Playbook & Provost Launch Kit',
      cat: 'Implementation',
      tier: 'campus-admin',
      format: 'Executive Playbook',
      desc: '90-day rollout checklist, stakeholder alignment templates, and institutional assessment benchmarks for Campus Package partners.'
    },
    {
      id: 'tk-comms',
      title: 'Partner Brand Assets & Campus Communications Toolkit',
      cat: 'Communications',
      tier: 'campus-admin',
      format: 'Templates + Logos',
      desc: 'Co-branded email announcements, orientation slides, student FAQs, and press talking points for campus launch announcements.'
    },
    {
      id: 'tk-workplace-mgr',
      title: 'Workplace Dialogue Facilitator Deck & Manager Pocket Guide',
      cat: 'Workplace',
      tier: 'workplace',
      format: 'Workshop Deck + PDF',
      desc: 'Practical 60-minute team meeting exercises for navigating polarizing topics and improving cross-departmental collaboration.'
    },
    {
      id: 'tk-workplace-hr',
      title: 'HR & People Operations Pulse Survey & Rollout Metrics Kit',
      cat: 'Workplace',
      tier: 'workplace',
      format: 'Assessment Kit',
      desc: 'Pre/post team dialogue confidence survey items and executive reporting templates for workplace partners.'
    }
  ];

  let currentRole = 'campus-admin';

  function renderPortal() {
    const roleData = portalRoles[currentRole];
    document.getElementById('portal-avatar').textContent = roleData.avatar;
    document.getElementById('portal-user-name').textContent = roleData.name;
    document.getElementById('portal-user-meta').textContent = roleData.meta;

    document.querySelectorAll('.role-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.role === currentRole);
    });

    document.getElementById('portal-kpis').innerHTML = roleData.kpis.map(k =>
      '<div class="kpi-card">' +
        '<div class="kpi-label">' + k.label + '</div>' +
        '<div class="kpi-val">' + k.val + '</div>' +
        '<div class="kpi-sub">' + k.sub + '</div>' +
      '</div>'
    ).join('');

    // Populate cohorts
    const sel = document.getElementById('cohort-select');
    const cohortKeys = Object.keys(roleData.cohorts);
    sel.innerHTML = cohortKeys.map(k => '<option value="' + k + '">' + roleData.cohorts[k].label + '</option>').join('');
    renderCohortFunnel(cohortKeys[0]);
    renderToolkits();
  }

  function renderCohortFunnel(cohortKey) {
    const roleData = portalRoles[currentRole];
    const c = roleData.cohorts[cohortKey] || Object.values(roleData.cohorts)[0];
    document.getElementById('cohort-funnel').innerHTML = c.modules.map(m =>
      '<div class="funnel-row">' +
        '<div class="funnel-row-head"><span>' + m.name + '</span><strong>' + m.pct + '%</strong></div>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + m.pct + '%;"></div></div>' +
      '</div>'
    ).join('');
    document.getElementById('cohort-insight').innerHTML = '<strong>Cohort Insight:</strong> ' + c.insight;
  }

  function renderToolkits() {
    const roleData = portalRoles[currentRole];
    const q = document.getElementById('portal-search').value.trim().toLowerCase();
    const cat = document.getElementById('portal-cat').value;

    const unlockedCount = toolkits.filter(t => roleData.unlockedTiers.includes(t.tier)).length;
    document.getElementById('portal-access-badge').textContent = unlockedCount + ' of ' + toolkits.length + ' Unlocked for Role';

    const filtered = toolkits.filter(t => {
      const matchQ = !q || (t.title + ' ' + t.desc + ' ' + t.cat).toLowerCase().includes(q);
      const matchC = cat === 'all' || t.cat === cat;
      return matchQ && matchC;
    });

    const listEl = document.getElementById('portal-toolkits');
    if (filtered.length === 0) {
      listEl.innerHTML = '<div class="toolkit-item"><p>No partner resources match your filter.</p></div>';
      return;
    }

    listEl.innerHTML = filtered.map(t => {
      const unlocked = roleData.unlockedTiers.includes(t.tier);
      return '<div class="toolkit-item ' + (unlocked ? '' : 'is-locked') + '">' +
        '<div class="toolkit-info">' +
          '<div class="card-meta">' +
            '<span class="badge ' + (unlocked ? 'badge-sage' : 'badge-ochre') + '">' + (unlocked ? 'Included in Package' : 'Upgrade / Role-Restricted') + '</span>' +
            '<span class="badge badge-indigo">' + t.cat + ' · ' + t.format + '</span>' +
          '</div>' +
          '<h4>' + t.title + '</h4>' +
          '<p>' + t.desc + '</p>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          (unlocked
            ? '<button type="button" class="btn btn-outline btn-sm tk-preview" data-id="' + t.id + '">Preview</button>' +
              '<button type="button" class="btn btn-primary btn-sm tk-download" data-id="' + t.id + '">Download</button>'
            : '<button type="button" class="btn btn-outline btn-sm tk-request" data-title="' + t.title + '">Request Access</button>') +
        '</div>' +
      '</div>';
    }).join('');

    listEl.querySelectorAll('.tk-preview').forEach(btn => {
      btn.addEventListener('click', () => {
        const tk = toolkits.find(x => x.id === btn.dataset.id);
        openDetailModal(
          tk.cat + ' · ' + tk.format,
          tk.title,
          '<p>' + tk.desc + '</p>' +
          '<h4 style="margin-top:14px;">Included Files in Package</h4>' +
          '<ul><li>01-Implementation-Overview.pdf</li><li>02-Facilitator-Script-and-Prompts.docx</li><li>03-Pre-Post-Assessment-Items.csv</li></ul>' +
          '<p style="font-size:0.84rem;color:var(--sage);font-weight:600;">Access verified for: ' + roleData.name + '</p>'
        );
        trackEvent('GA4', 'portal_resource_preview', { resource: tk.id, role: currentRole });
      });
    });

    listEl.querySelectorAll('.tk-download').forEach(btn => {
      btn.addEventListener('click', () => {
        const tk = toolkits.find(x => x.id === btn.dataset.id);
        const body = 'CONSTRUCTIVE DIALOGUE INSTITUTE — PARTNER PORTAL RESOURCE\n' +
          'Resource: ' + tk.title + '\nCategory: ' + tk.cat + '\nDownloaded by: ' + roleData.name + '\n\n' + tk.desc;
        downloadTextFile(tk.id + '.txt', body);
        trackEvent('GA4', 'portal_resource_download', { resource: tk.id, role: currentRole });
      });
    });

    listEl.querySelectorAll('.tk-request').forEach(btn => {
      btn.addEventListener('click', () => {
        showToast('Access request sent to CDI Partnerships for "' + btn.dataset.title + '"');
        trackEvent('HubSpot', 'partner_upgrade_request', { resource: btn.dataset.title, role: currentRole });
      });
    });
  }

  document.querySelectorAll('.role-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentRole = btn.dataset.role;
      renderPortal();
      trackEvent('GA4', 'portal_role_switch', { role: currentRole });
      showToast('Switched Partner Portal view to ' + btn.textContent);
    });
  });

  document.getElementById('cohort-select').addEventListener('change', (e) => renderCohortFunnel(e.target.value));
  document.getElementById('portal-search').addEventListener('input', renderToolkits);
  document.getElementById('portal-cat').addEventListener('change', renderToolkits);

  document.getElementById('export-cohort-csv').addEventListener('click', () => {
    const roleData = portalRoles[currentRole];
    const key = document.getElementById('cohort-select').value;
    const c = roleData.cohorts[key];
    const rows = ['Module,Completion_Percent'].concat(c.modules.map(m => '"' + m.name + '",' + m.pct));
    downloadTextFile('cdi-cohort-' + key + '.csv', rows.join('\n'));
    trackEvent('GA4', 'portal_csv_export', { cohort: key, role: currentRole });
  });

  document.getElementById('toggle-staff-admin').addEventListener('click', () => {
    const panel = document.getElementById('staff-admin-panel');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
  });

  const authToggle = document.getElementById('portal-auth-toggle');
  const loginGate = document.getElementById('portal-login-gate');
  const portalWs = document.getElementById('portal-workspace');
  let signedIn = true;

  authToggle.addEventListener('click', () => {
    signedIn = !signedIn;
    loginGate.style.display = signedIn ? 'none' : 'flex';
    portalWs.style.display = signedIn ? 'block' : 'none';
    authToggle.textContent = signedIn ? 'Sign Out (Demo)' : 'Return to Portal';
  });

  document.querySelectorAll('.portal-signin-role').forEach(btn => {
    btn.addEventListener('click', () => {
      currentRole = btn.dataset.role;
      signedIn = true;
      loginGate.style.display = 'none';
      portalWs.style.display = 'block';
      authToggle.textContent = 'Sign Out (Demo)';
      renderPortal();
      showToast('Signed in as ' + portalRoles[currentRole].name);
    });
  });

  renderPortal();

  // --- CMS Studio Live Preview ---
  function renderCmsPreview() {
    const tpl = document.getElementById('cms-template').value;
    const title = document.getElementById('cms-title').value || 'Untitled Entry';
    const author = document.getElementById('cms-author').value || 'CDI Staff';
    const summary = document.getElementById('cms-summary').value || '';
    const audience = document.getElementById('cms-audience').value;
    const cta = document.getElementById('cms-cta').value;

    const badgeMap = {
      research: ['Research Publication', 'badge-indigo'],
      program: ['Program Landing Page', 'badge-crimson'],
      webinar: ['Upcoming Webinar', 'badge-ochre']
    };
    const [bText, bCls] = badgeMap[tpl];

    document.getElementById('cms-preview-output').innerHTML =
      '<div class="card-meta" style="margin-bottom:10px;">' +
        '<span class="badge ' + bCls + '">' + bText + '</span>' +
        '<span class="badge badge-sage">' + audience + '</span>' +
      '</div>' +
      '<h3 style="font-size:1.4rem;margin-bottom:6px;">' + escapeHtml(title) + '</h3>' +
      '<div style="font-size:0.82rem;color:var(--ink-soft);font-weight:600;margin-bottom:12px;">' + escapeHtml(author) + '</div>' +
      '<p style="color:var(--ink-muted);margin:0 0 18px;">' + escapeHtml(summary) + '</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">' +
        '<span class="btn btn-primary btn-sm" style="pointer-events:none;">' + escapeHtml(cta) + '</span>' +
        '<span style="font-size:0.76rem;color:var(--ink-soft);font-family:var(--font-mono);">SEO: OK · WCAG AA: PASS</span>' +
      '</div>';
  }

  ['cms-template', 'cms-title', 'cms-author', 'cms-summary', 'cms-audience', 'cms-cta'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderCmsPreview);
    document.getElementById(id).addEventListener('change', renderCmsPreview);
  });
  document.getElementById('cms-publish-btn').addEventListener('click', () => {
    const b = document.getElementById('cms-status-badge');
    b.textContent = 'Published to Staging · Just Now';
    b.className = 'badge badge-sage';
    showToast('Entry published to staging preview (zero developer intervention)');
    trackEvent('CMS', 'content_publish_staging', { template: document.getElementById('cms-template').value });
  });
  renderCmsPreview();

  // --- Modals ---
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('is-open');
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('is-open');
  }
  function openDetailModal(badge, title, htmlBody) {
    document.getElementById('detail-modal-badge').textContent = badge;
    document.getElementById('detail-modal-title').textContent = title;
    document.getElementById('detail-modal-body').innerHTML = htmlBody;
    openModal('detail-modal');
  }

  document.getElementById('open-perspectives-modal').addEventListener('click', () => {
    document.getElementById('persp-feedback').textContent = '';
    openModal('perspectives-modal');
    trackEvent('GA4', 'perspectives_login_open', {});
  });
  document.getElementById('persp-sso-btn').addEventListener('click', () => {
    const email = document.getElementById('persp-email').value.trim() || 'student@campus.edu';
    document.getElementById('persp-feedback').textContent = 'Institutional SSO identity provider detected for ' + email + ' — ready for SAML/OIDC handoff to Perspectives.';
    trackEvent('Auth', 'perspectives_sso_lookup', { domain: email.split('@')[1] || 'campus.edu' });
  });
  document.getElementById('persp-direct-btn').addEventListener('click', () => {
    document.getElementById('persp-feedback').textContent = 'Redirecting to Perspectives learner portal (simulated in RFP demo).';
  });

  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll('.modal-backdrop').forEach(bg => {
    bg.addEventListener('click', (e) => { if (e.target === bg) bg.classList.remove('is-open'); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.is-open').forEach(m => m.classList.remove('is-open'));
      setA11yOpen(false);
    }
  });

  // Telemetry Toggle
  document.getElementById('telemetry-toggle').addEventListener('click', () => {
    document.getElementById('telemetry-log').classList.toggle('is-open');
  });

  // Helpers
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
  }
  function downloadTextFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded ' + filename);
  }

  trackEvent('GA4', 'session_start', { site: 'constructivedialogue.org-redesign-demo' });
})();


// --- Quality-bar polish: keyboard tabs, accessible form validation, dialog focus trap ---
(function initRfpQualityPolish() {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tablist"] [role="tab"]'));
  tabs.forEach(function (tab, idx) {
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); next.click(); next.focus(); }
    });
  });

  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  document.querySelectorAll('form').forEach(function (form) {
    if (form.querySelector('[required]') && !form.hasAttribute('data-qb-bound')) {
      form.setAttribute('novalidate', '');
      form.setAttribute('data-qb-bound', '1');
      var sum = document.createElement('div');
      sum.className = 'form-error-summary';
      sum.setAttribute('role', 'alert');
      sum.setAttribute('tabindex', '-1');
      sum.hidden = true;
      form.insertBefore(sum, form.firstChild);
      form.addEventListener('submit', function (e) {
        var isEs = document.documentElement.lang === 'es';
        var req = Array.prototype.slice.call(form.querySelectorAll('[required]'));
        var errs = [];
        form.querySelectorAll('.field-error-msg').forEach(function (el) { el.remove(); });
        req.forEach(function (field) {
          field.removeAttribute('aria-invalid');
          var val = (field.value || '').trim();
          var invalid = !val || (field.type === 'email' && !emailRe.test(val));
          if (invalid) {
            field.setAttribute('aria-invalid', 'true');
            var errId = (field.id || 'f') + '-err';
            var lbl = field.id ? form.querySelector('label[for="' + field.id + '"]') : null;
            var name = lbl ? lbl.textContent.replace(/\*/g, '').trim() : (field.name || (isEs ? 'Este campo' : 'This field'));
            var msg = isEs ? (name + ' es obligatorio.') : (name + ' is required.');
            var sp = document.createElement('span');
            sp.id = errId; sp.className = 'field-error-msg'; sp.textContent = msg;
            field.setAttribute('aria-describedby', errId);
            field.insertAdjacentElement('afterend', sp);
            errs.push({ id: field.id, msg: msg });
          }
        });
        if (errs.length) {
          e.preventDefault(); e.stopImmediatePropagation();
          var head = isEs ? ('Por favor complete ' + errs.length + ' campo(s) obligatorio(s):') : ('Please fix ' + errs.length + ' required field(s):');
          sum.innerHTML = '<strong>' + head + '</strong><ul>' + errs.map(function (er) { return '<li><a href="#' + er.id + '">' + er.msg + '</a></li>'; }).join('') + '</ul>';
          sum.hidden = false; sum.focus();
        } else { sum.hidden = true; sum.innerHTML = ''; }
      }, true);
    }
  });

  document.addEventListener('keydown', function (e) {
    var dlg = document.querySelector('[role="dialog"]:not([hidden])');
    if (!dlg || getComputedStyle(dlg).display === 'none') return;
    if (e.key === 'Tab') {
      var focusables = Array.prototype.slice.call(dlg.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
