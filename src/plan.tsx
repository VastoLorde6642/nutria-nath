import type { Food } from './nutrition';

export const TIMES = [
  { id: 's1', name: 'Snack 1', hint: 'antes del desayuno' },
  { id: 'de', name: 'Desayuno', hint: '' },
  { id: 's2', name: 'Snack 2', hint: 'media mañana' },
  { id: 'al', name: 'Almuerzo', hint: '' },
  { id: 's3', name: 'Snack 3', hint: 'media tarde' },
  { id: 'ce', name: 'Cena', hint: '' },
  { id: 's4', name: 'Snack 4', hint: 'después de la cena' },
];

// Porciones asignadas: tiempo de comida -> alimento -> cantidad
export type Meals = Record<string, Record<string, number>>;
type Macros = { cho: number; protein: number; fat: number; kcal: number };

const sum = (foods: Food[], q: Record<string, number>): Macros =>
  foods.reduce((a, f) => {
    const n = q[f.name] || 0;
    return { cho: a.cho + f.cho * n, protein: a.protein + f.protein * n, fat: a.fat + f.fat * n, kcal: a.kcal + f.kcal * n };
  }, { cho: 0, protein: 0, fat: 0, kcal: 0 });

const num = (n: number) => +n.toFixed(2);

export function PlanAside({ totals, goal }: { totals: Macros; goal: Macros }) {
  const rows = [
    { key: 'kcal', label: 'Calorías', unit: 'kcal' },
    { key: 'cho', label: 'Carbohidratos', unit: 'g' },
    { key: 'protein', label: 'Proteínas', unit: 'g' },
    { key: 'fat', label: 'Grasas', unit: 'g' },
  ] as const;
  return (
    <aside className="planaside" aria-label="Así va tu plan">
      <h3>Así va tu plan</h3>
      {rows.map(r => {
        const have = Math.round(totals[r.key]);
        const want = Math.max(0, Math.round(goal[r.key]));
        const diff = want - have;
        const pct = want ? Math.min(100, (have / want) * 100) : 0;
        return (
          <div className={'bar ' + r.key} key={r.key}>
            <div className="barhead"><b>{r.label}</b><span><strong>{have}</strong> / {want} {r.unit}</span></div>
            <div className="track" role="progressbar" aria-label={r.label} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
              <div className={diff < 0 ? 'fill over' : 'fill'} style={{ width: pct + '%' }} />
            </div>
            <small>{diff > 0 ? `Faltan ${diff} ${r.unit}` : diff < 0 ? `Excede ${-diff} ${r.unit}` : 'Meta lograda'}</small>
          </div>
        );
      })}
    </aside>
  );
}

export function MealPlan({ foods, portions, meals, onChange, onClear }: {
  foods: Food[];
  portions: Record<string, number>;
  meals: Meals;
  onChange: (time: string, food: string, n: number) => void;
  onClear: () => void;
}) {
  const used = foods.filter(f => portions[f.name] > 0 || TIMES.some(t => meals[t.id]?.[f.name] > 0));
  const perTime = TIMES.map(t => ({ ...t, total: sum(foods, meals[t.id] ?? {}) }));
  const day = sum(foods, portions);
  const assigned = perTime.reduce((a, t) => a + t.total.kcal, 0);
  return (
    <>
      <div className="mealcards">
        {perTime.map(t => (
          <div className="mealcard" key={t.id}>
            <span>{t.name}</span>
            <em>{t.hint || 'comida principal'}</em>
            <b>{Math.round(t.total.kcal)} <small>kcal</small></b>
            <div>CHO {Math.round(t.total.cho)} g</div>
            <div>PRO {Math.round(t.total.protein)} g</div>
            <div>Grasa {Math.round(t.total.fat)} g</div>
          </div>
        ))}
      </div>
      <section className="panel">
        <div className="sectionhead">
          <div><h3>Porciones por tiempo de comida</h3><p>Reparte las porciones del día. La última columna muestra lo que falta asignar.</p></div>
          <button className="secondary" onClick={onClear}>Vaciar comidas</button>
        </div>
        {!used.length ? (
          <div className="empty">Primero escribe las porciones del día en la tabla de Consulta.</div>
        ) : (
          <div className="tablewrap">
            <table className="mealtable">
              <thead>
                <tr><th>Alimento</th><th>Plan</th>{TIMES.map(t => <th key={t.id}>{t.name}</th>)}<th>Pendiente</th></tr>
              </thead>
              <tbody>
                {used.map(f => {
                  const left = num((portions[f.name] || 0) - TIMES.reduce((a, t) => a + (meals[t.id]?.[f.name] || 0), 0));
                  return (
                    <tr key={f.name}>
                      <td><b>{f.name}</b></td>
                      <td>{portions[f.name] || 0}</td>
                      {TIMES.map(t => (
                        <td key={t.id}>
                          <input className="portion" type="number" min="0" step=".25" aria-label={`${f.name} en ${t.name}`}
                            value={meals[t.id]?.[f.name] || ''} placeholder="0"
                            onChange={e => onChange(t.id, f.name, Math.max(0, +e.target.value))} />
                        </td>
                      ))}
                      <td className={left < 0 ? 'left over' : left > 0 ? 'left' : 'left done'}>
                        {left > 0 ? `${left} por asignar` : left < 0 ? `Sobran ${-left}` : 'Completo'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <th>Kcal</th><th>{Math.round(day.kcal)}</th>
                  {perTime.map(t => <th key={t.id}>{Math.round(t.total.kcal)}</th>)}
                  <th>{Math.round(day.kcal - assigned)} kcal</th>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
