import { useEffect, useState, type FormEvent } from 'react';

type TeacherFormValues = {
  name: string;
  subjects: string[];
  assignedClasses: string;
};

interface TeacherModalProps {
  open: boolean;
  subjects: string[];
  subject?: string;
  teacher?: { name: string; subjects: string[]; assignedClasses: string } | null;
  isEditing?: boolean;
  onClose: () => void;
  onSubmit: (values: TeacherFormValues) => void;
}

const defaultValues: TeacherFormValues = {
  name: '',
  subjects: [],
  assignedClasses: '',
};

const TeacherModal = ({ open, subjects, subject, teacher, isEditing, onClose, onSubmit }: TeacherModalProps) => {
  const [formValues, setFormValues] = useState<TeacherFormValues>(defaultValues);
  const [errors, setErrors] = useState<Partial<Record<keyof TeacherFormValues | 'subjects', string>>>({});

  useEffect(() => {
    if (teacher) {
      setFormValues(teacher);
    } else {
      setFormValues({
        ...defaultValues,
        subjects: subject && subject !== 'All' ? [subject] : [],
      });
    }
    setErrors({});
  }, [open, subject, teacher]);

  if (!open) return null;

  const toggleSubject = (selectedSubject: string) => {
    setFormValues((prev) => {
      const updated = prev.subjects.includes(selectedSubject)
        ? prev.subjects.filter((s) => s !== selectedSubject)
        : [...prev.subjects, selectedSubject];
      return { ...prev, subjects: updated };
    });
  };

  const validate = () => {
    const nextErrors: Partial<Record<keyof TeacherFormValues | 'subjects', string>> = {};
    if (!formValues.name.trim()) nextErrors.name = 'Teacher name is required.';
    if (formValues.subjects.length === 0) nextErrors.subjects = 'Select at least one subject.';
    if (!formValues.assignedClasses.trim()) nextErrors.assignedClasses = 'Assigned classes are required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: formValues.name.trim(),
      subjects: formValues.subjects,
      assignedClasses: formValues.assignedClasses.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-[28px] bg-white p-6 shadow-2xl shadow-slate-900/20">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{isEditing ? 'Edit teacher' : 'Add teacher'}</h2>
            <p className="mt-1 text-sm text-slate-500">Assign subjects and teaching sections for the teacher.</p>
          </div>
          <button
            type="button"
            className="rounded-full border border-slate-200 bg-slate-100 px-3 py-2 text-slate-600 transition hover:bg-slate-200"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Name
            <input
              value={formValues.name}
              onChange={(event) => setFormValues((prev) => ({ ...prev, name: event.target.value }))}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </label>

          <div className="text-sm font-medium text-slate-700">
            <p className="mb-3">Subjects</p>
            <div className="space-y-2">
              {subjects.map((subjectOption) => (
                <label key={subjectOption} className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={formValues.subjects.includes(subjectOption)}
                    onChange={() => toggleSubject(subjectOption)}
                    className="rounded border-slate-300"
                  />
                  <span className="text-slate-700">{subjectOption}</span>
                </label>
              ))}
            </div>
            {errors.subjects && <p className="mt-2 text-xs text-red-600">{errors.subjects}</p>}
          </div>

          <label className="block text-sm font-medium text-slate-700">
            Assigned classes
            <input
              value={formValues.assignedClasses}
              onChange={(event) => setFormValues((prev) => ({ ...prev, assignedClasses: event.target.value }))}
              placeholder="10 A, 11 B"
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
            />
            {errors.assignedClasses && <p className="mt-1 text-xs text-red-600">{errors.assignedClasses}</p>}
          </label>

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" className="button">
              {isEditing ? 'Save changes' : 'Add teacher'}
            </button>
            <button
              type="button"
              className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TeacherModal;

