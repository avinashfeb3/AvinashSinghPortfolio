import {
  EXPERIENCES,
  PERSONAL_INFO,
  RESUME_DATA,
  RESUME_SKILL_GROUPS,
} from "../data/portfolio-data";

interface ResumeDraftExperience {
  role: string;
  company: string;
  location: string;
  period: string;
  employmentType: string;
  description: string;
  achievements: string;
  skills: string;
}

interface ResumeDraftEducation {
  degree: string;
  institution: string;
  location: string;
  period: string;
  grade: string;
}

interface ResumeDraftCertification {
  name: string;
  issuer: string;
  date: string;
}

interface ResumeDraft {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  summary: string;
  skills: { label: string; items: string }[];
  experience: ResumeDraftExperience[];
  education: ResumeDraftEducation[];
  certifications: ResumeDraftCertification[];
  languages: string;
}

type RGB = [number, number, number];

const TEXT: RGB = [17, 24, 39];
const MUTED: RGB = [75, 85, 99];
const FAINT: RGB = [107, 114, 128];
const RULE: RGB = [148, 163, 184];

const stripProtocol = (url: string) =>
  url
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/+$/, "");

/** Snapshots the portfolio data into the flat structure used by the PDF. */
function buildResumeDraft(): ResumeDraft {
  return {
    name: PERSONAL_INFO.name,
    title: PERSONAL_INFO.title,
    email: PERSONAL_INFO.email,
    phone: PERSONAL_INFO.phone,
    location: PERSONAL_INFO.location,
    linkedin: stripProtocol(PERSONAL_INFO.linkedin),
    github: stripProtocol(PERSONAL_INFO.github),
    summary: RESUME_DATA.summary,
    skills: RESUME_SKILL_GROUPS.map((group) => ({
      label: group.label,
      items: group.items.join(", "),
    })),
    experience: EXPERIENCES.filter(
      (exp) => exp.employmentType !== "Education",
    ).map((exp) => ({
      role: exp.role,
      company: exp.company,
      location: exp.location,
      period: exp.period,
      employmentType: exp.employmentType ?? "",
      description: exp.description,
      achievements: exp.achievements.join("\n"),
      skills: exp.skills.join(", "),
    })),
    education: RESUME_DATA.education.map((edu) => ({
      degree: edu.degree,
      institution: edu.institution,
      location: edu.location,
      period: edu.period,
      grade: edu.grade,
    })),
    certifications: RESUME_DATA.certifications.map((cert) => ({
      name: cert.name,
      issuer: cert.issuer,
      date: cert.date,
    })),
    languages: RESUME_DATA.languages
      .map((language) => `${language.name} (${language.level})`)
      .join(", "),
  };
}

/**
 * Builds a single-column, text-only (selectable) A4 PDF so applicant tracking
 * systems can parse the resume reliably. No tables, columns, icons or text
 * boxes are used, and every section follows standard ATS headings.
 */
