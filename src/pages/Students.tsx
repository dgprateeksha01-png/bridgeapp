import { useMemo, useState } from 'react';
import { useSchoolData } from '../context/SchoolDataContext';
import ClassFilter from '../components/ClassFilter';
import StudentModal from '../components/StudentModal';

const Students = () => {
  const { students, classes, addStudent, updateStudent, deleteStudent } = useSchoolData();
  const [selectedClass, setSelectedClass] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<null | {
    name: string;
    class_name: string;
    section: string;
    roll: string;
    status: 'Active' | 'Pending';
  }>(null);
  const [modalError, setModalError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState<string[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Pending'>('All');

  const studentCounts = useMemo(() => {
    return students.reduce<Record<string, number>>((acc, student) => {
      const classKey = `${student.class_name} ${student.section}`;
      acc[classKey] = (acc[classKey] ?? 0) + 1;
      acc.All = (acc.All ?? 0) + 1;
      return acc;
    }, {});
  }, [students]);

  const sortedClasses = useMemo(
    () =>
      classes
        .map((schoolClass) => ({
          ...schoolClass,
          label: `${schoolClass.class_name} ${schoolClass.section}`,
        }))
        .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true })),
    [classes],
  );

  const filteredStudents = useMemo(() => {
    return students
      .filter((student) => {
        if (selectedClass === 'All') return true;
        return `${student.class_name} ${student.section}` === selectedClass;
      })
      .filter((student) => {
        if (statusFilter === 'All') return true;
        return student.status === statusFilter;
      })
      .filter((student) => {
        if (!searchQuery.trim()) return true;
        return student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
               student.roll.toLowerCase().includes(searchQuery.toLowerCase());
      });
  }, [selectedClass, students, statusFilter, searchQuery]);

  const openAddStudent = () => {
    setEditingStudent(null);
    setModalError('');
    setIsModalOpen(true);
  };

  const openEditStudent = (student: {
    name: string;
    class_name: string;
    section: string;
    roll: string;
    status: 'Active' | 'Pending';
  }) => {
    setEditingStudent(student);
    setModalError('');
    setIsModalOpen(true);
  };

  const handleStudentSubmit = async (studentData: {
    name: string;
    class_name: string;
    section: string;
    roll: string;
    status: 'Active' | 'Pending';
  }) => {
    try {
      if (editingStudent) {
        await updateStudent(studentData);
      } else {
        await addStudent(studentData);
      }
      setIsModalOpen(false);
      setEditingStudent(null);
    } catch (error) {
      setModalError(error instanceof Error ? error.message : 'Unable to save student');
    }
  };

  const handleDeleteStudent = async (roll: string) => {
    try {
      await deleteStudent(roll);
      setDeleteConfirm(null);
      setSelectedStudents(prev => {
        const next = new Set(prev);
        next.delete(roll);
        return next;
      });
    } catch (error) {
      setModalError(error instanceof Error ? error.message : 'Unable to delete student');
    }
  };

  const handleBulkDelete = async () => {
    try {
      await Promise.all(Array.from(selectedStudents).map(roll => deleteStudent(roll)));
      setBulkDeleteConfirm([]);
      setSelectedStudents(new Set());
    } catch (error) {
      setModalError(error instanceof Error ? error.message : 'Unable to delete selected students');
    }
  };

  const toggleStudentSelection = (roll: string) => {
    setSelectedStudents(prev => {
      const next = new Set(prev);
      if (next.has(roll)) {
        next.delete(roll);
      } else {
        next.add(roll);
      }
      return next;
    });
  };

  const toggleAllSelection = () => {
    if (selectedStudents.size === filteredStudents.length) {
      setSelectedStudents(new Set());
    } else {
      setSelectedStudents(new Set(filteredStudents.map(s => s.roll)));
    }
  };

  const exportToCSV = () => {
    const headers = ['Name', 'Class', 'Section', 'Roll No.', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredStudents.map(student => [
        `"${student.name}"`,
        student.class_name,
        student.section,
        student.roll,
        student.status
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `students_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToJSON = () => {
    const dataStr = JSON.stringify(filteredStudents, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

    const exportFileDefaultName = `students_${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImportCSV = async (file: File | undefined) => {
    if (!file) return;

    try {
      const text = await file.text();
      const lines = text.split('\n').filter(line => line.trim());
      const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());

      const expectedHeaders = ['Name', 'Class', 'Section', 'Roll No.', 'Status'];
      if (!expectedHeaders.every(h => headers.includes(h))) {
        throw new Error('Invalid CSV format. Expected headers: Name, Class, Section, Roll No., Status');
      }

      const importedStudents = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.replace(/"/g, '').trim());
        return {
          name: values[0],
          class_name: values[1],
          section: values[2],
          roll: values[3],
          status: values[4] as 'Active' | 'Pending'
        };
      });

      // Validate imported data
      for (const student of importedStudents) {
        if (!student.name || !student.class_name || !student.section || !student.roll || !student.status) {
          throw new Error('Missing required fields in imported data');
        }
        if (!['Active', 'Pending'].includes(student.status)) {
          throw new Error('Invalid status. Must be "Active" or "Pending"');
        }
      }

      // Add students one by one
      for (const student of importedStudents) {
        await addStudent(student);
      }

      setModalError(`Successfully imported ${importedStudents.length} students`);
      setTimeout(() => setModalError(''), 3000);
    } catch (error) {
      setModalError(error instanceof Error ? error.message : 'Failed to import CSV');
    }
  };

  const handleImportJSON = async (file: File | undefined) => {
    if (!file) return;

    try {
      const text = await file.text();
      const importedStudents = JSON.parse(text);

      if (!Array.isArray(importedStudents)) {
        throw new Error('Invalid JSON format. Expected an array of students');
      }

      // Validate imported data
      for (const student of importedStudents) {
        if (!student.name || !student.class_name || !student.section || !student.roll || !student.status) {
          throw new Error('Missing required fields in imported data');
        }
        if (!['Active', 'Pending'].includes(student.status)) {
          throw new Error('Invalid status. Must be "Active" or "Pending"');
        }
      }

      // Add students one by one
      for (const student of importedStudents) {
        await addStudent(student);
      }

      setModalError(`Successfully imported ${importedStudents.length} students`);
      setTimeout(() => setModalError(''), 3000);
    } catch (error) {
      setModalError(error instanceof Error ? error.message : 'Failed to import JSON');
    }
  };

  return (
    <>
      <section className="header">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-description">Add, update, and review the full student roster from one panel.</p>
        </div>
        <button className="button" onClick={openAddStudent}>
          Add student
        </button>
      </section>

      <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <ClassFilter
          classes={sortedClasses}
          selectedClass={selectedClass}
          onSelect={setSelectedClass}
          studentCounts={studentCounts}
        />

        <section className="section">
          <div className="mb-6 flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 style={{ marginTop: 0 }}>Student list</h2>
                <p className="text-sm text-slate-600">
                  Showing {filteredStudents.length} of {students.length} students.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <span className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700">Selected: {selectedClass}</span>
                {selectedStudents.size > 0 && (
                  <span className="rounded-full bg-blue-100 px-4 py-2 text-sm text-blue-700">
                    {selectedStudents.size} selected
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-3">
                <input
                  type="text"
                  placeholder="Search by name or roll number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white min-w-[200px]"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Active' | 'Pending')}
                  className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-3">
                <label className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 cursor-pointer">
                  Import CSV
                  <input
                    type="file"
                    accept=".csv"
                    onChange={(e) => handleImportCSV(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                <label className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 cursor-pointer">
                  Import JSON
                  <input
                    type="file"
                    accept=".json"
                    onChange={(e) => handleImportJSON(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={exportToCSV}
                  className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={exportToJSON}
                  className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                >
                  Export JSON
                </button>
                {selectedStudents.size > 0 && (
                  <button
                    type="button"
                    onClick={() => setBulkDeleteConfirm(Array.from(selectedStudents))}
                    className="rounded-2xl border border-red-300 bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
                  >
                    Delete Selected ({selectedStudents.size})
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="table min-w-full">
              <thead>
                <tr>
                  <th className="w-12">
                    <input
                      type="checkbox"
                      checked={selectedStudents.size === filteredStudents.length && filteredStudents.length > 0}
                      onChange={toggleAllSelection}
                      className="rounded border-slate-300"
                    />
                  </th>
                  <th>Name</th>
                  <th>Class</th>
                  <th>Roll No.</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <tr key={student.roll}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedStudents.has(student.roll)}
                          onChange={() => toggleStudentSelection(student.roll)}
                          className="rounded border-slate-300"
                        />
                      </td>
                      <td>{student.name}</td>
                      <td>{`${student.class_name} ${student.section}`}</td>
                      <td>{student.roll}</td>
                      <td>
                        <span className={`label ${student.status === 'Active' ? 'success' : 'warning'}`}>{student.status}</span>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-white"
                            onClick={() => openEditStudent(student)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="rounded-2xl border border-red-300 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:border-red-400 hover:bg-red-100"
                            onClick={() => setDeleteConfirm(student.roll)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                      No students found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <StudentModal
        open={isModalOpen}
        student={editingStudent}
        onClose={() => {
          setIsModalOpen(false);
          setEditingStudent(null);
          setModalError('');
        }}
        onSubmit={handleStudentSubmit}
        isEditing={Boolean(editingStudent)}
      />

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900">Delete student</h2>
              <p className="mt-2 text-sm text-slate-500">
                Are you sure you want to delete this student? This action cannot be undone.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="rounded-2xl border border-red-300 bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
                onClick={() => handleDeleteStudent(deleteConfirm)}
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

      {bulkDeleteConfirm.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900">Delete selected students</h2>
              <p className="mt-2 text-sm text-slate-500">
                Are you sure you want to delete {bulkDeleteConfirm.length} selected student{bulkDeleteConfirm.length > 1 ? 's' : ''}? This action cannot be undone.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="rounded-2xl border border-red-300 bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
                onClick={handleBulkDelete}
              >
                Delete {bulkDeleteConfirm.length} Student{bulkDeleteConfirm.length > 1 ? 's' : ''}
              </button>
              <button
                type="button"
                className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                onClick={() => setBulkDeleteConfirm([])}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {modalError && (
        <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 shadow-sm">
          {modalError}
        </div>
      )}
    </>
  );
};

export default Students;
