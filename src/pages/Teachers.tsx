import { useMemo, useState, useEffect } from 'react';
import SubjectFilter from '../components/SubjectFilter';
import TeacherModal from '../components/TeacherModal';
import { getTeachers, createTeacher, updateTeacher, deleteTeacher } from '../services/schoolApi';

const subjectOptions = ['Mathematics', 'Science', 'English', 'History'];

type Teacher = {
  id: string;
  name: string;
  subjects: string[];
  assignedClasses: string[];
};

const Teachers = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTeachers = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getTeachers();
        setTeachers(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load teachers');
      } finally {
        setIsLoading(false);
      }
    };

    loadTeachers();
  }, []);

  const subjectCounts = useMemo(() => {
    return teachers.reduce<Record<string, number>>((acc, teacher) => {
      teacher.subjects.forEach((subj) => {
        acc[subj] = (acc[subj] ?? 0) + 1;
      });
      acc.All = (acc.All ?? 0) + 1;
      return acc;
    }, {});
  }, [teachers]);

  const filteredTeachers = useMemo(() => {
    return teachers.filter((teacher) => {
      if (selectedSubject === 'All') return true;
      return teacher.subjects.includes(selectedSubject);
    });
  }, [selectedSubject, teachers]);

  const openAddTeacher = () => {
    setEditingTeacher(null);
    setIsModalOpen(true);
  };

  const openEditTeacher = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setIsModalOpen(true);
  };

  const handleTeacherSubmit = async (values: { name: string; subjects: string[]; assignedClasses: string }) => {
    try {
      setError(null);
      const assignedClasses = values.assignedClasses.split(',').map((item) => item.trim()).filter(Boolean);

      if (editingTeacher) {
        const updated = await updateTeacher(editingTeacher.id, {
          name: values.name,
          subjects: values.subjects,
          assignedClasses,
        });
        setTeachers((prev) =>
          prev.map((teacher) => (teacher.id === editingTeacher.id ? updated : teacher)),
        );
        setEditingTeacher(null);
      } else {
        const newTeacher = await createTeacher({
          name: values.name,
          subjects: values.subjects,
          assignedClasses,
        });
        setTeachers((prev) => [newTeacher, ...prev]);
        if (values.subjects.length > 0) {
          setSelectedSubject(values.subjects[0]);
        }
      }

      setIsModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save teacher');
    }
  };

  const handleDeleteTeacher = async (id: string) => {
    try {
      setError(null);
      await deleteTeacher(id);
      setTeachers((prev) => prev.filter((teacher) => teacher.id !== id));
      setDeleteConfirmId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete teacher');
    }
  };

  return (
    <>
      <section className="header">
        <div>
          <h1 className="page-title">Teachers</h1>
          <p className="page-description">Manage teacher profiles, subject assignments, and teaching sections.</p>
        </div>
        <button className="button" onClick={openAddTeacher} disabled={isLoading}>
          Add teacher
        </button>
      </section>

      {error && (
        <div className="mx-4 my-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 shadow-sm">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-sm text-slate-600">Loading teachers...</div>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
          <SubjectFilter
            subjects={subjectOptions}
            selectedSubject={selectedSubject}
            onSelect={setSelectedSubject}
            subjectCounts={subjectCounts}
          />

          <section className="section">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 style={{ marginTop: 0 }}>Faculty list</h2>
                <p className="text-sm text-slate-600">
                  Showing {filteredTeachers.length} of {teachers.length} teachers.
                </p>
              </div>
              <div className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700">
                {selectedSubject === 'All' ? 'All Subjects' : selectedSubject}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="table min-w-full">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Subject</th>
                    <th>Assigned classes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                {filteredTeachers.map((teacher) => (
                  <tr key={teacher.id}>
                    <td>{teacher.name}</td>
                    <td>{teacher.subjects.join(', ')}</td>
                    <td>{teacher.assignedClasses.join(', ')}</td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-white"
                          onClick={() => openEditTeacher(teacher)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="rounded-2xl border border-red-300 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:border-red-400 hover:bg-red-100"
                          onClick={() => setDeleteConfirmId(teacher.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredTeachers.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-sm text-slate-500">
                      No teachers assigned to this subject yet.
                    </td>
                  </tr>
                )}
                </tbody>
              </table>
            </div>
        </section>
      </div>
      )}

      <TeacherModal
        open={isModalOpen}
        subjects={subjectOptions}
        subject={selectedSubject !== 'All' ? selectedSubject : undefined}
        teacher={editingTeacher ? {
          name: editingTeacher.name,
          subjects: editingTeacher.subjects,
          assignedClasses: editingTeacher.assignedClasses.join(', '),
        } : undefined}
        isEditing={Boolean(editingTeacher)}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTeacher(null);
        }}
        onSubmit={handleTeacherSubmit}
      />

      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900">Delete teacher</h2>
              <p className="mt-2 text-sm text-slate-500">Are you sure you want to remove this teacher from the roster?</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="rounded-2xl border border-red-300 bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
                onClick={() => handleDeleteTeacher(deleteConfirmId)}
              >
                Delete
              </button>
              <button
                type="button"
                className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                onClick={() => setDeleteConfirmId(null)}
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

export default Teachers;
