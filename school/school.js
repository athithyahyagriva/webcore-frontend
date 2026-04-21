const menuToggle = document.getElementById("menu-toggle");
const yearEl = document.getElementById("year");
const backTop = document.getElementById("back-top");
const ticker = document.getElementById("news-ticker");
const updatesContainer = document.getElementById("daily-updates");
const eventsContainer = document.getElementById("events-grid");
const filters = document.querySelectorAll(".filter");
const calendarTable = document.getElementById("calendar-table");
const calendarTitle = document.getElementById("calendar-title");
const countdownEl = document.getElementById("admission-countdown");
const form = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const admissionForm = document.getElementById("admission-form");
const admissionFormStatus = document.getElementById("admission-form-status");

const events = [
  { title: "Annual Science Expo", date: "2026-04-12", category: "academic", venue: "Innovation Block", desc: "Student prototypes, robotics showcases, and STEM demonstrations." },
  { title: "Inter-House Athletics", date: "2026-04-18", category: "sports", venue: "Main Stadium", desc: "Track events, relays, and endurance competitions." },
  { title: "Founder Day Celebration", date: "2026-04-24", category: "cultural", venue: "Grand Amphitheatre", desc: "Performing arts, founders' address, and recognition ceremony." },
  { title: "Community Service Drive", date: "2026-05-03", category: "community", venue: "City Outreach Center", desc: "Student volunteer impact program and awareness campaign." },
  { title: "Model United Nations", date: "2026-05-09", category: "academic", venue: "Seminar Hall", desc: "Global policy simulation for middle and senior school participants." },
  { title: "Summer Sports Camp", date: "2026-05-15", category: "sports", venue: "Sports Complex", desc: "Skill clinics for football, basketball, swimming, and athletics." },
  { title: "Cultural Fest: Spectrum", date: "2026-05-21", category: "cultural", venue: "Open Air Stage", desc: "Dance, choir, theatre, and student-led art showcases." },
  { title: "Green Campus Initiative", date: "2026-05-29", category: "community", venue: "Eco Park", desc: "Tree plantation, sustainability workshops, and campus clean-up." }
];

const newsItems = [
  "Board exam revision bootcamp starts Monday for grade 10 and 12 learners.",
  "Admissions counseling desk now open for 2026-27 walk-ins and virtual appointments.",
  "National coding olympiad registrations close this Friday at 5:00 PM.",
  "Hostel orientation and parent walkthrough scheduled for April 20, 2026.",
  "School transport route optimization update published in parent portal."
];

const dailyUpdates = [
  { title: "Morning Circular", body: "Morning assembly begins at 8:00 AM. Students are requested to report by 7:45 AM." },
  { title: "Exam Cell Notice", body: "Mid-term exam schedule draft released. Feedback window closes in 48 hours." },
  { title: "Sports Desk", body: "Basketball and football team trials for juniors happen this weekend." },
  { title: "Library Update", body: "New research journals and competitive prep material now available in senior library." },
  { title: "Arts Studio", body: "Open slots for theatre and instrumental clubs have been added." },
  { title: "Health Unit", body: "Annual health screening cycle for grades 6 to 12 begins next week." }
];

