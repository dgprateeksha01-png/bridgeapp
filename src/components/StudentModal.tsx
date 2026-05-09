import { useEffect, useState, type FormEvent } from 'react';

type StudentFormValues = {
  name: string;
  class_name: string;
  section: string;
  roll: string;
  status: 'Active' | 'Pending';
};

interface StudentModalProps {
  open: boolean;
  student?: StudentFormValues | null;
  onClose: () => void;
  onSubmit: (values: StudentFormValues) => void;
  isEditing: boolean;
}

const defaultValues: StudentFormValues = {
  name: '',
  class_name: '',
  section: '',
  roll: '',
  status: 'Active',
};

const StudentModal = ({ open, student, onClose, onSubmit, isEditing }: StudentModalProps) => {
  const [formValues, setFormValues] = useState<StudentFormValues>(defaultValues);
  const [errors, setErrors] = useState<Partial<Record<keyof StudentFormValues, string>>>({});

  useEffect(() => {
    setFormValues(student ?? defaultValues);
    setErrors({});
  }, [student, open]);

  if (!open) return null;

  const validate = () => {
    const nextErrors: Partial<Record<keyof StudentFormValues, string>> = {};

    if (!formValues.name.trim()) nextErrors.name = 'Student name is required.';
    if (!formValues.class_name.trim()) nextErrors.class_name = 'Class name is required.';
    if (!formValues.section.trim()) nextErrors.section = 'Section is required.';
    if (!formValues.roll.trim()) nextErrors.roll = 'Roll number is required.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;
    onSubmit({ ...formValues, name: formValues.name.trim(), class_name: formValues.class_name.trim(), section: formValues.section.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-[28px] bg-white p-6 shadow-2xl shadow-slate-900/20">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{isEditing ? 'Edit student' : 'Add student'}</h2>
            <p className="mt-1 text-sm text-slate-500">Use this form to add a student or update an existing enrollment.</p>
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
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Name
              <input
                value={formValues.name}
                onChange={(event) => setFormValues((prev) => ({ ...prev, name: event.target.value }))}
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Roll No.
              <input
                value={formValues.roll}
                onChange={(event) => setFormValues((prev) => ({ ...prev, roll: event.target.value }))}
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
              />
              {errors.roll && <p className="mt-1 text-xs text-red-600">{errors.roll}</p>}
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Class
              <input
                value={formValues.class_name}
                onChange={(event) => setFormValues((prev) => ({ ...prev, class_name: event.target.value }))}
                placeholder="10"
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
              />
              {errors.class_name && <p className="mt-1 text-xs text-red-600">{errors.class_name}</p>}
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Section
              <input
                value={formValues.section}
                onChange={(event) => setFormValues((prev) => ({ ...prev, section: event.target.value }))}
                placeholder="A"
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
              />
              {errors.section && <p className="mt-1 text-xs text-red-600">{errors.section}</p>}
            </label>
          </div>

          <label className="block text-sm font-medium text-slate-700">
            Status
            <select
              value={formValues.status}
              onChange={(event) =>
                setFormValues((prev) => ({
                  ...prev,
                  status: event.target.value as 'Active' | 'Pending',
                }))
              }
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
            >
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
            </select>
          </label>

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" className="button">
              {isEditing ? 'Save changes' : 'Add student'}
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

export default StudentModal;
