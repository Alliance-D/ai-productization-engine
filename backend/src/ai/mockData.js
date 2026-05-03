/**
 * Mock responses for every pipeline step.
 * Used when MOCK_MODE=true in .env.
 * Data is realistic enough to test the full UI, PDF export, and navigation.
 */

export const MOCK_IDEA_REFINEMENT = {
  rawIdea: "I want to create a freelance ebook",
  targetAudience:
    "First-time freelancers who recently left their 9-5 and have 0-3 clients — they're talented but have no idea how to price their services, find consistent work, or position themselves as professionals rather than cheap labour.",
  coreProblem:
    "They undercharge because they fear losing clients, say yes to every project regardless of fit, and have no system for finding new work — so they're constantly stressed, overworked, and earning less than their old salary.",
  desiredOutcome:
    "A clear pricing structure they're confident in, a defined niche and ideal client profile, and a repeatable system for landing quality clients — so freelancing feels like a real business, not a desperate hustle.",
  refinedConcept:
    "A practical guide for new freelancers who want to stop undercharging and start building a sustainable, profitable solo business in their first 90 days.",
};

export const MOCK_PRODUCT_THINKING = {
  beforeState:
    "They're quoting $20/hr because they're scared to lose the client, working 60-hour weeks for less than their old salary, saying yes to every revision request, and lying awake wondering where next month's rent is coming from.",
  afterState:
    "They have a clear day rate, a defined niche they're proud of, a simple client acquisition system that brings in 2-3 qualified leads per month, and the confidence to say no to bad-fit projects.",
  valueProposition:
    "This ebook gives freelancers a concrete, step-by-step system built specifically for the first 90 days — not vague inspiration, but exact scripts, pricing formulas, and weekly action plans they can follow immediately.",
  productPromise:
    "This ebook will help new freelancers double their effective hourly rate and land consistent clients within 90 days by giving them the exact pricing, positioning, and outreach system that experienced freelancers took years to figure out.",
  tone: "practical",
  userInputs: { beforeState: "", afterState: "", tone: "" },
};

export const MOCK_OUTLINE_EBOOK = {
  productType: "ebook",
  suggestedTitle: "The 90-Day Freelance Blueprint: From Undercharging to Fully Booked",
  chapters: [
    {
      index: 1,
      title: "The Freelance Trap — Why Talented People Stay Broke",
      description:
        "Diagnoses the core mindset problem that keeps new freelancers stuck: pricing from fear, not value. Sets the stage for everything that follows.",
      keyPoints: [
        "Why undercharging attracts the worst clients",
        "The 'race to the bottom' and how to opt out",
        "What clients actually buy (hint: not your time)",
      ],
    },
    {
      index: 2,
      title: "Pick Your Lane — Defining a Niche That Pays",
      description:
        "Walks the reader through choosing a specific, profitable niche instead of being a generalist who competes on price.",
      keyPoints: [
        "The niche selection framework: skill × demand × premium",
        "How to validate your niche in 48 hours",
        "Crafting a one-sentence positioning statement",
      ],
    },
    {
      index: 3,
      title: "Price Like a Professional — The Freelance Pricing Formula",
      description:
        "Teaches a concrete pricing methodology based on value delivered, not hours worked, and gives exact numbers to start with.",
      keyPoints: [
        "Day rate vs hourly vs project-based pricing",
        "The value-based pricing formula with examples",
        "How to raise your rates without losing clients",
      ],
    },
    {
      index: 4,
      title: "Your First 10 Clients — The Outreach System That Works",
      description:
        "A step-by-step outreach plan for landing quality clients using warm networking, cold email, and platform presence.",
      keyPoints: [
        "The warm network activation sequence",
        "Cold email templates with 40%+ open rates",
        "Which platforms to focus on (and which to ignore)",
      ],
    },
    {
      index: 5,
      title: "The Client Experience — From Inquiry to Invoice",
      description:
        "Covers the full client lifecycle: proposals, contracts, onboarding, and getting paid on time every time.",
      keyPoints: [
        "Proposal structure that closes deals",
        "Essential contract clauses for freelancers",
        "Payment terms and how to enforce them",
      ],
    },
    {
      index: 6,
      title: "The 90-Day Plan — Week by Week Action Steps",
      description:
        "Synthesises everything into a concrete 12-week action plan the reader can start immediately.",
      keyPoints: [
        "Weeks 1-4: Foundation (niche, pricing, profiles)",
        "Weeks 5-8: Outreach and first clients",
        "Weeks 9-12: Systems, referrals, and raising rates",
      ],
    },
  ],
};

