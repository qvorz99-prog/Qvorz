import { getSettings, SETTING_DEFS } from "@/lib/settings";
import { requireAdmin } from "@/lib/admin";
import { saveSettings } from "../../actions";

export const dynamic = "force-dynamic";

export default async function SettingsAdmin({ searchParams }: { searchParams: { saved?: string } }) {
  await requireAdmin();
  const values = await getSettings();
  const groups: Record<string, typeof SETTING_DEFS> = {};
  for (const d of SETTING_DEFS) (groups[d.group] ||= []).push(d);

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-4xl">Site text</h1>
      <p className="mt-2 text-sm text-clay">
        Every heading and line on the website lives here. Change anything and press Save at the bottom.
        Clear a box to go back to the original text.
      </p>
      {searchParams.saved && (
        <p role="status" className="mt-4 border-l-4 border-emerald-700 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900">
          Saved. The website is updated.
        </p>
      )}

      <form action={saveSettings} className="mt-8 space-y-12 pb-28">
        {Object.entries(groups).map(([group, defs]) => (
          <fieldset key={group} className="space-y-6 border-t-2 border-ink pt-4">
            <legend className="pr-3 font-display text-2xl">{group}</legend>
            {defs.map((d) => (
              <div key={d.key}>
                <label className="label" htmlFor={d.key}>{d.label}</label>
                {d.long ? (
                  <textarea id={d.key} name={d.key} rows={d.value.length > 90 ? 4 : 3} defaultValue={values[d.key]} className="field resize-y" />
                ) : (
                  <input id={d.key} name={d.key} defaultValue={values[d.key]} className="field" />
                )}
              </div>
            ))}
          </fieldset>
        ))}

        <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-paper px-5 py-4 md:left-56 md:px-10">
          <button className="btn px-10">Save all text</button>
        </div>
      </form>
    </div>
  );
}
