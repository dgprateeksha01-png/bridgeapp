import { useMemo, useState, type FormEvent } from 'react';
import { useSchoolData } from '../context/SchoolDataContext';

const Classes = () => {
  const { classes, students, addClass, updateClass, deleteClass } = useSchoolData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<null | { class_name: string; section: string }>(null);
  const [formState, setFormState] = useState({ class_name: '', section: '' });
  const [fieldErrors, setFieldErrors] = useState<{ class_name?: string; section?: string; general?: string }>({});
  const [isSaving, setIsSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ class_name: string; section: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const classCounts = useMemo(() => {
    return students.reduce<Record<string, number>>((acc, student) => {
      const label = `${student.class_name} ${student.section}`;
      acc[label] = (acc[label] ?? 0) + 1;
      return acc;
    }, {});
  }, [students]);

  const filteredClasses = useMemo(() => {
    return classes.filter((klass) => {
      if (!searchQuery.trim()) return true;
      const label = `${klass.class_name} ${klass.section}`.toLowerCase();
      return label.includes(searchQuery.toLowerCase());
    });
  }, [classes, searchQuery]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const className = formState.class_name.trim();
    const section = formState.section.trim();

    const errors: typeof fieldErrors = {};
    if (!className) errors.class_name = 'Class name is required.';
    if (!section) errors.section = 'Section is required.';
    if (classes.some((klass) => klass.class_name === className && klass.section === section) && !editingClass) {
      errors.general = 'This class already exists.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    try {
      setIsSaving(true);
      if (editingClass) {
        await updateClass(editingClass, { class_name: className, section });
      } else {
        await addClass({ class_name: className, section });
      }
      setFormState({ class_name: '', section: '' });
      setFieldErrors({});
      setIsModalOpen(false);
      setEditingClass(null);
    } catch (error) {
      setFieldErrors({ general: error instanceof Error ? error.message : 'Unable to save class.' });
    } finally {
      setIsSaving(false);
    }
  };

  const openAddClass = () => {
    setEditingClass(null);
    setFormState({ class_name: '', section: '' });
    setFieldErrors({});
    setIsModalOpen(true);
  };

  const openEditClass = (schoolClass: { class_name: string; section: string }) => {
    setEditingClass(schoolClass);
    setFormState({ class_name: schoolClass.class_name, section: schoolClass.section });
    setFieldErrors({});
    setIsModalOpen(true);
  };

  const handleDeleteClass = async (schoolClass: { class_name: string; section: string }) => {
    try {
      await deleteClass(schoolClass);
      setDeleteConfirm(null);
    } catch (error) {
      setFieldErrors({ general: error instanceof Error ? error.message : 'Unable to delete class.' });
    }
  };

  return (
    <>
      <section className="header">
        <div>
          <h1 className="page-title">Classes</h1>
          <p className="page-description">Create classes, add sections, and organize student groups easily.</p>
        </div>
        <button className="button" onClick={openAddClass}>
          Create class
        </button>
      </section>

      <section className="section">
        <div className="mb-6 flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 style={{ marginTop: 0 }}>Class overview</h2>
              <p className="text-sm text-slate-600">
                Showing {filteredClasses.length} of {classes.length} classes.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Search classes (e.g., '10 A', '11')..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white min-w-[200px]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="table min-w-full">
            <thead>
              <tr>
                <th>Grade</th>
                <th>Section</th>
                <th>Students</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredClasses.map((klass) => {
                const label = `${klass.class_name} ${klass.section}`;
                return (
                  <tr key={label}>
                    <td>{klass.class_name}</td>
                    <td>{klass.section}</td>
                    <td>{classCounts[label] ?? 0}</td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-white"
                          onClick={() => openEditClass(klass)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="rounded-2xl border border-red-300 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:border-red-400 hover:bg-red-100"
                          onClick={() => setDeleteConfirm(klass)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">{editingClass ? 'Edit class' : 'Add new class'}</h2>
                <p className="text-sm text-slate-500">Add a class name and section to update the student filter panel.</p>
              </div>
              <button
                type="button"
                className="rounded-full bg-slate-100 px-3 py-2 text-slate-600 hover:bg-slate-200"
                onClick={() => {
                  setIsModalOpen(false);
                  setFieldErrors({});
                  setEditingClass(null);
                }}
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Class name
                <input
                  value={formState.class_name}
                  onChange={(event) => setFormState((prev) => ({ ...prev, class_name: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
                  placeholder="10"
                />
                {fieldErrors.class_name && <p className="mt-1 text-xs text-red-600">{fieldErrors.class_name}</p>}
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Section
                <input
                  value={formState.section}
                  onChange={(event) => setFormState((prev) => ({ ...prev, section: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
                  placeholder="A"
                />
                {fieldErrors.section && <p className="mt-1 text-xs text-red-600">{fieldErrors.section}</p>}
              </label>

              {fieldErrors.general && <p className="text-sm text-red-600">{fieldErrors.general}</p>}

              <div className="flex flex-wrap gap-3 pt-3">
                <button type="submit" disabled={isSaving} className="button">
                  {isSaving ? 'Saving...' : editingClass ? 'Save changes' : 'Add class'}
                </button>
                <button
                  type="button"
                  className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                  onClick={() => {
                    setIsModalOpen(false);
                    setFieldErrors({});
                    setEditingClass(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900">Delete class</h2>
              <p className="mt-2 text-sm text-slate-500">
                Are you sure you want to delete class {deleteConfirm.class_name} {deleteConfirm.section}? This action cannot be undone.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="rounded-2xl border border-red-300 bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
                onClick={() => handleDeleteClass(deleteConfirm)}
              >
                Delete
              </button>
              <button
                type="button"
                className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                onClick={() => setDeleteConfirm(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Classes;
