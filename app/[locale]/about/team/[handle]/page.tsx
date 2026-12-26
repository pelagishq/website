import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {getTranslations} from "next-intl/server";
import {
  baseUrl,
  breadcrumbSchema,
  generateSiteMetadata,
  getLangBaseUrl,
  getLocalizedUrl,
  safeJsonLd,
  socialAccountUrl,
  teams as teamRawData,
} from "@/lib/utils";
import {i18n} from "@/i18n/i18n";
import {CopyHandleButton} from "./CopyHandleButton";

type Props = {
  params: Promise<{locale: string; handle: string}>;
};

type TeamMember = (typeof teamRawData)[number];

function normalizeHandle(raw: string): string {
  return decodeURIComponent(raw).replace(/^@/, "").trim().toLowerCase();
}

function getMemberByHandle(rawHandle: string): TeamMember | undefined {
  const normalized = normalizeHandle(rawHandle);
  return teamRawData.find((member) => member.handle.toLowerCase() === normalized);
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function resolveSocialUrls(member: TeamMember): string[] {
  return (
    member.socialAccounts
      ?.map((s) => {
        if (!s.url) return "";
        if (s.url.startsWith("http://") || s.url.startsWith("https://")) return s.url;
        return socialAccountUrl(s._type, s.url, member.title).url || "";
      })
      .filter((url): url is string => Boolean(url) && !url.startsWith("mailto:")) ?? []
  );
}

export function generateStaticParams() {
  return i18n.locales.flatMap((locale) =>
    teamRawData.flatMap((member) => [
      {locale, handle: `@${member.handle}`},
      {locale, handle: member.handle},
    ])
  );
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {locale, handle} = await params;
  const member = getMemberByHandle(handle);

  if (!member) {
    return {
      title: "Profile Not Found - Pelagis",
      robots: {index: false, follow: false},
    };
  }

  const r = await getTranslations({locale, namespace: "team.roles"});
  const roleLabel = r(member.roleKey);
  const canonicalHandle = `@${member.handle}`;
  const relativePath = `about/team/${canonicalHandle}`;
  const pageUrl = `${getLangBaseUrl(locale)}/${relativePath}`;

  const languages = Object.fromEntries(
    i18n.locales.map((lang) => [lang, getLocalizedUrl(lang, relativePath)])
  );

  const baseMetadata = generateSiteMetadata({
    title: `${member.title} (${canonicalHandle}) - Pelagis`,
    description: `${member.title} — ${roleLabel} · Pelagis`,
    url: pageUrl,
    locale,
  });

  return {
    ...baseMetadata,
    alternates: {
      ...baseMetadata.alternates,
      canonical: pageUrl,
      languages: {
        "x-default": getLocalizedUrl("en", relativePath),
        ...languages,
      },
    },
  };
}

export default async function TeamMemberPage({params}: Props) {
  const {locale, handle} = await params;
  const member = getMemberByHandle(handle);

  if (!member) {
    notFound();
  }

  const t = await getTranslations({locale, namespace: "team"});
  const r = await getTranslations({locale, namespace: "team.roles"});

  const roleLabel = r(member.roleKey);
  const canonicalHandle = `@${member.handle}`;
  const profilePath = `/about/team/${canonicalHandle}`;
  const profileUrl = getLocalizedUrl(locale, `about/team/${canonicalHandle}`);
  const personId = `${baseUrl}#person-${member.handle}`;
  const organizationId = `${baseUrl}#organization`;
  const sameAs = resolveSocialUrls(member);

  const memberSchemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${profileUrl}#profilepage`,
        url: profileUrl,
        inLanguage: locale,
        mainEntity: {"@id": personId},
      },
      {
        "@type": "Person",
        "@id": personId,
        name: member.title,
        jobTitle: roleLabel,
        identifier: member.handle,
        alternateName: member.handle,
        url: profileUrl,
        ...(member.email ? {email: `mailto:${member.email}`} : {}),
        worksFor: {"@id": organizationId},
        ...(sameAs.length > 0 ? {sameAs} : {}),
      },
    ],
  };

  const breadcrumbs = breadcrumbSchema([
    {name: "Home", path: "/"},
    {name: "About", path: "/about"},
    {name: "Team", path: "/about/team"},
    {name: member.title, path: profilePath},
  ]);

  return (
    <>
      <script
        id={`pelagishq-team-member-${member.handle}-schema`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: safeJsonLd(memberSchemaData)}}
      />
      <script
        id={`pelagishq-team-member-${member.handle}-breadcrumb`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: safeJsonLd(breadcrumbs)}}
      />

      <section
        id="team-member"
        aria-labelledby="member-heading"
        className="relative min-h-[70vh] bg-[#0a0a0a] text-[#e8e8e8] py-20 sm:py-24 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 h-80 w-[44rem] rounded-full bg-[var(--accent-cyan)]/10 blur-3xl"
        />

        <div className="relative container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-8">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-[#9ca3af]">
              <Link href={`/${locale}`} className="hover:text-white transition-colors">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link href={`/${locale}/about/team`} className="hover:text-white transition-colors">
                {t("heading")}
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[var(--accent-cyan)] font-mono font-medium">
                {canonicalHandle}
              </span>
            </nav>

            <article className="rounded-3xl bg-white/[0.04] border border-white/10 p-7 sm:p-10 backdrop-blur-md shadow-2xl">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-7 text-center sm:text-left">
                <div className="relative shrink-0">
                  <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-[var(--accent-cyan)]/25 via-white/10 to-white/[0.03] border border-[var(--accent-cyan)]/40 flex items-center justify-center text-2xl font-bold tracking-tight text-white">
                    {getInitials(member.title)}
                  </div>
                  <span className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 px-2.5 py-0.5 text-[11px] font-mono uppercase tracking-wider text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Verified
                  </span>
                </div>

                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs font-mono text-[#d1d5db]">
                      {canonicalHandle}
                    </span>
                    <CopyHandleButton value={profileUrl} label="Copy URL" />
                  </div>

                  <h1 id="member-heading" className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    {member.title}
                  </h1>

                  <p className="text-base sm:text-lg font-medium text-owt1">
                    {roleLabel}
                  </p>

                  <div className="pt-2 flex flex-wrap justify-center sm:justify-start items-center gap-3">
                    {member.email && (
                      <a
                        href={`mailto:${member.email}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-sm font-medium text-white hover:border-[var(--accent-cyan)]/50 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cyan)]"
                      >
                        <span>{member.email}</span>
                      </a>
                    )}
                    <Link
                      href={`/${locale}/about/team`}
                      className="inline-flex items-center gap-2 rounded-xl bg-white/[0.03] border border-white/10 px-4 py-2.5 text-sm text-[#d1d5db] hover:text-white hover:border-white/25 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cyan)]"
                    >
                      ← {t("heading")}
                    </Link>
                  </div>
                </div>
              </div>

              {member.socialAccounts?.length > 0 && (
                <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-[#9ca3af]">
                    Connected Identities
                  </span>
                  <div className="flex flex-wrap justify-center sm:justify-end items-center gap-2.5">
                    {member.socialAccounts.map((socialAccount) => {
                      const output = socialAccountUrl(
                        socialAccount._type,
                        socialAccount.url,
                        member.title,
                        "w-5 h-5 " +
                          (socialAccount._type === "crunchbase_person"
                            ? "bg-white rounded-sm p-0.5"
                            : "")
                      );
                      if (!output?.url) return null;

                      return (
                        <a
                          key={`${member.handle}-${socialAccount._type}`}
                          href={output.url}
                          title={output.label}
                          aria-label={output.label}
                          target="_blank"
                          rel="me noopener noreferrer"
                          className="min-h-[44px] min-w-[44px] w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#b8b8b8] hover:text-white hover:border-[var(--accent-cyan)]/40 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cyan)]"
                        >
                          {output.icon}
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </article>
          </div>
        </div>
      </section>
    </>
  );
}