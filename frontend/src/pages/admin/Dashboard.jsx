import { useState } from 'react';
import { Link } from 'react-router';
import { titleCase } from '../../utils/format.js';
import { ErrorNote, PageTitle, useLoad } from './ui.jsx';

const names = { 'employer-enquiries': 'Employer enquiries', 'hr-enquiries': 'HR enquiries', candidates: 'Candidates', 'contact-messages': 'Messages' };
const day = (iso) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso));

// One series per chart, so one hue. The tooltip and the data table carry exact values.
function DailyBars({ days, values, label }) {
  const [active, setActive] = useState(null);
  const max = Math.max(...values, 1);
  return (
    <div className="relative mt-5" onPointerLeave={() => setActive(null)}>
      <div className="flex h-20 items-end border-b border-[#8a99ae]" role="img" aria-label={`${label}: ${values.reduce((a, b) => a + b, 0)} in the last ${days.length} days, highest day ${max}`}>
        {values.map((v, i) => (
          <div key={days[i]} onPointerEnter={() => setActive(i)} className="flex h-full grow basis-0 items-end px-px">
            <div className={`w-full rounded-t-[3px] ${active === i ? 'bg-blue' : 'bg-electric'}`} style={{ height: v ? `${Math.max(6, (v / max) * 100)}%` : 0 }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-[#5b6980]"><span>{day(days[0])}</span><span>{day(days.at(-1))}</span></div>
      {active !== null && (
        <p className="pointer-events-none absolute -top-9 -translate-x-1/2 whitespace-nowrap rounded bg-navy px-2.5 py-1 text-sm text-white" style={{ left: `clamp(3.5rem, ${((active + 0.5) / days.length) * 100}%, calc(100% - 3.5rem))` }}>
          <strong className="font-semibold">{values[active]}</strong> on {day(days[active])}
        </p>
      )}
    </div>
  );
}

function Area({ name, area, days }) {
  const month = area.daily.reduce((a, b) => a + b, 0);
  return (
    <section className="rounded-(--radius-panel) bg-white p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg"><Link to={`/admin/${name}`} className="underline-offset-4 hover:underline">{names[name]}</Link></h2>
        {area.byStatus.NEW > 0 && <Link to={`/admin/${name}?status=NEW`} className="link text-sm font-medium">{area.byStatus.NEW} new</Link>}
      </div>
      <p className="mt-2 font-display text-4xl font-semibold">{month}</p>
      <p className="text-sm text-[#5b6980]">in the last 30 days, {area.total} in total</p>
      <DailyBars days={days} values={area.daily} label={names[name]} />
      <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {Object.entries(area.byStatus).filter(([, n]) => n).map(([s, n]) => <li key={s}><Link to={`/admin/${name}?status=${s}`} className="text-[#5b6980] hover:underline">{titleCase(s)} <strong className="font-semibold text-ink">{n}</strong></Link></li>)}
      </ul>
    </section>
  );
}

export function Dashboard() {
  const { data, error, reload } = useLoad('/admin/dashboard');
  return (
    <>
      <PageTitle>Dashboard</PageTitle>
      <ErrorNote error={error} retry={reload} />
      {!data && !error && <p role="status">Loading…</p>}
      {data && (
        <>
          <div className="grid gap-5 xl:grid-cols-2">{Object.entries(data.areas).map(([k, a]) => <Area key={k} name={k} area={a} days={data.days} />)}</div>
          <div className="mt-5 grid gap-5 xl:grid-cols-2">
            {data.topTechnologies.length > 0 && (
              <section className="rounded-(--radius-panel) bg-white p-6">
                <h2 className="text-lg">Most requested technologies</h2>
                <p className="text-sm text-[#5b6980]">Number of employer enquiries that mention each one</p>
                <ul className="mt-5 grid gap-3">
                  {data.topTechnologies.map((t) => (
                    <li key={t.name} className="grid grid-cols-[8rem_1fr] items-center gap-3 text-sm">
                      <span className="truncate" title={t.name}>{t.name}</span>
                      <span className="flex items-center gap-2"><span className="h-4 rounded-r-[4px] bg-electric" style={{ width: `${(t.count / data.topTechnologies[0].count) * 85}%` }} />{t.count}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {data.openJobs !== null && (
              <section className="rounded-(--radius-panel) bg-white p-6">
                <h2 className="text-lg">Open vacancies</h2>
                <p className="mt-2 font-display text-4xl font-semibold">{data.openJobs}</p>
                <p className="mt-3"><Link to="/admin/jobs" className="link">Manage vacancies</Link></p>
              </section>
            )}
          </div>
          <details className="mt-5 rounded-(--radius-panel) bg-white p-6">
            <summary className="font-medium">Daily numbers as a table</summary>
            <div className="mt-4 max-h-80 overflow-auto"><table className="w-full text-left text-sm"><thead><tr><th scope="col" className="py-2">Day</th>{Object.keys(data.areas).map((k) => <th key={k} scope="col" className="py-2">{names[k]}</th>)}</tr></thead>
              <tbody>{data.days.map((d, i) => <tr key={d} className="border-t border-line"><th scope="row" className="py-1.5 font-normal">{day(d)}</th>{Object.values(data.areas).map((a, j) => <td key={j} className="tabular-nums">{a.daily[i]}</td>)}</tr>)}</tbody></table></div>
          </details>
        </>
      )}
    </>
  );
}