export const MOCK_OUTLINE_BLUEPRINT = {
  productType: "blueprint",
  suggestedTitle: "The Freelance Launch Blueprint: From Zero to Fully Booked in 90 Days",
  phases: [
    {
      index: 1,
      title: "Setting Your Foundation",
      description:
        "Define your niche, set your rates, and build the basic infrastructure you need before reaching out to a single client.",
      steps: [
        { index: 1, title: "Define your niche and ideal client profile", action: "A clear one-sentence positioning statement and a written description of your dream client." },
        { index: 2, title: "Calculate and set your minimum viable rate", action: "A confident day rate or project rate based on the value-based pricing formula." },
        { index: 3, title: "Build your one-page portfolio or case study", action: "A single strong portfolio piece or case study that speaks directly to your ideal client." },
      ],
    },
    {
      index: 2,
      title: "Launching Your Outreach",
      description:
        "Activate your existing network and start systematic cold outreach to land your first paying clients.",
      steps: [
        { index: 1, title: "Activate your warm network with a personal message", action: "At least 3 conversations with people who might hire you or refer you." },
        { index: 2, title: "Send your first batch of cold emails", action: "20 personalised cold emails sent to ideal prospects using the provided template." },
        { index: 3, title: "Optimise one platform profile for inbound leads", action: "A fully completed LinkedIn or platform profile with clear positioning and a call to action." },
      ],
    },
    {
      index: 3,
      title: "Closing and Delivering",
      description:
        "Convert leads into paying clients with professional proposals and contracts, then deliver exceptional work.",
      steps: [
        { index: 1, title: "Send your first professional proposal", action: "A proposal sent using the three-part structure: problem, solution, investment." },
        { index: 2, title: "Set up your contract and payment terms", action: "A signed contract and a 50% deposit received before starting any work." },
        { index: 3, title: "Deliver and request a testimonial", action: "Project delivered on time and a written testimonial received from the client." },
      ],
    },
    {
      index: 4,
      title: "Building Your System",
      description:
        "Turn your early wins into a repeatable system that generates consistent leads and income.",
      steps: [
        { index: 1, title: "Set up a simple weekly outreach routine", action: "A calendar block and a repeatable weekly outreach system in place." },
        { index: 2, title: "Create a referral process for happy clients", action: "A referral ask script sent to every client after project completion." },
        { index: 3, title: "Review and raise your rates", action: "Updated rates and a plan to implement them with the next new client." },
      ],
    },
  ],
};

