import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const sections = [
  {
    number: "01",
    title: "Overview",
    content: [
      "Auto-Vision is an AI-powered automotive platform designed to help users discover, compare, and understand vehicles.",
      "This Privacy Policy explains how information may be collected, processed, used, and protected when you interact with the Auto-Vision platform and its automotive intelligence features.",
    ],
  },
  {
    number: "02",
    title: "Information We Collect",
    content: [
      "Depending on how you use Auto-Vision, different types of information may be processed. This can include information provided when creating or using an account, vehicle searches, preferences, saved vehicles, comparisons, and other interactions with the platform.",
      "Information may also include vehicle-related information, AI conversations, uploaded images, and technical information required to operate the platform.",
    ],
  },
  {
    number: "03",
    title: "Vehicle & Search Activity",
    content: [
      "When you search for vehicles, view vehicle details, save vehicles, compare vehicles, or interact with recommendations, information about these interactions may be processed.",
      "This information can help Auto-Vision understand user preferences and provide more relevant vehicle discovery and recommendation features.",
    ],
  },
  {
    number: "04",
    title: "AI Interactions",
    content: [
      "Auto-Vision provides AI-powered features including an automotive chatbot, vehicle recommendations, price prediction, and other intelligent tools.",
      "Information submitted during interactions with these features may be processed to understand your requests and generate relevant responses, recommendations, comparisons, or predictions.",
    ],
  },
  {
    number: "05",
    title: "Uploaded Vehicle Images",
    content: [
      "Auto-Vision allows users to upload vehicle images for computer vision inspection.",
      "Uploaded images may be analyzed to identify visible vehicle issues such as scratches, dents, and other detectable characteristics.",
      "The quality and usefulness of an automated inspection can depend on image resolution, lighting, viewing angle, obstructions, and other factors.",
    ],
  },
  {
    number: "06",
    title: "How We Use Information",
    content: [
      "Information processed by Auto-Vision may be used to operate and provide the platform's features.",
      "This may include vehicle discovery, personalized recommendations, AI price prediction, automotive chatbot functionality, computer vision inspection, vehicle comparison, platform security, troubleshooting, and service improvement.",
    ],
  },
  {
    number: "07",
    title: "AI & Automated Processing",
    content: [
      "Several Auto-Vision features use artificial intelligence and automated processing.",
      "AI-generated recommendations, price predictions, chatbot responses, and computer vision results may not always be accurate or complete. These outputs are intended to assist users and should not be considered guaranteed facts.",
      "Users should independently verify important information before making significant vehicle-related decisions.",
    ],
  },
  {
    number: "08",
    title: "Information Sharing",
    content: [
      "Information may be processed by systems and service providers required to operate Auto-Vision and its features.",
      "Information may also be disclosed when reasonably necessary to comply with applicable legal requirements, protect the platform, investigate misuse, or protect the rights and safety of users and other parties.",
    ],
  },
  {
    number: "09",
    title: "Data Security",
    content: [
      "Auto-Vision aims to use reasonable measures to protect information processed through the platform against unauthorized access, misuse, alteration, disclosure, or loss.",
      "However, no internet-based system can guarantee absolute security. Users should also take appropriate steps to protect their accounts and avoid submitting unnecessary sensitive information.",
    ],
  },
  {
    number: "10",
    title: "Cookies & Similar Technologies",
    content: [
      "Auto-Vision may use cookies or similar technologies where necessary to support website functionality, sessions, preferences, security, and other platform operations.",
      "Depending on your browser or device, you may be able to manage certain cookie settings through your browser controls.",
    ],
  },
  {
    number: "11",
    title: "Your Privacy Choices",
    content: [
      "Where applicable, users may request access to, correction of, or deletion of information associated with their use of Auto-Vision.",
      "Privacy-related requests may require reasonable verification before they can be processed.",
    ],
  },
  {
    number: "12",
    title: "Data Retention",
    content: [
      "Information may be retained for as long as reasonably necessary to provide the relevant Auto-Vision features, maintain the platform, meet operational requirements, resolve disputes, enforce applicable terms, or comply with legal obligations.",
      "Retention periods may differ depending on the type of information and the reason it was collected or processed.",
    ],
  },
  {
    number: "13",
    title: "Children's Privacy",
    content: [
      "Auto-Vision is not intended to knowingly collect personal information from children where such collection is prohibited by applicable law.",
      "If you believe that a child has provided information to Auto-Vision without appropriate authorization, please contact the Auto-Vision team.",
    ],
  },
  {
    number: "14",
    title: "Changes to This Policy",
    content: [
      "This Privacy Policy may be updated as Auto-Vision develops new features, changes its technology, or responds to legal and operational requirements.",
      "When changes are made, the updated version will be published on this page together with a revised date.",
    ],
  },
  {
    number: "15",
    title: "Contact",
    content: [
      "If you have questions about this Privacy Policy or would like to make a privacy-related request, please contact the Auto-Vision team through the contact channels provided on the platform.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#050505] text-white">
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 -translate-y-0 rounded-full bg-red-900/20 blur-[160px]" />

        <div className="absolute bottom-[-300px] left-[-200px] h-[500px] w-[500px] rounded-full bg-red-950/10 blur-[140px]" />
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
              Privacy & Trust
            </span>
          </div>

          <h1 className="text-5xl font-semibold tracking-[-0.04em] md:text-7xl">
            Your privacy.
            <br />
            <span className="text-white/35">Our responsibility.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-7 text-white/50 md:text-base">
            Learn how Auto-Vision collects, uses, and protects information
            while you explore vehicles and use our intelligent automotive
            services.
          </p>

          <div className="mt-8 flex items-center gap-3 text-xs text-white/30">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            <span>Last updated: August 23, 2026</span>
          </div>
        </div>
      </section>

      {/* Privacy content */}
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