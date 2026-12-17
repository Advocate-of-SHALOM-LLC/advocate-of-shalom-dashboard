import { pipelineConfigured } from '../lib/pipeline';
import { firstLighthouse, lighthouseConfigured, runLighthouse, saveLighthouse, type Strategy } from '../lib/lighthouse';
import { currentMonth, monthBounds } from '../lib/report';

/**
 * Tests the live homepage with Google Lighthouse once a month. That test is
 * the one the month's own report shows (written early the month after), so
 * each report reflects the site going into its month.
 *
 * Runs daily from the 2nd and stops once the month has a test on both phone
 * and computer. Google's test occasionally fails to load a page; a device
 * that didn't finish is tested on a later run and saved together with the one
 * that did, under the original date (OVERVIEW-STANDARD.md, 6.1).
 *
 * Separate from the report on purpose: each test can take most of the time a
 * scheduled function is allowed. Scheduled functions run only on the
 * published production deploy.
 */
export default async () => {
  if (!lighthouseConfigured()) {
    console.log('Lighthouse check skipped: no PSI_API_KEY / GOOGLE_PAGESPEED_API_KEY or Google service account.');
    return new Response('not configured');
  }
  if (!pipelineConfigured()) return new Response('Pipeline connection not configured', { status: 500 });

  const { start, end } = monthBounds(currentMonth());
  const existing = await firstLighthouse(start, end);
  const missing = (['mobile', 'desktop'] as Strategy[]).filter((s) => !existing?.[s]);
  if (!missing.length) {
    console.log(`Lighthouse ${start.slice(0, 7)}: already tested; nothing to do.`);
    return new Response('done');
  }

  const check = await runLighthouse(missing);
  if (!check) return new Response('no result', { status: 502 });

  // A test takes most of a minute, and a scheduled function can occasionally
  // be started twice at once (Nov 2 2026 saved two tests 11s apart). Look
  // again before saving, so a run that finished first isn't duplicated.
  const latest = (await firstLighthouse(start, end)) ?? existing;
  const complete = {
    ...(latest ?? check),
    mobile: latest?.mobile ?? check.mobile,
    desktop: latest?.desktop ?? check.desktop,
  };
  if (latest && complete.mobile === latest.mobile && complete.desktop === latest.desktop) {
    console.log(`Lighthouse ${start.slice(0, 7)}: another run saved it first; nothing to add.`);
    return new Response('done');
  }
  await saveLighthouse(complete, check.checkedAt);
  console.log(`Lighthouse: mobile ${check.mobile?.scores.performance ?? '—'}, desktop ${check.desktop?.scores.performance ?? '—'}`);
  return new Response('saved');
};

// 14:00 UTC on the 2nd, then daily until the month's test is complete.
export const config = { schedule: '0 14 2-31 * *' };