export const MOCK_CONTENT_EBOOK = {
  introduction:
    "If you left your job to freelance and you're already wondering if you made a mistake — this ebook is for you.\n\nMost new freelancers spend their first year doing everything backwards. They take any client who'll have them, charge whatever they think someone will say yes to, and work themselves ragged for less than their old salary. Then they blame freelancing.\n\nBut freelancing isn't broken. The approach is.\n\nThis ebook gives you a concrete system — pricing, positioning, outreach, and client management — built specifically for the first 90 days. Not vague inspiration. Exact steps, real numbers, and scripts you can use this week.\n\n**Chapter by chapter, here's what's ahead:**\n\nChapter 1 diagnoses why talented people stay broke — and it's not about talent. Chapter 2 shows you how to pick a niche that actually pays. Chapter 3 gives you a pricing formula you can use immediately. Chapter 4 is your outreach system for landing the first 10 clients. Chapter 5 covers the client experience from inquiry to invoice. Chapter 6 is your 12-week action plan.\n\nLet's get to work.",
  chapters: [
    {
      index: 1,
      title: "The Freelance Trap — Why Talented People Stay Broke",
      narrative:
        "**The problem isn't your skills.** Most new freelancers are genuinely good at what they do. The problem is how they think about their value — and it's costing them thousands of dollars a month.\n\nHere's the trap: you quote a low rate because you're afraid the client will say no. The client says yes — sometimes immediately, which actually means you quoted too low. You do the work, deliver great results, and then have to do it all over again at the same low rate because that's what you've trained the client to expect.\n\n**Fear-based pricing attracts fear-based clients.** Clients who choose you primarily because you're cheap are the hardest clients to work with. They question every invoice, request unlimited revisions, and leave the moment someone cheaper comes along. Meanwhile, clients who pay premium rates tend to value your work, respect your time, and come back repeatedly.\n\n**What clients actually buy** isn't your time. They buy the outcome your time produces. A lawyer doesn't charge by the hour because their time is worth £300 — they charge because their expertise keeps you out of a situation that could cost you £30,000. The same principle applies to your freelance work.\n\nThe shift from selling time to selling outcomes is the most important mental change you'll make as a freelancer. Everything else in this ebook flows from it.",
      example:
        "Marcus left his graphic design job at £32k to freelance. His first instinct was to charge £15/hr — 'less than an agency, more than a student.' Three months in, he was working 55-hour weeks and earning £24k annualised. He raised his rate to £400/day, lost two clients, and immediately landed a better one through a referral. Within 60 days he was earning more working 35 hours a week.",
      keyTakeaways: [
        "Undercharging attracts the clients you least want to work with",
        "Clients buy outcomes, not hours — price accordingly",
        "Your rate is a signal of your positioning, not just your income",
        "Fear-based pricing is a trap that gets harder to escape the longer you stay in it",
      ],
      actionItem:
        "Write down your current rate and your real target monthly income. Divide your income goal by 16 billable days per month (a realistic number). That's your minimum day rate. Is your current rate above or below it? This single calculation will reframe how you think about every quote you send.",
    },
    {
      index: 2,
      title: "Pick Your Lane — Defining a Niche That Pays",
      narrative:
        "**Generalists compete on price. Specialists compete on expertise.** When a client needs a copywriter for their SaaS onboarding emails, they have two choices: hire a generalist copywriter who writes everything, or hire someone who specifically understands SaaS, user activation, and onboarding flows. The specialist gets the job and charges twice as much.\n\nThis is the niche advantage — and it's available to you regardless of your skill set.\n\n**The niche selection framework** has three criteria. First, you need genuine skill or transferable expertise. Second, there needs to be real demand — businesses in this space actually hire for this service. Third, the clients in this niche need to have budget. An extremely specific niche with broke clients is still a bad niche.\n\n**Skill × Demand × Premium** — all three need to be present. A niche that scores high on skill and demand but low on premium (say, helping non-profits with social media) will keep you busy but not profitable.\n\n**How to validate your niche in 48 hours:** Search LinkedIn for your target client type. Do they exist in volume? Search job boards for the service you're offering — are companies hiring for this? Search freelance platforms and filter by your niche. Are others charging good rates? If yes to all three, the niche is real.\n\n**Your positioning statement** should follow this structure: 'I help [specific client type] achieve [specific outcome] through [your service].' The more specific, the better. 'I help B2B SaaS companies reduce churn through better onboarding email sequences' beats 'I write emails for tech companies' every time.",
      example:
        "Priya was a generalist web developer charging £40/hr and competing against dozens of others for every job. She narrowed to 'Shopify development for sustainable fashion brands' — a niche she knew from a previous employer. Within 8 weeks she had a waitlist, charged £600/day, and only spoke to clients who were already pre-sold on her specific expertise.",
      keyTakeaways: [
        "Specialists consistently earn more than generalists for the same underlying skill",
        "A good niche has skill match, real demand, and clients with budget",
        "You can validate a niche in 48 hours with three simple searches",
        "Your positioning statement is your most important marketing asset",
      ],
      actionItem:
        "Write three potential niches using the Skill × Demand × Premium framework. For each one, spend 15 minutes doing the 48-hour validation (LinkedIn search, job boards, freelance platforms). Pick the one that scores highest across all three criteria. That's your starting niche — you can always refine it later.",
    },
  ],
  conclusion:
    "You now have everything you need to stop undercharging and start building a freelance business that actually pays.\n\nThe path is clear: pick your niche, set rates based on value not fear, build a simple outreach system, deliver exceptional work, and repeat. None of it is complicated. All of it requires doing the uncomfortable thing — sending the email, quoting the higher rate, saying no to the bad-fit client.\n\n**Your next 24 hours matter more than the next 24 weeks.** Don't finish this ebook and go back to business as usual. Do one thing today: calculate your real minimum day rate using the formula in Chapter 3, and update your rate on every platform you're listed on.\n\nThe freelancers who build sustainable businesses aren't the most talented — they're the ones who treat freelancing like a business from day one. You've just spent time learning how to do exactly that.\n\nNow go get to work.",
};