if (menuToggle) {
  const navWrap = menuToggle.closest(".nav-wrap");
  const portalPanel = document.createElement("div");
  portalPanel.className = "portal-panel";
  portalPanel.setAttribute("id", "portal-panel");
  portalPanel.setAttribute("aria-label", "Portal quick access panel");
  portalPanel.innerHTML = `
    <section class="portal-hub" aria-label="Portal quick access">
      <h3 class="portal-hub-title">Portal</h3>
      <p class="portal-hub-subtext">Choose your square and continue.</p>
      <div class="portal-hub-grid">
        <a class="portal-hub-card portal-hub-card-student" href="school-login.html?role=student" aria-label="Open Student Portal Login">
          <span class="portal-hub-graphic portal-hub-graphic-student" aria-hidden="true"></span>
          <span class="portal-hub-label">Student Portal</span>
        </a>
        <a class="portal-hub-card portal-hub-card-teacher" href="school-login.html?role=teacher" aria-label="Open Teacher Portal Login">
          <span class="portal-hub-graphic portal-hub-graphic-teacher" aria-hidden="true"></span>
          <span class="portal-hub-label">Teacher Portal</span>
        </a>
        <a class="portal-hub-card portal-hub-card-parent" href="school-login.html?role=parent" aria-label="Open Parent Portal Login">
          <span class="portal-hub-graphic portal-hub-graphic-parent" aria-hidden="true"></span>
          <span class="portal-hub-label">Parent Portal</span>
        </a>
      </div>
    </section>
  `;
  if (navWrap) navWrap.appendChild(portalPanel);

  const closePortalPanel = () => {
    portalPanel.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  menuToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = portalPanel.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  portalPanel.addEventListener("click", (event) => {
    const target = event.target;
    const linkTarget = target instanceof Element ? target.closest("a") : null;
    if (linkTarget instanceof HTMLAnchorElement) {
      closePortalPanel();
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (navWrap && !navWrap.contains(target)) {
      closePortalPanel();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePortalPanel();
  });
}

if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

const counters = document.querySelectorAll("[data-counter]");
if (counters.length) {
  const animateCounter = (el) => {
    const target = Number(el.dataset.counter || 0);
    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.floor(target * eased)}`;
      if (progress < 1) window.requestAnimationFrame(step);
    };

    window.requestAnimationFrame(step);
  };

  const obs = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.35 });

  counters.forEach((counter) => obs.observe(counter));
}

const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".tab-panel");
if (tabs.length && panels.length) {
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("is-active"));
      panels.forEach((p) => p.classList.remove("is-active"));

      tab.classList.add("is-active");
      const panel = document.getElementById(tab.dataset.tab);
      if (panel) panel.classList.add("is-active");
    });
  });
}

const renderEvents = (activeFilter = "all") => {
  if (!eventsContainer) return;
  const list = activeFilter === "all"
    ? events
    : events.filter((ev) => ev.category === activeFilter);

  eventsContainer.innerHTML = list.map((ev) => `
    <article class="event-card">
      <h4>${ev.title}</h4>
      <p>${ev.desc}</p>
      <div class="event-meta">
        <span>${new Date(ev.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span>
        <span>${ev.venue}</span>
      </div>
    </article>
  `).join("");
};

if (filters.length) {
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((item) => item.classList.remove("is-active"));
      btn.classList.add("is-active");
      renderEvents(btn.dataset.filter || "all");
    });
  });
}

const renderCalendar = () => {
  if (!calendarTable || !calendarTitle) return;
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay = first.getDay();
  const eventDays = new Set(
    events
      .filter((ev) => {
        const d = new Date(ev.date);
        return d.getFullYear() === year && d.getMonth() === month;
      })
      .map((ev) => new Date(ev.date).getDate())
  );

  calendarTitle.textContent = today.toLocaleString("en-IN", { month: "long", year: "numeric" });
  const headers = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    .map((h) => `<th>${h}</th>`).join("");

  let html = `<thead><tr>${headers}</tr></thead><tbody><tr>`;
  let cellCount = 0;

  for (let i = 0; i < startDay; i += 1) {
    html += "<td></td>";
    cellCount += 1;
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const cls = eventDays.has(day) ? "has-event" : "";
    html += `<td class="${cls}">${day}</td>`;
    cellCount += 1;
    if (cellCount % 7 === 0 && day !== daysInMonth) html += "</tr><tr>";
  }

  while (cellCount % 7 !== 0) {
    html += "<td></td>";
    cellCount += 1;
  }

  html += "</tr></tbody>";
  calendarTable.innerHTML = html;
};

if (ticker) {
  let tick = 0;
  ticker.textContent = newsItems[0];
  window.setInterval(() => {
    tick = (tick + 1) % newsItems.length;
    ticker.textContent = newsItems[tick];
  }, 2800);
}

if (updatesContainer) {
  updatesContainer.innerHTML = dailyUpdates.map((item) => `
    <article class="update">
      <h4>${item.title}</h4>
      <p>${item.body}</p>
    </article>
  `).join("");
}

const faqToggles = document.querySelectorAll(".faq-toggle");
if (faqToggles.length) {
  faqToggles.forEach((btn) => {
    btn.addEventListener("click", () => {
      const parent = btn.closest(".faq-item");
      if (!parent) return;
      parent.classList.toggle("is-open");
    });
  });
}

const secondaryPageContent = {
  "page-academics": {
    heroTitle: "Academic Excellence Snapshot",
    heroText: "Deep curriculum planning, measurable outcomes, and competitive readiness from early grades to senior school.",
    sections: [
      {
        eyebrow: "Curriculum Architecture",
        title: "Structured Learning Pathways Across Every Stage",
        text: "A stage-wise framework that blends concepts, application, and assessment discipline.",
        cards: [
          ["Foundation Years", "Language fluency, numeracy confidence, and social learning through guided discovery."],
          ["Primary Program", "Integrated core subjects with experiential labs and project blocks."],
          ["Middle School", "Interdisciplinary depth with STEM acceleration and communication mastery."],
          ["Senior School", "Board-focused preparation with stream specialization and revision systems."]
        ]
      },
      {
        eyebrow: "Academic Systems",
        title: "Execution Model Built for Results",
        text: "Data-driven teaching plans with regular academic diagnostics and support interventions.",
        cards: [
          ["Weekly Progress Reviews", "Subject diagnostics and tailored remediation plans."],
          ["Mentor Hours", "Dedicated doubt-clearing and individual guidance windows."],
          ["Performance Dashboards", "Outcome tracking for parents, teachers, and students."],
          ["Exam Readiness Cycle", "Mock tests, paper-solving strategy, and confidence coaching."]
        ]
      }
    ]
  },
  "page-achievements": {
    heroTitle: "Achievement Dashboard",
    heroText: "Celebrating excellence in academics, sports, innovation, and leadership on campus and beyond.",
    sections: [
      {
        eyebrow: "Performance Milestones",
        title: "Consistent Results Across Diverse Domains",
        text: "High-performance culture backed by disciplined preparation and faculty mentorship.",
        cards: [
          ["Board Distinctions", "Strong top-score trends and subject centum recognitions."],
          ["Olympiad Success", "Regional and national ranks in STEM and language olympiads."],
          ["Sports Medals", "Inter-school and district-level podium finishes."],
          ["Arts Recognition", "Awards in music, theatre, dance, and visual storytelling."]
        ]
      },
      {
        eyebrow: "Student Impact",
        title: "Beyond Trophies, Building Leaders",
        text: "Achievements mapped to confidence, discipline, and long-term growth potential.",
        cards: [
          ["Innovation Showcase", "Student prototypes, research posters, and demo-day participation."],
          ["Leadership Councils", "Student-led committees driving initiatives and events."],
          ["Public Speaking", "Debate, MUN, and communication excellence pathways."],
          ["Social Responsibility", "Community outreach and service-based school programs."]
        ]
      }
    ]
  },
  "page-staff": {
    heroTitle: "Faculty & Staff Excellence",
    heroText: "Experienced educators, specialist mentors, and student-support teams aligned to outcomes.",
    sections: [
      {
        eyebrow: "Academic Team",
        title: "Experts Who Teach with Precision and Care",
        text: "Department-wise faculty strength with curriculum depth and student engagement focus.",
        cards: [
          ["Department Leads", "Subject heads with board and curriculum expertise."],
          ["Class Mentors", "Pastoral and academic support for every learner group."],
          ["Assessment Coordinators", "Rubrics, moderation, and quality benchmarking."],
          ["Learning Support Cell", "Differentiated guidance for varied learning profiles."]
        ]
      },
      {
        eyebrow: "Professional Culture",
        title: "Continuous Teacher Development Systems",
        text: "Structured training, classroom audits, and reflective teaching practices.",
        cards: [
          ["Monthly Training Labs", "Pedagogy, classroom innovation, and ed-tech adoption."],
          ["Peer Observation", "Collaborative classroom improvement and sharing."],
          ["Student Feedback Loops", "Actionable data for teaching enhancement."],
          ["Parent Connect Protocol", "Transparent communication and timely support."]
        ]
      }
    ]
  },
  "page-student-life": {
    heroTitle: "Student Life Ecosystem",
    heroText: "A vibrant mix of clubs, sports, leadership, culture, and well-being programs.",
    sections: [
      {
        eyebrow: "Campus Experience",
        title: "High-Energy, High-Discipline Student Culture",
        text: "Students explore interests while building character, teamwork, and resilience.",
        cards: [
          ["Clubs Network", "Robotics, coding, literature, art, and entrepreneurship clubs."],
          ["Sports Program", "Team sports, athletics, fitness cycles, and tournaments."],
          ["Arts Circuit", "Music, dance, theatre, and design exhibitions."],
          ["Leadership Tracks", "House roles, student cabinet, and responsibility councils."]
        ]
      },
      {
        eyebrow: "Wellness & Growth",
        title: "Support Systems for the Whole Child",
        text: "Balanced routines for academics, health, emotional support, and life skills.",
        cards: [
          ["Counseling Support", "Guided emotional well-being and stress management."],
          ["Health & Safety", "Medical checks, safety drills, and care protocols."],
          ["Values Curriculum", "Ethics, empathy, and social responsibility learning."],
          ["Community Service", "Volunteer programs and impact-based learning."]
        ]
      }
    ]
  },
  "page-events": {
    heroTitle: "Events Command Center",
    heroText: "A year-round calendar of academics, sports, cultural, and community events.",
    sections: [
      {
        eyebrow: "Event Calendar",
        title: "Annual Flagship Programs with Precision Planning",
        text: "Term-wise planning with student participation and parent visibility.",
        cards: [
          ["Academic Events", "Science fair, quizzes, expos, and subject conventions."],
          ["Sports Events", "House leagues, championships, and training camps."],
          ["Cultural Festivals", "Annual day, art week, talent shows, and showcases."],
          ["Community Programs", "Awareness drives and outreach partnerships."]
        ]
      },
      {
        eyebrow: "Operations",
        title: "Execution, Safety, and Communication",
        text: "Clear event workflows from briefing to participation and follow-up.",
        cards: [
          ["Registration Workflow", "Role-wise sign-up and attendance tracking."],
          ["Safety Protocols", "On-ground supervision and emergency readiness."],
          ["Parent Updates", "Notices, reminders, and post-event summaries."],
          ["Media Coverage", "Highlights, galleries, and achievement stories."]
        ]
      }
    ]
  },
  "page-news": {
    heroTitle: "School Newsroom",
    heroText: "Daily and weekly updates covering notices, achievements, schedules, and announcements.",
    sections: [
      {
        eyebrow: "News Streams",
        title: "Real-Time Campus Information for Every Stakeholder",
        text: "Centralized communication for students, parents, staff, and visitors.",
        cards: [
          ["Daily Bulletin", "Morning updates, reminders, and key instructions."],
          ["Exam Alerts", "Timetable updates, hall protocols, and revision plans."],
          ["Transport Notices", "Route updates and service advisories."],
          ["Administrative Circulars", "Policy updates and procedural announcements."]
        ]
      },
      {
        eyebrow: "Highlights",
        title: "Stories That Showcase School Impact",
        text: "From classroom breakthroughs to public recognition and milestones.",
        cards: [
          ["Achievement Stories", "Topper highlights and competition wins."],
          ["Program Coverage", "Workshops, camps, and flagship event recaps."],
          ["Faculty Spotlight", "Teacher contributions and innovation stories."],
          ["Alumni Moments", "Career milestones and notable trajectories."]
        ]
      }
    ]
  },
  "page-boarding": {
    heroTitle: "Residential Life System",
    heroText: "Safe, structured, and growth-oriented boarding experience for students.",
    sections: [
      {
        eyebrow: "Boarding Infrastructure",
        title: "Comfort, Safety, and Supervision at Scale",
        text: "Designed for routine, discipline, wellness, and personal growth.",
        cards: [
          ["Residential Blocks", "Separate supervised spaces with secure access."],
          ["Study Halls", "Guided evening prep sessions and mentor support."],
          ["Dining & Nutrition", "Balanced meal planning with health standards."],
          ["Health Unit", "On-call medical response and wellness checks."]
        ]
      },
      {
        eyebrow: "Boarding Routine",
        title: "Academic Discipline Meets Life Skills",
        text: "Daily flow that balances study, recreation, reflection, and rest.",
        cards: [
          ["Morning Schedule", "Structured start, fitness, and readiness routines."],
          ["Prep Hours", "Quiet supervised sessions with tutor interventions."],
          ["Weekend Programs", "Clubs, sports, and enrichment activities."],
          ["Parent Connect", "Periodic updates and guided communication."]
        ]
      }
    ]
  },
  "page-placements": {
    heroTitle: "Higher Education Outcomes",
    heroText: "University admissions, counseling systems, and profile-building support.",
    sections: [
      {
        eyebrow: "Counseling Pipeline",
        title: "From Stream Selection to University Entry",
        text: "Long-term guidance aligned to aptitude, ambition, and career pathways.",
        cards: [
          ["Profile Mapping", "Strength analysis and target-university strategy."],
          ["Exam Planning", "Competitive exam timelines and milestone tracking."],
          ["Application Support", "SOP review, documentation, and deadlines."],
          ["Interview Readiness", "Mock interviews and communication coaching."]
        ]
      },
      {
        eyebrow: "Outcome Systems",
        title: "Placement Visibility and Parent Assurance",
        text: "Transparent outcome tracking for informed decision-making.",
        cards: [
          ["Admission Reports", "Year-wise university and course outcomes."],
          ["Scholarship Guidance", "Merit and financial-aid navigation support."],
          ["Mentor Network", "Faculty and alumni guidance channels."],
          ["Career Workshops", "Industry, campus, and pathway orientation."]
        ]
      }
    ]
  },
  "page-careers": {
    heroTitle: "Careers at Athithya",
    heroText: "Join a performance-led, student-first institution with strong professional growth systems.",
    sections: [
      {
        eyebrow: "Hiring Tracks",
        title: "Teaching and Non-Teaching Career Opportunities",
        text: "Role-based hiring with clear competencies and progression pathways.",
        cards: [
          ["Academic Roles", "Subject faculty, coordinators, and specialist trainers."],
          ["Student Support Roles", "Counselors, mentors, and intervention experts."],
          ["Operations Roles", "Admin, transport, systems, and campus services."],
          ["Leadership Roles", "Department heads and program owners."]
        ]
      },
      {
        eyebrow: "Growth & Culture",
        title: "Professional Development with Purpose",
        text: "A culture that values excellence, collaboration, and continuous improvement.",
        cards: [
          ["Learning Programs", "Ongoing training and certification support."],
          ["Performance Reviews", "Transparent evaluation and coaching loops."],
          ["Innovation Incentives", "Recognition for classroom and process innovation."],
          ["Community Impact", "Meaningful work shaping student futures."]
        ]
      }
    ]
  },
  "page-location": {
    heroTitle: "Campus & Access Guide",
    heroText: "Everything needed to visit, navigate, and connect with the campus smoothly.",
    sections: [
      {
        eyebrow: "Campus Access",
        title: "Location, Routes, and Navigation",
        text: "Structured arrival systems for parents, students, and visitors.",
        cards: [
          ["Transport Map", "Route-wise pickup and drop coverage."],
          ["Timings Guide", "Office, gate, and department availability windows."],
          ["Visitor Protocol", "Entry, verification, and escorted movement policy."],
          ["Parking & Drop Zones", "Dedicated points for safe flow management."]
        ]
      },
      {
        eyebrow: "Safety & Operations",
        title: "Secure Movement Across Campus",
        text: "Monitoring systems and staffed checkpoints for campus-wide safety.",
        cards: [
          ["Security Desk", "Central contact for assistance and routing."],
          ["Emergency Readiness", "Trained staff and rapid-response coordination."],
          ["Help Points", "Department and block-level support touchpoints."],
          ["Digital Directions", "QR map access and directional sign systems."]
        ]
      }
    ]
  },
  "page-faq": {
    heroTitle: "Admissions & School FAQ Center",
    heroText: "Quick answers across academics, fees, transport, boarding, and portal usage.",
    sections: [
      {
        eyebrow: "Frequently Asked",
        title: "Most Important Questions, Clearly Answered",
        text: "Curated by admissions and operations teams for fast clarity.",
        cards: [
          ["Admissions FAQ", "Eligibility, tests, timelines, and documentation."],
          ["Academic FAQ", "Curriculum, assessments, and stream options."],
          ["Fee FAQ", "Fee structure, payment cycles, and policies."],
          ["Transport FAQ", "Routes, timing, and safety procedures."]
        ]
      },
      {
        eyebrow: "Support Flow",
        title: "When You Need Human Assistance",
        text: "Escalation and support channels with expected response timelines.",
        cards: [
          ["Parent Helpdesk", "General query and escalation support."],
          ["Portal Help", "Login issues and account-related assistance."],
          ["Department Contacts", "Direct communication with key teams."],
          ["Resolution SLA", "Standard response windows by query type."]
        ]
      }
    ]
  },
  "page-contact": {
    heroTitle: "School Contact Hub",
    heroText: "Reach the right department quickly with clear communication channels.",
    sections: [
      {
        eyebrow: "Communication Channels",
        title: "Department-Wise Contact Structure",
        text: "Clear ownership and response pathways for each request type.",
        cards: [
          ["Admissions Desk", "Application, counseling, and eligibility support."],
          ["Academic Office", "Curriculum and student progress inquiries."],
          ["Transport Team", "Route operations and logistics support."],
          ["Boarding Office", "Residential services and student care details."]
        ]
      },
      {
        eyebrow: "Response Standards",
        title: "Fast, Structured, and Accountable Support",
        text: "Service levels designed for parent trust and operational efficiency.",
        cards: [
          ["Call Support", "Priority handling during working hours."],
          ["Email Desk", "Documented responses and query tracking."],
          ["Visit Scheduling", "Planned campus visits with guided routing."],
          ["Escalation Desk", "Time-bound escalation closure process."]
        ]
      }
    ]
  }
};

const enhanceSecondarySchoolPages = () => {
  const pageClass = Object.keys(secondaryPageContent).find((cls) => document.body?.classList.contains(cls));
  if (!pageClass) return;

  const cfg = secondaryPageContent[pageClass];
  const main = document.querySelector("main");
  if (!main) return;

  const heroCard = document.querySelector(".hero-card");
  if (heroCard) {
    heroCard.remove();
    const heroGrid = document.querySelector(".hero-grid");
    if (heroGrid) heroGrid.classList.add("hero-grid-single");
  }

  if (main.querySelector('[data-mega-injected="true"]')) return;

  const megaWrapper = document.createElement("section");
  megaWrapper.className = "section mega-wrapper";
  megaWrapper.setAttribute("data-mega-injected", "true");

  const container = document.createElement("div");
  container.className = "container";

  cfg.sections.forEach((section, index) => {
    const block = document.createElement("article");
    block.className = `mega-block mega-tone-${(index % 4) + 1}`;
    block.innerHTML = `
      <div class="mega-head">
        <span class="eyebrow">${section.eyebrow}</span>
        <h2>${section.title}</h2>
        <p>${section.text}</p>
      </div>
      <div class="mega-grid">
        ${section.cards.map((card) => `
          <div class="mega-card">
            <h3>${card[0]}</h3>
            <p>${card[1]}</p>
          </div>
        `).join("")}
      </div>
    `;
    container.appendChild(block);
  });

  megaWrapper.appendChild(container);
  main.appendChild(megaWrapper);
};

enhanceSecondarySchoolPages();

const updateCountdown = () => {
  if (!countdownEl) return;
  const deadline = new Date("2026-06-15T23:59:59");
  const now = new Date();
  const diff = deadline.getTime() - now.getTime();
  if (diff <= 0) {
    countdownEl.textContent = "Admissions phase 1 has closed. Waitlist and phase 2 enquiry support is active.";
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  countdownEl.textContent = `Phase 1 deadline: ${days} days ${hours} hours ${mins} minutes remaining.`;
};

if (form && formStatus) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.textContent = "Enquiry submitted successfully. Our team will contact you shortly.";
    formStatus.style.color = "#0f5d70";
    form.reset();
  });
}

if (admissionForm && admissionFormStatus) {
  admissionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    admissionFormStatus.textContent = "Admission form submitted successfully. Admissions office will contact you shortly.";
    admissionFormStatus.style.color = "#0f5d70";
    admissionForm.reset();
  });
}

if (backTop) {
  window.addEventListener("scroll", () => {
    backTop.classList.toggle("is-visible", window.scrollY > 450);
  }, { passive: true });

  backTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

renderEvents("all");
renderCalendar();
updateCountdown();
window.setInterval(updateCountdown, 60000);
