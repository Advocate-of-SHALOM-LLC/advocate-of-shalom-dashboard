/**
 * What was done on the website each month, in words for the client. The
 * "From Eric" card shows the newest month, and each monthly report shows its
 * own. Add to the month's list as work goes live and change `updated`; start a
 * new entry when the month changes.
 *
 * The client reads this, and the repo is public: no internal notes here.
 */
export interface MaintenanceNote {
  /** YYYY-MM */
  month: string;
  /** YYYY-MM-DD, the day this entry last changed. */
  updated: string;
  done: string[];
  /** What comes next, or what would help. No maintenance date: the card shows it from the calendar. */
  next?: string;
}

export const maintenanceNotes: MaintenanceNote[] = [
  {
    month: '2026-12',
    updated: '2026-12-17',
    done: [
      'Only you and I can open your dashboard now, and the website editor has extra protection too.',
      'Your contact form now filters out spam. Anything suspicious goes to Archived in Form Submissions, so nothing is lost.',
      'Links to your website shared on Facebook or LinkedIn now show your picture and description.',
      'Your privacy policy now matches exactly how the site handles visitor information.',
      'Your business name reads "Advocate of SHALOM" everywhere, and your hours show Mountain Time.',
      'Installed security updates across your site, editor and dashboard.',
    ],
    next: "In January I'll refine the wording on your home page and in Google search results so they speak directly to the people you want to reach, and take a closer look at how your site shows up in Google searches. Your December report arrives in early January, with your first full month of accurate visitor numbers.",
  },
];

/** One month's note, for its report. */
export const noteForMonth = (month: string) => maintenanceNotes.find((n) => n.month === month) ?? null;

/** The newest note that isn't for a month still ahead. */
export function latestNote(today = new Date()): MaintenanceNote | null {
  const current = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  return maintenanceNotes
    .filter((n) => n.month <= current)
    .reduce<MaintenanceNote | null>((a, b) => (!a || b.month > a.month ? b : a), null);
}