export const MOCK_CONTENT_BLUEPRINT = {
  overview:
    "This blueprint gives you a week-by-week action plan to go from zero clients to a fully booked freelance business in 90 days. Every phase has clear steps, checkpoints, and deliverables — no vague advice, just the exact actions that work.\n\nThis blueprint is designed to be followed sequentially. Complete Phase 1 before moving to Phase 2. Each step builds on the last, and skipping ahead will cost you more time than it saves.\n\nYou'll need roughly 2-3 hours per week to work through this alongside existing commitments, or full-time focus if you're already freelancing and want to accelerate.",
  phases: [
    {
      index: 1,
      title: "Setting Your Foundation",
      overview: "Before reaching out to a single client, you need three things in place: a clear niche, a confident rate, and one strong portfolio piece. This phase builds all three.",
      steps: [
        {
          index: 1,
          title: "Define your niche and ideal client profile",
          whatToDo: "Choose a specific, profitable niche using the Skill × Demand × Premium framework and write a one-sentence positioning statement.",
          howToDoIt: "List your top 5 skills. For each, ask: (1) Do businesses pay well for this? (2) Can I name 10 companies that need it? (3) Do I have relevant experience or transferable expertise? Score each 1-3. Take the highest scorer. Then write your positioning statement: 'I help [client type] achieve [outcome] through [service].' Keep iterating until it's specific enough that reading it feels slightly scary.",
          tools: ["LinkedIn (for market research)", "Google (job board searches)", "Notion or Google Doc (to write your statement)"],
          checkpoint: "You have completed this step when: you have a written positioning statement you can say out loud without hesitation, and you've validated demand with at least 3 searches.",
        },
        {
          index: 2,
          title: "Calculate and set your minimum viable rate",
          whatToDo: "Set a day rate based on your income goal, not on what you think clients will accept.",
          howToDoIt: "Take your target monthly income (be honest — what do you actually need to live and save?). Add 30% for taxes, software, and slow months. Divide by 16 (realistic billable days per month). That's your minimum day rate. Round up to the nearest clean number. This is the floor — never quote below it. For project-based pricing, estimate days required and multiply by your day rate, then add 20% for scope creep.",
          tools: ["Calculator", "Spreadsheet for income tracking"],
          checkpoint: "You have completed this step when: you have a specific day rate written down and you've updated it on every platform profile you have.",
        },
      ],
      phaseChecklist: [
        "Positioning statement written and validated",
        "Day rate calculated and documented",
        "Portfolio piece or case study completed",
        "All platform profiles updated with new positioning and rate signals",
      ],
    },
  ],
  finalChecklist: [
    "Niche defined and validated",
    "Day rate set and applied everywhere",
    "Portfolio piece completed",
    "First 20 cold emails sent",
    "First proposal sent",
    "First contract signed",
    "First payment received",
    "Testimonial collected",
    "Weekly outreach routine established",
    "Rates reviewed and updated",
  ],
};

