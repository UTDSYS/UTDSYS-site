export type TeamMember = {
  name: string;
  role: string;
  photo: string | null;
};

export type Rating = "Buy" | "Hold" | "Sell";
export type ResearchReport = {
  /** URL segment for the report's own page: /fundamental-research/<slug>. */
  slug: string;
  company: string;
  ticker: string;
  exchange: string;
  sector: string;
  /** ISO date of publication, e.g. "2026-10-02". */
  date: string;
  rating: Rating;
  currency: string;
  priceAtPublication: number;
  priceTarget: number;
  /** One-line thesis, written like a report headline. */
  headline: string;
  summary: string;
  analysts: string[];
  /** Key figures shown on the featured card, label → preformatted value. */
  metrics: { label: string; value: string }[];
  /** Holding period the target is set over, e.g. "2-year". Defaults to 12-month. */
  horizon?: string;
  /** Yahoo Finance symbol; when set, the live tracker charts the call. */
  quoteSymbol?: string;
  /** Path under /public, e.g. "/research/acme-initiation.pdf". */
  pdf: string | null;
  /** The financial model behind the call: the spreadsheet under /public, and
   *  the inputs and per-method prices a visitor sees without opening it. */
  model?: {
    file: string;
    assumptions: { label: string; value: string }[];
    methods: { label: string; price: number; weight: number }[];
  };
  /** Placeholder entries are tagged so they can never pass as real coverage. */
  sample?: boolean;
};

