import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const sections = [
  {
    number: "01",
    title: "Acceptance of Terms",
    content: [
      "These Terms & Conditions govern your access to and use of the Auto-Vision platform and its automotive intelligence features.",
      "By accessing or using Auto-Vision, you agree to comply with these Terms. If you do not agree with these Terms, you should not use the platform.",
    ],
  },
  {
    number: "02",
    title: "About Auto-Vision",
    content: [
      "Auto-Vision is an automotive intelligence platform designed to help users discover, compare, and understand vehicles.",
      "The platform may provide vehicle marketplace functionality, AI price prediction, personalized recommendations, an automotive chatbot, computer vision inspection, and vehicle comparison tools.",
      "Auto-Vision provides information and decision-support tools and does not replace professional automotive, financial, legal, or other specialist services.",
    ],
  },
  {
    number: "03",
    title: "Vehicle Marketplace",
    content: [
      "Auto-Vision may display vehicles together with information such as specifications, prices, images, descriptions, and condition information.",
      "Although we aim to provide useful and accurate information, vehicle information may change or contain errors. Users should independently verify important details before making a purchase decision.",
    ],
  },
  {
    number: "04",
    title: "Vehicle Purchases",
    content: [
      "Auto-Vision does not guarantee that a vehicle displayed on the platform remains available or that its displayed price, condition, specifications, or other information is current.",
      "Before purchasing a vehicle, users should perform appropriate inspections and verify ownership, documentation, history, condition, pricing, and other relevant information.",
    ],
  },
  {
    number: "05",
    title: "AI Price Prediction",
    content: [
      "Auto-Vision may generate estimated market prices, price ranges, confidence information, and factors that influence predictions.",
      "These results are estimates generated from available information and should not be considered guaranteed market values, purchase offers, or professional valuations.",
      "Actual vehicle prices may differ due to market conditions, location, vehicle history, condition, demand, modifications, documentation, and other factors.",
    ],
  },
  {
    number: "06",
    title: "AI Recommendations",
    content: [
      "Auto-Vision may recommend vehicles based on user preferences, vehicle characteristics, searches, and interactions.",
      "Recommendation scores and suggested vehicles are intended to assist with discovery and do not guarantee that a vehicle is suitable for a user's individual needs or circumstances.",
    ],
  },
  {
    number: "07",
    title: "AI Automotive Chatbot",
    content: [
      "The Auto-Vision automotive chatbot may answer automotive questions, search for vehicles, recommend vehicles, and assist with vehicle comparisons.",
      "AI-generated responses may contain inaccurate, incomplete, or outdated information. Users should independently verify important information before relying on it for a purchase or other significant decision.",
    ],
  },
  {
    number: "08",
    title: "Computer Vision Inspection",
    content: [
      "Auto-Vision may analyze uploaded vehicle images to identify visible damage such as scratches, dents, and other detectable issues.",
      "Computer vision results depend on the quality and content of the submitted images. Issues that are hidden, mechanically based, or visually undetectable may not be identified.",
      "Inspection results and condition scores are AI-assisted assessments and should not be considered professional mechanical inspections.",
    ],
  },
  {
    number: "09",
    title: "Vehicle Comparison",
    content: [
      "Auto-Vision may allow users to compare vehicles using available specifications, prices, predicted market values, condition information, and other data.",
      "Comparison results are provided for informational purposes. Users remain responsible for evaluating which vehicle best meets their individual requirements.",
    ],
  },
  {
    number: "10",
    title: "User Responsibilities",
    content: [
      "Users are responsible for using Auto-Vision lawfully and responsibly.",
      "Information submitted to the platform should not intentionally misrepresent a user, vehicle, or other relevant information.",
      "Users are also responsible for protecting their account credentials and preventing unauthorized use of their account.",
    ],
  },
  {
    number: "11",
    title: "Prohibited Activities",
    content: [
      "Users must not attempt to gain unauthorized access to Auto-Vision, interfere with platform operations, introduce malicious software, abuse automated systems, impersonate another person, or manipulate platform functionality.",
      "Auto-Vision may restrict access where there is reasonable evidence of misuse, abuse, security threats, or violations of these Terms.",
    ],
  },
  {
    number: "12",
    title: "Intellectual Property",
    content: [
      "The Auto-Vision platform, including its software, interface, branding, logos, visual design, original text, graphics, and other protected materials, may be protected by applicable intellectual property laws.",
      "Users may not reproduce, redistribute, modify, sell, or create unauthorized derivative works from protected Auto-Vision materials.",
    ],
  },
  {
    number: "13",
    title: "Third-Party Services",
    content: [
      "Certain Auto-Vision features may depend on external technologies, services, APIs, hosting infrastructure, AI systems, or other third-party services.",
      "Third-party services may have their own terms, policies, availability limitations, and practices that are outside the direct control of Auto-Vision.",
    ],
  },
  {
    number: "14",
    title: "Service Availability",
    content: [
      "Auto-Vision aims to provide a reliable service but does not guarantee that the platform will always be available, uninterrupted, error-free, or completely secure.",
      "Features may be changed, temporarily unavailable, suspended, or discontinued as the platform develops or when maintenance and security requirements require changes.",
    ],
  },
  {
    number: "15",
    title: "AI Disclaimer",
    content: [
      "AI-generated information is intended to provide assistance and general decision-support information.",
      "Price predictions, recommendations, chatbot responses, and computer vision results should not replace professional automotive inspection, financial advice, legal advice, or other specialist services.",
    ],
  },
  {
    number: "16",
    title: "Limitation of Liability",
    content: [
      "To the extent permitted by applicable law, Auto-Vision is not responsible for losses resulting from reliance on inaccurate vehicle information, AI-generated results, marketplace data, service interruptions, or decisions made using information provided by the platform.",
      "Nothing in these Terms is intended to exclude or limit liability where such limitation is prohibited by applicable law.",
    ],
  },
  {
    number: "17",
    title: "Account Suspension or Termination",
    content: [
      "Auto-Vision may suspend or terminate access to an account or specific features where necessary to protect the platform, users, third parties, or the integrity of the service.",
      "Users may also stop using Auto-Vision at any time.",
    ],
  },
  {
    number: "18",
    title: "Changes to These Terms",
    content: [
      "These Terms may be updated as Auto-Vision develops new functionality, changes its services, or responds to legal and operational requirements.",
      "Updated Terms will be published on this page together with the relevant revision date.",
    ],
  },
  {
    number: "19",
    title: "Contact",
    content: [
      "If you have questions about these Terms or your use of Auto-Vision, please contact the Auto-Vision team through the contact channels provided on the platform.",
    ],
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#050505] text-white">
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />

        <div className="absolute bottom-[-300px] right-[-200px] h-[500px] w-[500px] rounded-full bg-red-950/10 blur-[140px]" />
      </div>

      {/* Navbar */}
      <header className="relative z-20 border-b border-white/10">
        <Navbar />
      </header>

      {/* Hero */}
      <section className="relative mx-auto max-w-7xl px-6 pb-16 pt-20 lg:px-8 lg:pb-20">
        <div className="max-w-4xl">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-red-500" />

            <span className="text-xs uppercase tracking-[0.3em] text-red-400">
              Terms & Conditions
            </span>
          </div>

          <h1 className="text-5xl font-semibold tracking-[-0.04em] md:text-7xl">
            Clear rules.
            <br />
            <span className="text-white/35">Better experiences.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-7 text-white/50 md:text-base">
            The terms, responsibilities, and conditions that apply when using
            the Auto-Vision automotive intelligence platform.
          </p>

          <div className="mt-8 flex items-center gap-3 text-xs text-white/30">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            <span>Last updated: August 23, 2026</span>
          </div>
        </div>
      </section>

      {/* Terms content */}
      <section className="relative mx-auto max-w-7xl px-6 pb-24 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-20">
          {/* Side navigation */}
          <aside className="hidden lg:block">
            <div className="sticky top-8 border-l border-white/10 pl-6">
              <p className="mb-6 text-[10px] uppercase tracking-[0.25em] text-white/30">
                On this page
              </p>

              <nav className="space-y-3">
                {sections.map((section) => (
                  <a
                    key={section.number}
                    href={`#section-${section.number}`}
                    className="group flex items-start gap-3 text-xs leading-5 text-white/30 transition hover:text-white"
                  >
                    <span className="font-mono text-[9px] text-white/20 transition group-hover:text-red-400">
                      {section.number}
                    </span>

                    <span>{section.title}</span>
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Main document */}
          <div className="max-w-3xl">
            {sections.map((section, index) => (
              <article
                key={section.number}
                id={`section-${section.number}`}
                className="scroll-mt-10"
              >
                <div className="flex gap-5 md:gap-8">
                  <span className="pt-1 font-mono text-[10px] tracking-widest text-red-400">
                    {section.number}
                  </span>

                  <div className="flex-1">
                    <h2 className="text-2xl font-medium tracking-[-0.02em] md:text-3xl">
                      {section.title}
                    </h2>

                    <div className="mt-6 space-y-4">
                      {section.content.map((paragraph, paragraphIndex) => (
                        <p
                          key={paragraphIndex}
                          className="text-sm leading-7 text-white/45 md:text-[15px]"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                {index !== sections.length - 1 && (
                  <div className="my-10 border-t border-white/10 md:my-12" />
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}