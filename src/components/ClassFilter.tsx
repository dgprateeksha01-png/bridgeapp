type SchoolClass = {
  class_name: string;
  section: string;
};

interface ClassFilterProps {
  classes: SchoolClass[];
  selectedClass: string;
  onSelect: (selection: string) => void;
  studentCounts: Record<string, number>;
}

const ClassFilter = ({ classes, selectedClass, onSelect, studentCounts }: ClassFilterProps) => {
  const allCount = studentCounts['All'] ?? 0;

  return (
    <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-900/5">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Class filter</p>
        <h2 className="mt-3 text-xl font-semibold text-slate-900">View by class</h2>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={() => onSelect('All')}
          className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition ${
            selectedClass === 'All'
              ? 'bg-blue-500 text-white shadow-sm'
              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
          }`}
        >
          <span>All Students</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {allCount}
          </span>
        </button>

        {classes.map((schoolClass) => {
          const classLabel = `${schoolClass.class_name} ${schoolClass.section}`;
          const count = studentCounts[classLabel] ?? 0;

          return (
            <button
              key={classLabel}
              type="button"
              onClick={() => onSelect(classLabel)}
              className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition ${
                selectedClass === classLabel
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
              }`}
            >
              <span>{classLabel}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{count}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};

export default ClassFilter;