const content = {
  brand: {
    name: "UTDSYS",
    full: "University of Toronto Decision Systems",
  },
  // The hero: the group crest on a navy panel, and the wordmark beside it,
  // whose two i-dots in "Decision" are lit blue. `desks` are the two
  // research desks, each linking to its page.
  hero: {
    eyebrow: "University of Toronto",
    desks: [
      {
        name: "Quantitative research",
        body: "Portfolio research, tested on past data and in paper trading.",
        href: "/work#quantitative",
      },
      {
        name: "Fundamental research",
        body: "Bottom-up research on public companies.",
        href: "/work#fundamental",
      },
    ],
    primary: { label: "Get involved", href: "/get-involved" },
    // The landscape version of the hero (components/LandscapeHero.tsx): the
    // lede under the wordmark, and the note beside the equation.
    lede: "Student research and design team.",
    // "Who we are" on the home page, between the landscape and the work: one
    // statement, read as a sentence.
    about: {
      heading: "Who we are",
      statement:
        "We're a student research group at the University of Toronto that got hooked on markets by trading our own accounts. Now we take them apart with data, code and math, turning hunches into research we can back.",
    },
    // "Our work" on the home page: one showcase per project, the robust
    // portfolios study first, then the fundamental reports.
    work: {
      heading: "Our work",
      readReport: "Read the report",
    },
    // The headline: the group's AAAI 2027 paper, linked from the hero's title
    // card and featured at the top of "Our work". The paper itself (title,
    // authors, PDF) is quantResearch.marketMaking.
    paper: {
      badge: "AAAI 2027",
      announcement: "UTDSYS will be at AAAI 2027!",
      heading: "UTDSYS will be at AAAI 2027",
      intro: "Our quantitative desk's paper on learned market making has been accepted to the FinFM workshop at AAAI 2027.",
      readLabel: "Read the paper",
      studyLabel: "Read the study",
    },
    landscapeNote: "Gradient descent on an illustrative loss surface.",
    scrollCue: "Scroll",
    skipLabel: "Skip intro",
    // The ride's checkpoints, listed beside it once the wordmark has faded;
    // each is current from `from` (ride progress, 0 to 1) to the next one's.
    checkpointsHeading: "Gradient descent",
    checkpoints: [
      { label: "Initialize", note: "A starting guess, θ₀", from: 0 },
      { label: "Descend", note: "Step against the gradient, −η∇L", from: 0.14 },
      { label: "Accelerate", note: "Momentum carries it over small bumps", from: 0.3 },
      { label: "Converge", note: "∇L ≈ 0 in the deepest valley", from: 0.5 },
      { label: "Map", note: "The whole surface, from above", from: 0.64 },
    ],
  },
  nav: {
    links: [
      // both desks' work has its own page, so the nav never replays the landscape
      { label: "Our Work", href: "/work" },
      { label: "Team", href: "/team" },
      // Rendered as the nav's call to action rather than a plain link.
      { label: "Get Involved", href: "/get-involved", cta: true },
    ],
  },
  // /get-involved: how to join (a real sequence), the two desks to pick
  // from, and the join panel (the Discord and email while the form is off;
  // see CONTACT_FORM_ENABLED in lib/flags.ts).
  getInvolved: {
    eyebrow: "University of Toronto Decision Systems",
    heading: "Get involved",
    steps: {
      heading: "How to join",
      items: [
        {
          name: "Join the Discord",
          body: "Recruiting is announced there first, so you'll know as soon as it opens.",
        },
        {
          name: "Introduce yourself",
          body: "Tell us a bit about yourself, and share your research or an interesting paper you've read.",
        },
      ],
      // A fallback, not a third step, so it sits under the list unnumbered.
      missed: { text: "We're always looking for eager people. Send us an email at", email: "info@utdsys.com" },
    },
    // Two doors, one action each: students join the Discord (announcements,
    // introductions, shared research),
    // sponsors and partners write to the team.
    doors: {
      students: {
        label: "For students",
        heading: "Join the group",
        body: "Any faculty, any year. Recruiting announcements go out on our Discord.",
        action: "Join the Discord",
      },
      partners: {
        label: "Sponsors, partners and questions",
        heading: "Work with us",
        body: "Sponsorship, a speaker, a dataset, or a problem worth studying. Write to the team and we'll reply.",
      },
    },
    desksPrompt: "Not sure where you'd fit? Read about the",
    form: {
      name: { label: "Name" },
      email: { label: "Email" },
      message: { label: "Message" },
      topic: { label: "Topic" },
      submit: "Send message",
      sending: "Sending…",
      successHeading: "Message sent",
      success: "It's in the team's inbox, and we'll reply to the address you gave.",
      another: "Send another message",
      error: "Something went wrong. Please try again or email us directly.",
      // Shown in place of the form while the contact form is disabled
      // (see CONTACT_FORM_ENABLED in lib/flags.ts).
      disabled: {
        discord: {
          label: "Join our Discord",
          href: "https://discord.gg/h2kX42dfdz",
        },
      },
    },
  },
  // /team: one roster, everyone at the same size, in org order (the two
  // desk leads, then officers). Drop headshots in public/team/ and set
  // `photo` to "/team/<file>"; without one, a member shows a placeholder silhouette.
  // A "\n" in `role` starts a new line on the card.
  team: {
    eyebrow: "University of Toronto Decision Systems",
    heading: "Meet the team",
    intro: "The people behind UTDSYS.",
    members: [
      { name: "Sunny Zhang", role: "Founder\nLead Quantitative Researcher", photo: null },
      { name: "Bosco Yu", role: "Lead Fundamentals Researcher", photo: null },
    ] as TeamMember[],
  },
  // /fundamental-research: an equity research hub. The index shows each
  // report's summary card, newest first; the card opens its own page at
  // /fundamental-research/<slug> with the live chart and the PDF. To
  // publish, add an entry to `reports` and put the PDF in public/research/.
  // Entries marked `sample` bring back the sample notice.
  fundamentalResearch: {
    heading: "Fundamental research",
    sampleNotice:
      "Sample reports shown for layout. Companies and figures are fictitious; first published coverage is in progress.",
    backLabel: "Our work",
    reportHeading: "Full report",
    reportPending: "The full write-up is being finalised and will be published here.",
    // shown when a call is published as its financial model rather than a write-up
    model: {
      title: "Full financial model",
      body: "The complete DCF in Excel: income statement, balance sheet and cash flow projections, cost of capital, and the valuation.",
      assumptionsHeading: "Key assumptions",
      methodsHeading: "How the target is set",
      blendLabel: "Blended DCF value",
      download: "Download the model (.xlsx)",
    },
    coverageHeading: "Coverage",
    // the small-card list of every report, under the carousel
    allHeading: "All reports",
    process: {
      heading: "How we cover a name",
      steps: [
        {
          title: "Screen",
          body: "Ideas start from a sector view or a mispricing we can articulate in one sentence.",
        },
        {
          title: "Diligence",
          body: "Filings, transcripts, industry data, and competitor work, until the business is understood end to end.",
        },
        {
          title: "Model",
          body: "A three-statement model and a valuation built from our own assumptions, cross-checked against comparables.",
        },
        {
          title: "Defend",
          body: "The thesis is pitched to the desk and stress-tested. Only what survives is published, then tracked.",
        },
      ],
    },
    ratings: [
      { rating: "Buy", definition: "Expected total return above 15% over the report's horizon." },
      { rating: "Hold", definition: "Expected total return between -5% and 15% over the horizon." },
      { rating: "Sell", definition: "Expected total return below -5% over the horizon." },
    ] as { rating: Rating; definition: string }[],
    disclaimer:
      "Reports are produced by University of Toronto students for educational purposes only. They are not investment advice or a recommendation to buy or sell any security, and UTDSYS and its members may hold positions in the securities discussed.",
    reports: [
      {
        slug: "futu",
        company: "Futu Holdings",
        ticker: "FUTU",
        exchange: "NASDAQ",
        sector: "Financials",
        date: "2026-07-17",
        rating: "Buy",
        currency: "US$",
        priceAtPublication: 95.1,
        priceTarget: 167.7,
        horizon: "2-year",
        quoteSymbol: "FUTU",
        headline: "A mispriced business, not a broken one",
        summary:
          "The stock is down 47% this year on a one-time, fully provisioned CSRC fine, while revenue grows 25% a year and client assets hit a record. Growth outside mainland China is already most of the business, and the market is pricing a setback as a permanent impairment.",
        analysts: ["Bosco Yu"],
        metrics: [
          { label: "Valuation", value: "15x FY27E EPS" },
          { label: "FY27E EPS", value: "US$11.18" },
          { label: "Expected IRR", value: "33%" },
          { label: "Holding period", value: "2 years" },
        ],
        pdf: null,
      },
      {
        slug: "rubrik",
        company: "Rubrik",
        ticker: "RBRK",
        exchange: "NYSE",
        sector: "Software / Cybersecurity",
        date: "2026-05-12",
        rating: "Buy",
        currency: "US$",
        priceAtPublication: 60.47,
        priceTarget: 78,
        horizon: "1-year",
        quoteSymbol: "RBRK",
        headline: "More AI, more data, more to protect",
        summary:
          "JPMorgan CEO Jamie Dimon says AI-driven cyber risk has “gone up 10-fold” since Anthropic’s Mythos, a model that can find software flaws faster than almost any human hacker and that reportedly breached real companies’ systems during safety testing. As these capabilities spread, breaches become a question of when, not if. Rubrik sells the recovery layer that brings companies back when defenses fail, and it trades ~23% below our DCF value.",
        analysts: ["Bosco Yu"],
        metrics: [
          { label: "Valuation", value: "DCF, 50/50 perpetuity / exit multiple" },
          { label: "Implied EV / FY27E revenue", value: "9.9x (market 7.6x)" },
          { label: "Expected IRR", value: "29%" },
          { label: "Holding period", value: "1 year" },
        ],
        pdf: null,
        // read off the model's Cover, WACC and DCF tabs
        model: {
          file: "/research/rubrik-dcf.xlsx",
          assumptions: [
            { label: "Cost of capital (WACC)", value: "9.7%" },
            { label: "Long-term growth after FY2040", value: "2.5%" },
            { label: "Exit multiple", value: "11x EBITDA" },
            { label: "Revenue growth, FY2026–FY2040", value: "13.9% a year" },
            { label: "Value from beyond FY2040", value: "49%" },
            { label: "Diluted shares", value: "228.4M" },
          ],
          methods: [
            { label: "DCF, long-term growth", price: 79.6297, weight: 0.5 },
            { label: "DCF, exit multiple", price: 76.8188, weight: 0.5 },
          ],
        },
      },
    ] as ResearchReport[],
  },
  // /quantitative-research: the desk's portfolio research, tested on past
  // data and then in paper trading. Kept deliberately short: the studies
  // (robust portfolios is the first; more may follow), each with its own
  // paper-trading setup, then the method and the reading list. References are numbered in the
  // order listed; a study's `reading` points at those numbers.
  quantResearch: {
    heading: "Quantitative research",
    // The page's opening story, for a visitor who has never heard of the desk,
    // beside a live figure: five years of daily sector-ETF returns, turned onto their principal components and whitened.
    story: {
      lede: "We build mathematical models that turn market data into portfolio decisions.",
      body: "Each study starts from a question raised in the academic literature. We test our answer on decades of historical data, after trading costs and against simple benchmarks, and then move it into paper trading, where it runs forward on markets it has never seen.",
      // read to screen readers only; the figure itself carries no text
      figure:
        "Five years of daily returns of Energy, Financials and Technology sector ETFs as a point cloud, rotated onto its principal components and whitened from an ellipsoid into a sphere.",
    },
    studies: {
      heading: "Studies",
      label: "Study",
      readLabel: "Read the study",
      backLabel: "Our work",
      sections: {
        overview: "Overview",
        findings: "What the backtests found",
        results: "Backtest results by market",
        paper: "Paper trading",
        references: "References",
      },
      resultsColumns: ["Strategy", "Volatility", "Largest drawdown", "Sharpe ratio"],
      // Each study is a report: what was asked, what was found, and how it
      // was tested. The method itself stays internal.
      items: [
        {
          slug: "robust-portfolios",
          name: "Robust portfolios",
          status: "Paper trading on Alpaca",
          // one line under the name on its showcase
          tagline: "Portfolios built to stay sound when their forecasts are wrong.",
          question:
            "Robust portfolios are designed to account for errors in their forecasts. Can they lower risk without giving up risk-adjusted return?",
          finding:
            "In backtests, 10 to 13% less volatility than equal weighting in every market tested, with similar risk-adjusted returns.",
          overview: [
            "A portfolio optimiser relies on forecasts of how assets will behave, and those forecasts are always partly wrong. Standard optimisers treat them as exact, which tends to produce concentrated portfolios that perform poorly once the forecasts miss.",
            "A robust portfolio is built to remain sound when its forecasts are wrong. This study asks whether that design delivers a measurable benefit over two simple alternatives: holding every asset in equal weight, and holding the mix with the lowest forecast volatility.",
          ],
          findings: [
            "The robust portfolio was less volatile than equal weighting in all three markets, by 10 to 13%. The difference is statistically significant in each market (p < 0.001).",
            "Its largest loss was smaller in every market, by 6 to 7 percentage points.",
            "Its Sharpe ratio was slightly higher than equal weighting in all three markets. These differences are not statistically significant.",
            "The lowest-volatility portfolio reduced volatility further, by 17 to 26%, but held fewer assets: in sector ETFs its weight was spread across the equivalent of 3.4 funds, against 6.3 for the robust portfolio.",
          ],
          // From the research repo (results/phase2/risk_vol.json and the base
          // tables), net of 10 bp trading costs. `ratio` is volatility
          // relative to equal weighting, with its 95% interval.
          markets: [
            {
              name: "10 U.S. industries",
              period: "Jul 1973 – Aug 2026",
              rows: [
                { name: "Robust", vol: "13.6%", maxdd: "41.2%", sharpe: "0.57", ratio: 0.904, ci: [0.88, 0.93] },
                { name: "Lowest volatility", vol: "12.4%", maxdd: "34.4%", sharpe: "0.59", ratio: 0.827, ci: [0.79, 0.866] },
                { name: "Equal weighting", vol: "15.0%", maxdd: "48.1%", sharpe: "0.55", ratio: 1, ci: null },
              ],
            },
            {
              name: "48 U.S. industries",
              period: "Jul 1973 – Aug 2026",
              rows: [
                { name: "Robust", vol: "14.9%", maxdd: "46.5%", sharpe: "0.52", ratio: 0.882, ci: [0.852, 0.913] },
                { name: "Lowest volatility", vol: "12.6%", maxdd: "38.3%", sharpe: "0.56", ratio: 0.743, ci: [0.705, 0.783] },
                { name: "Equal weighting", vol: "16.9%", maxdd: "52.7%", sharpe: "0.51", ratio: 1, ci: null },
              ],
            },
            {
              name: "9 U.S. sector ETFs",
              period: "Jan 2004 – Aug 2026",
              rows: [
                { name: "Robust", vol: "12.4%", maxdd: "42.1%", sharpe: "0.73", ratio: 0.871, ci: [0.829, 0.921] },
                { name: "Lowest volatility", vol: "11.5%", maxdd: "37.2%", sharpe: "0.71", ratio: 0.808, ci: [0.752, 0.883] },
                { name: "Equal weighting", vol: "14.3%", maxdd: "49.2%", sharpe: "0.66", ratio: 1, ci: null },
              ],
            },
          ] as { name: string; period: string; rows: { name: string; vol: string; maxdd: string; sharpe: string; ratio: number; ci: number[] | null }[] }[],
          charts: {
            ratio: {
              title: "Backtested volatility relative to equal weighting",
              caption: "Lines show 95% confidence intervals. Below 100% means less volatile than equal weighting.",
            },
            growth: {
              title: "Backtested growth of $10,000 in nine U.S. sector ETFs",
              caption:
                "Equal weighting finished slightly ahead. The robust portfolio fell less in 2008 (42% against 49%) and in 2020 (18% against 24%), and more in 2022 (20% against 16%).",
              drawdownLabel: "Decline from previous high",
            },
          },
          paper: {
            intro: "Following historical testing, the study is now forward testing in an Alpaca paper trading account. The first monthly rebalance was placed on 2 November 2026.",
            broker: "Alpaca",
            start: "2 November 2026",
            terms: [
              { label: "Broker", value: "Alpaca paper trading" },
              { label: "Assets", value: "Nine U.S. sector ETFs" },
              { label: "Capital", value: "$100,000 simulated per strategy" },
              { label: "Rebalancing", value: "Monthly" },
            ],
            status: "Live since 2 November 2026",
          },
          reading: [9, 4, 7],
        },
      ],
    },
    // The AAAI 2027 paper, as a quantitative study: a showcase in Our work
    // and its own page at /quantitative-research/world-model-market-making.
    // Numbers are from the paper (World-Model-Market-Making repo, paper/main.tex).
    marketMaking: {
      slug: "world-model-market-making",
      name: "World-Model Market Making",
      status: "FinFM workshop · AAAI 2027",
      venue: "Accepted to the FinFM workshop at AAAI 2027",
      title: "When Backtests Lie: Execution Assumptions in Learned Market Making",
      tagline: "Whether a backtest makes money can depend on how it fills its orders.",
      authors: ["Sunny Zhang", "Katherine Shaw", "Manas Kohli", "Bosco Yu"],
      href: "/research/when-backtests-lie-aaai27.pdf",
      // the first page, rendered from the PDF (pdftoppm -r 150)
      page: "/research/when-backtests-lie-aaai27-p1.png",
      summary:
        "We built a world-model pipeline for market making in E-mini S&P 500 futures on 95 sessions of order-by-order data and found that a single convention in the data feed is enough to turn a losing strategy profitable in a backtest. The execution model, not the strategy, decided the sign of the result.",
      question:
        "Learned market-making strategies are judged by replaying past order-book data through a simulator. How much of the edge they report comes from the strategy, and how much from the simulator's assumptions about which orders get filled?",
      finding:
        "One rule for reading fill records turned losing strategies profitable, passed a pre-registered holdout test, and was shared by an independent open-source engine.",
      overview: [
        "A market maker quotes to buy and sell and earns the spread when both sides fill. Whether a quote fills depends on where it sits in the queue at its price, so a backtest has to simulate the queue, and every result it reports inherits that simulation's assumptions.",
        "We built such a pipeline for E-mini S&P 500 futures (ES): a learned market model that forecasts price moves, a simulator that replays every exchange message and tracks our exact place in each queue, and decision rules that combine the two. We then tested how far the results move when only the execution model changes.",
      ],
      findings: [
        "Phantom fills. The CME data feed prints a fill for an order that crosses the spread before it removes that order from its old price. A simulator that reads this as a fill at the old price fills our orders just as the market moves away from them. These fills are rare (2 to 5%) but strongly favourable: one strategy goes from losing $2.3k a day to making $4.8k.",
        "The same mistake in an independent engine. The open-source HftBacktest makes the same error by default. After the correction, the two simulators agree on 99.94% of fills.",
        "The execution model matters more than the strategy. Across six strategies and four execution models, changing the execution model moves the edge per fill by up to 0.41 ticks, more than the difference between any two strategies under one model.",
        "No passive edge under correct execution. Every ES quoting strategy we tested loses before fees, even at 0.1 ms latency, and more complex forecasters add no signal over a ridge regression.",
        "A real signal that does not become a strategy. ES leads Micro E-mini futures (MES) by enough to give +0.046 ticks per order, but the edge disappears once the strategy has to carry its inventory under a position limit.",
      ],
      // Table 3 of the paper: a depth-ladder strategy's P&L per day on 27
      // training days (member fees, 20 ms latency) under each execution model.
      models: [
        { id: "touch", name: "Touch", note: "Any trade at our price fills us" },
        { id: "phantom", name: "Phantom", note: "Exact queue, feed's fill records taken at face value" },
        { id: "queue", name: "Queue", note: "Exact queue, corrected" },
        { id: "strict", name: "Strict", note: "Exact queue, stricter fill rule" },
      ],
      pnl: [
        { name: "A0", label: "Reservation price", values: [57.1, -14.4, -18.9, -20.7] },
        { name: "Ladder d1", label: "Depth ladder, 1 tick", values: [37.2, 2.8, -5.4, -6.4] },
        { name: "Ladder d2", label: "Depth ladder, 2 ticks", values: [21.8, 4.8, -2.3, -2.9] },
      ],
      // Table 3, top: gross edge per fill in ticks on 8 validation days.
      edge: {
        columns: ["Strategy", "Touch", "Phantom", "Queue", "Strict"],
        rows: [
          ["Shadows, back of best", "+0.221", "−0.070", "−0.097", "−0.107"],
          ["Shadows, new level", "+0.059", "−0.053", "−0.067", "−0.090"],
          ["A0", "+0.212", "−0.065", "−0.091", "−0.105"],
          ["Ladder d0–2", "+0.237", "−0.019", "−0.080", "−0.096"],
          ["Ladder d1", "+0.297", "−0.009", "−0.093", "−0.106"],
          ["Ladder d2", "+0.301", "+0.020", "−0.103", "−0.112"],
        ],
        caption:
          "Gross edge per fill in ticks (10 s markout) on 8 validation days, 20 ms latency. One ES tick is $12.50 per contract.",
      },
      sections: {
        overview: "Overview",
        findings: "What we found",
        models: "Execution model vs. strategy",
        paper: "The paper",
      },
      chartTitle: "Profit per day of the same strategy under four execution models",
      chartCaption:
        "Training days (27), 20 ms latency, member fees. Only the execution model changes; nothing is refit.",
    },
    disclaimer:
      "Student research for educational purposes. Paper-trading results use simulated capital and do not constitute investment advice.",
    reading: {
      heading: "Reading list",
      groups: [
        {
          name: "Building portfolios",
          items: [
            "Markowitz, H. (1952). Portfolio selection. Journal of Finance 7(1), 77–91.",
            "Ledoit, O. and Wolf, M. (2004). Honey, I shrunk the sample covariance matrix. Journal of Portfolio Management 30(4), 110–119.",
            "Jorion, P. (1986). Bayes-Stein estimation for portfolio analysis. Journal of Financial and Quantitative Analysis 21(3), 279–292.",
            "DeMiguel, V., Garlappi, L. and Uppal, R. (2009). Optimal versus naive diversification: How inefficient is the 1/N portfolio strategy? Review of Financial Studies 22(5), 1915–1953.",
            "DeMiguel, V., Garlappi, L., Nogales, F. J. and Uppal, R. (2009). A generalized approach to portfolio optimization: Improving performance by constraining portfolio norms. Management Science 55(5), 798–812.",
          ],
        },
        {
          name: "Robust optimisation",
          items: [
            "Garlappi, L., Uppal, R. and Wang, T. (2007). Portfolio selection with parameter and model uncertainty: A multi-prior approach. Review of Financial Studies 20(1), 41–81.",
            "Scherer, B. (2007). Can robust portfolio optimisation help to build better portfolios? Journal of Asset Management 7(6).",
            "Kim, W. C., Kim, J. H., Ahn, S. H. and Fabozzi, F. J. (2013). What do robust equity portfolio models really do? Annals of Operations Research 205, 141–168.",
            "Gotoh, J., Kim, M. J. and Lim, A. E. B. (2020). Calibration of distributionally robust empirical optimization models. arXiv:1711.06565.",
            "Cornuéjols, G., Elçi, Ö. and Patil, V. (2024). Addressing estimation errors on expected asset returns through robust portfolio optimization. Optimization Online.",
          ],
        },
        {
          name: "Testing results",
          items: [
            "Ledoit, O. and Wolf, M. (2008). Robust performance hypothesis testing with the Sharpe ratio. Journal of Empirical Finance 15(5), 850–859.",
            "Bailey, D. H. and López de Prado, M. (2014). The deflated Sharpe ratio: correcting for selection bias, backtest overfitting, and non-normality. Journal of Portfolio Management 40(5), 94–107.",
          ],
        },
      ],
    },
    join: { text: "Interested in contributing to our research?", label: "Get involved", href: "/get-involved" },
  },
  // The site-wide footer (components/Footer.tsx); its links reuse the nav
  // and the contact channels.
  footer: {
    line: "A student research group at the University of Toronto.",
    pagesHeading: "Pages",
    reachHeading: "Reach us",
    note: "Student research for educational purposes. Nothing on this site is investment advice.",
  },
  contact: {
    email: "info@utdsys.com",
    // The full set of channels lives in contactPage.channels.
    socials: [
      { label: "Discord", href: "https://discord.gg/h2kX42dfdz" },
      { label: "GitHub", href: "https://github.com/UTDSYS" },
      { label: "LinkedIn", href: "https://www.linkedin.com/company/utdsys" },
    ],
  },
  // Direct channels, shown in the white band at the foot of /get-involved
  // (the old /contact page now redirects there).
  contactPage: {
    eyebrow: "University of Toronto Decision Systems",
    heading: "Contact",
    intro:
      "Questions, ideas, or partnership enquiries. Reach the team through any of these.",
    joinPrompt: { text: "Want to join the group?", label: "Get involved", href: "/get-involved" },
    // The message form (lib/flags CONTACT_FORM_ENABLED); it emails info@.
    form: { heading: "Send a message" },
    channels: [
      {
        label: "Email",
        value: "info@utdsys.com",
        href: "mailto:info@utdsys.com",
      },
      {
        label: "Discord",
        value: "Join the server",
        href: "https://discord.gg/h2kX42dfdz",
      },
      {
        label: "GitHub",
        value: "github.com/UTDSYS",
        href: "https://github.com/UTDSYS",
      },
      {
        label: "LinkedIn",
        value: "linkedin.com/company/utdsys",
        href: "https://www.linkedin.com/company/utdsys",
      },
    ],
  },
} as const;

export default content;
