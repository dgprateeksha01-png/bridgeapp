import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  createClass as apiCreateClass,
  createStudent as apiCreateStudent,
  deleteClass as apiDeleteClass,
  deleteStudent as apiDeleteStudent,
  getClasses,
  getStudents,
  updateClass as apiUpdateClass,
  updateStudent as apiUpdateStudent,
} from '../services/schoolApi';

type Student = {
  name: string;
  class_name: string;
  section: string;
  roll: string;
  status: 'Active' | 'Pending';
};

type SchoolClass = {
  class_name: string;
  section: string;
};

interface SchoolDataContextValue {
  students: Student[];
  classes: SchoolClass[];
  addClass: (schoolClass: SchoolClass) => Promise<SchoolClass>;
  updateClass: (oldClass: SchoolClass, newClass: SchoolClass) => Promise<SchoolClass>;
  deleteClass: (schoolClass: SchoolClass) => Promise<void>;
  addStudent: (student: Student) => Promise<Student>;
  updateStudent: (student: Student) => Promise<Student>;
  deleteStudent: (roll: string) => Promise<void>;
}

const SchoolDataContext = createContext<SchoolDataContextValue | undefined>(undefined);

export const SchoolDataProvider = ({ children }: { children: ReactNode }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const [loadedStudents, loadedClasses] = await Promise.all([getStudents(), getClasses()]);
      setStudents(loadedStudents);
      setClasses(loadedClasses);
    };

    void loadData();
  }, []);

  const addClass = async (schoolClass: SchoolClass) => {
    const created = await apiCreateClass(schoolClass);
    setClasses((prev) => {
      const exists = prev.some(
        (nextClass) => nextClass.class_name === created.class_name && nextClass.section === created.section,
      );
      return exists ? prev : [...prev, created];
    });
    return created;
  };

  const updateClass = async (oldClass: SchoolClass, newClass: SchoolClass) => {
    const updated = await apiUpdateClass(oldClass, newClass);
    setClasses((prev) =>
      prev.map((item) =>
        item.class_name === oldClass.class_name && item.section === oldClass.section ? updated : item,
      ),
    );
    return updated;
  };

  const deleteClass = async (schoolClass: SchoolClass) => {
    await apiDeleteClass(schoolClass);
    setClasses((prev) =>
      prev.filter(
        (item) => !(item.class_name === schoolClass.class_name && item.section === schoolClass.section),
      ),
    );
  };

  const addStudent = async (student: Student) => {
    const created = await apiCreateStudent(student);
    setStudents((prev) => [...prev, created]);
    return created;
  };

  const updateStudent = async (student: Student) => {
    const updated = await apiUpdateStudent(student);
    setStudents((prev) => prev.map((item) => (item.roll === updated.roll ? updated : item)));
    return updated;
  };

  const deleteStudent = async (roll: string) => {
    await apiDeleteStudent(roll);
    setStudents((prev) => prev.filter((item) => item.roll !== roll));
  };

  const value = useMemo(
    () => ({ students, classes, addClass, updateClass, deleteClass, addStudent, updateStudent, deleteStudent }),
    [students, classes],
  );

  return <SchoolDataContext.Provider value={value}>{children}</SchoolDataContext.Provider>;
};

export const useSchoolData = () => {
  const context = useContext(SchoolDataContext);
  if (!context) {
    throw new Error('useSchoolData must be used within SchoolDataProvider');
  }
  return context;
};