export async function downloadAtsResume(): Promise<void> {
  const draft = buildResumeDraft();
  const { jsPDF } = await import("jspdf");

  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 46;
  const contentWidth = pageWidth - margin * 2;
  const bottom = pageHeight - margin;
  let y = margin;

  const setColor = (color: RGB) => doc.setTextColor(color[0], color[1], color[2]);

  // Keep the PDF text ASCII-only so every ATS parser reads dates and dashes
  // correctly (standard PDF fonts can otherwise emit odd characters for
  // typographic quotes, dashes and ellipses).
  const clean = (value: string) =>
    value
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014]/g, "-")
      .replace(/\u2026/g, "...");

  const ensure = (height: number) => {
    if (y + height > bottom) {
      doc.addPage();
      y = margin;
    }
  };

  const write = (
    value: string,
    options: {
      size?: number;
      bold?: boolean;
      color?: RGB;
      indent?: number;
      lineFactor?: number;
      gapAfter?: number;
    } = {},
  ) => {
    if (!value.trim()) return;

    const {
      size = 10,
      bold = false,
      color = TEXT,
      indent = 0,
      lineFactor = 1.34,
      gapAfter = 0,
    } = options;

    const lines: string[] = doc.splitTextToSize(clean(value), contentWidth - indent);
    const lineHeight = size * lineFactor;

    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);

    lines.forEach((line) => {
      ensure(lineHeight);
      setColor(color);
      doc.text(line, margin + indent, y, { baseline: "top" });
      y += lineHeight;
    });

    y += gapAfter;
  };

  const bullet = (value: string, indent = 14) => {
    if (!value.trim()) return;

    const lineHeight = 13.4;
    const lines: string[] = doc.splitTextToSize(
      clean(value),
      contentWidth - indent - 10,
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    lines.forEach((line, index) => {
      ensure(lineHeight);
      setColor(TEXT);
      if (index === 0) doc.text("-", margin + 2, y, { baseline: "top" });
      doc.text(line, margin + indent, y, { baseline: "top" });
      y += lineHeight;
    });
  };

  const section = (title: string) => {
    y += 8;
    ensure(30);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    setColor(TEXT);
    doc.text(title.toUpperCase(), margin, y, { baseline: "top", charSpace: 0.8 });
    y += 14;
    doc.setDrawColor(...RULE);
    doc.setLineWidth(0.6);
    doc.line(margin, y, pageWidth - margin, y);
    y += 11;
  };

  const row = (left: string, right: string) => {
    if (!left.trim() && !right.trim()) return;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    setColor(TEXT);
    doc.text(clean(left), margin, y, { baseline: "top" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    setColor(MUTED);
    doc.text(clean(right), pageWidth - margin, y, {
      baseline: "top",
      align: "right",
    });
    y += 14;
  };

  const contactLine = (value: string) => {
    if (!value.trim()) return;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    setColor(MUTED);
    doc.text(clean(value), margin, y, { baseline: "top" });
    y += 12;
  };

  // ---------------------------------------------------------------------------
  // Header
  // ---------------------------------------------------------------------------
  doc.setProperties({
    title: `${draft.name} - Resume`,
    subject: "Resume",
    author: draft.name,
    keywords:
      "Full-Stack Developer, Web Developer, Laravel, PHP, React, Next.js, Node.js, MySQL, AWS, cPanel, Hostinger, AI-Assisted Development",
    creator: draft.name,
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(21);
  setColor(TEXT);
  doc.text(clean(draft.name), margin, y, { baseline: "top" });
  y += 26;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  setColor(MUTED);
  doc.text(clean(draft.title), margin, y, { baseline: "top" });
  y += 16;

  contactLine(
    [draft.location, draft.phone, draft.email].filter(Boolean).join(" | "),
  );

  const links: string[] = [];
  if (draft.linkedin.trim()) links.push(clean(draft.linkedin));
  if (draft.github.trim()) links.push(clean(draft.github));
  contactLine(links.join(" | "));

  y += 2;
  doc.setDrawColor(...RULE);
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);
  y += 4;

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------
  if (draft.summary.trim()) {
    section("Professional Summary");
    write(draft.summary);
  }

  // ---------------------------------------------------------------------------
  // Skills
  // ---------------------------------------------------------------------------
  const skillGroups = draft.skills
    .map((group) => ({
      label: group.label.trim(),
      items: group.items
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    }))
    .filter((group) => group.label && group.items.length);

  if (skillGroups.length) {
    section("Technical Skills");
    skillGroups.forEach((group) => {
      write(`${group.label}: ${group.items.join(", ")}`, { gapAfter: 2 });
    });
  }

  // ---------------------------------------------------------------------------
  // Experience
  // ---------------------------------------------------------------------------
  if (draft.experience.length) {
    section("Professional Experience");

    draft.experience.forEach((exp) => {
      const achievements = exp.achievements
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);

      ensure(70);
      row(exp.role, exp.period);

      const meta = [exp.company, exp.location, exp.employmentType]
        .filter((part) => part.trim())
        .join(" | ");
      write(meta, { size: 9.5, color: MUTED, gapAfter: 2 });

      if (exp.description.trim()) write(exp.description, { gapAfter: 3 });
      achievements.forEach((achievement) => bullet(achievement));
      if (exp.skills.trim()) {
        write(`Technologies: ${exp.skills}`, { size: 9.5, color: MUTED });
      }
      y += 10;
    });
  }

  // ---------------------------------------------------------------------------
  // Education
  // ---------------------------------------------------------------------------
  if (draft.education.length) {
    section("Education");

    draft.education.forEach((edu) => {
      ensure(48);
      row(edu.degree, edu.period);
      const meta = [edu.institution, edu.location]
        .filter((part) => part.trim())
        .join(" | ");
      write(meta, { size: 9.5, color: MUTED });
      if (edu.grade.trim()) write(edu.grade, { size: 9.5, color: MUTED });
      y += 6;
    });
  }

  // ---------------------------------------------------------------------------
  // Certifications
  // ---------------------------------------------------------------------------
  if (draft.certifications.length) {
    section("Certifications");
    draft.certifications.forEach((cert) => {
      const meta = [cert.issuer, cert.date ? `(${cert.date})` : ""]
        .filter((part) => part.trim())
        .join(" ");
      bullet([cert.name, meta].filter((part) => part.trim()).join(" - "));
    });
  }

  // ---------------------------------------------------------------------------
  // Languages
  // ---------------------------------------------------------------------------
  if (draft.languages.trim()) {
    section("Languages");
    write(draft.languages);
  }

  // ---------------------------------------------------------------------------
  // Footer with page numbers
  // ---------------------------------------------------------------------------
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    setColor(FAINT);
    doc.text(`${clean(draft.name)} - Resume`, margin, pageHeight - 24, {
      baseline: "top",
    });
    doc.text(`Page ${page} of ${pageCount}`, pageWidth - margin, pageHeight - 24, {
      baseline: "top",
      align: "right",
    });
  }

  doc.save(`${draft.name.trim().replace(/\s+/g, "-") || "Resume"}-Resume.pdf`);
}
