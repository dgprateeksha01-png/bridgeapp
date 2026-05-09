type SubjectFilterProps = {
  subjects: string[];
  selectedSubject: string;
  onSelect: (subject: string) => void;
  subjectCounts: Record<string, number>;
};

const SubjectFilter = ({ subjects, selectedSubject, onSelect, subjectCounts }: SubjectFilterProps) => {
  const allCount = subjectCounts['All'] ?? 0;

  return (
    <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-900/5">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Subject filter</p>
        <h2 className="mt-3 text-xl font-semibold text-slate-900">Browse by subject</h2>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={() => onSelect('All')}
          className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition ${
            selectedSubject === 'All'
              ? 'bg-blue-500 text-white shadow-sm'
              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
          }`}
        >
          <span>All Subjects</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{allCount}</span>
        </button>

        {subjects.map((subject) => {
          const count = subjectCounts[subject] ?? 0;
          return (
            <button
              key={subject}
              type="button"
              onClick={() => onSelect(subject)}
              className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition ${
                selectedSubject === subject
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
              }`}
            >
              <span>{subject}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{count}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};

export default SubjectFilter;