export const MOCK_ENHANCEMENTS = {
  productType: "ebook",
  masterChecklist: {
    title: "The 90-Day Freelance Launch Checklist",
    items: [
      "Niche defined using the Skill × Demand × Premium framework",
      "Positioning statement written and validated",
      "Minimum viable day rate calculated",
      "Rate updated on all platform profiles",
      "One strong portfolio piece or case study completed",
      "Warm network list of 20 contacts compiled",
      "Personal outreach messages sent to top 10 contacts",
      "Cold email template written and personalised for 20 prospects",
      "20 cold emails sent in first batch",
      "LinkedIn or primary platform profile fully optimised",
      "Proposal template created using three-part structure",
      "Contract template with payment terms set up",
      "First client proposal sent",
      "50% deposit process established",
      "Testimonial requested from first satisfied client",
    ],
  },
  framework: {
    name: "The Freelance Value Stack",
    description: "A three-layer framework for positioning your freelance services at a premium price point without feeling like you're overcharging.",
    steps: [
      "Layer 1 — Skill: What you can do (the baseline every competitor has)",
      "Layer 2 — Expertise: Your specific knowledge, niche, and track record (what differentiates you)",
      "Layer 3 — Outcome: The specific business result you deliver (what justifies premium pricing)",
    ],
  },
  scenarios: [
    {
      persona: "Alex, former marketing manager, 2 months into freelancing",
      situation: "Charging £30/hr for social media management, has 3 clients but earning less than old salary",
      application: "Uses Chapter 2 to identify 'social media for B2B SaaS companies' as niche, recalculates day rate at £450, rewrites LinkedIn profile",
      outcome: "Lands first niche-specific client at new rate within 3 weeks, phases out two old clients over 60 days",
    },
    {
      persona: "Sophie, freelance developer, 6 months in, feast-or-famine cycle",
      situation: "Good technical skills but no consistent pipeline, relies on word of mouth, panics when work dries up",
      application: "Implements the weekly outreach routine from Chapter 4, sends 10 cold emails per week, activates referral process with existing clients",
      outcome: "Builds a consistent pipeline within 45 days, has 2 leads in progress at all times, no longer panics between projects",
    },
  ],
  quickWins: [
    "Calculate your real minimum day rate using the formula in Chapter 3 — do this today",
    "Update your LinkedIn headline to match your new positioning statement",
    "Write down 10 people in your network who might hire you or refer you",
    "Find 5 dream clients on LinkedIn and save their profiles for outreach",
    "Draft your cold email template using the structure in Chapter 4",
  ],
  resourceList: {
    title: "Recommended Resources",
    items: [
      { name: "AND.CO (now Fiverr Workspace)", type: "tool", why: "Free contracts, invoicing, and time tracking built for freelancers" },
      { name: "Hunter.io", type: "tool", why: "Find verified email addresses for cold outreach prospects" },
      { name: "Bonsai", type: "tool", why: "All-in-one proposals, contracts, and invoicing for freelancers" },
      { name: "The Win Without Pitching Manifesto", type: "book", why: "The definitive book on positioning as a creative professional" },
      { name: "LinkedIn Sales Navigator (free trial)", type: "tool", why: "Find and filter ideal prospects for niche-specific outreach" },
    ],
  },
};

export const MOCK_SELL_READY = {
  titles: [
    "The 90-Day Freelance Blueprint: Stop Undercharging, Start Earning What You're Worth",
    "From Undercharged to Fully Booked: The New Freelancer's Guide to Pricing, Clients, and Profit",
    "The First-Year Freelance Playbook: The Exact System for Landing Quality Clients and Doubling Your Rate in 90 Days",
  ],
  subtitle: "A practical, step-by-step system for new freelancers who want to build a real business — not just a busy one",
  hook: "You left your job to have more freedom. So why are you working more hours for less money than before? The problem isn't your skills — it's the system you're using. Or the one you don't have yet.",
  productDescription: "Most freelance advice tells you to 'charge your worth' without telling you how. This ebook does the opposite.\n\nInside, you'll find a concrete 90-day system built specifically for freelancers in their first year: a niche selection framework that identifies what actually pays, a pricing formula based on value delivered (not hours worked), a step-by-step outreach system for landing your first 10 quality clients, and a client management process that gets you paid on time, every time.\n\nThis isn't theory. It's the exact approach freelancers use to double their effective rate, reduce their working hours, and finally feel like they're running a business — not just surviving.\n\nBy the time you finish Chapter 3, you'll have a new rate. By the time you finish Chapter 4, you'll have a plan to fill your pipeline. By the time you finish Chapter 6, you'll have a 12-week roadmap you can start tomorrow.",
  bulletBenefits: [
    "How to calculate the exact rate you should be charging — even if you've never done value-based pricing before",
    "How to pick a profitable niche in 48 hours using three searches anyone can do for free",
    "How to land your first 10 quality clients using warm outreach and cold email — even with zero following or reputation",
    "How to write proposals that close — without feeling pushy or desperate",
    "How to build a referral system that keeps your pipeline full without cold outreach after month three",
  ],
  targetAudienceStatement: "This ebook is for you if you've started freelancing in the last 12 months and you're talented but underpaid. Whether you're a designer charging £20/hr while doing agency-quality work, or a developer saying yes to every project because you're terrified of the pipeline drying up, this gives you the exact pricing, positioning, and outreach system to change that — in 90 days.",
  pricingPositioning: {
    suggestedRange: "$19–$29",
    rationale: "Priced as an impulse buy for someone who's losing hundreds per month by undercharging. The value payoff is immediate — readers can recoup the price with a single rate increase on their next proposal.",
    anchor: "Less than two hours of the undercharging you're already doing — and this fixes it permanently.",
  },
  launchTagline: "Stop hustling for scraps. Start freelancing like a business.",
};
