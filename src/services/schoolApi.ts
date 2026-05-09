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

type Teacher = {
  id: string;
  name: string;
  subjects: string[];
  assignedClasses: string[];
};

const initialStudents: Student[] = [
  { name: 'Ananya Singh', class_name: '10', section: 'A', roll: '24', status: 'Active' },
  { name: 'Rohan Patel', class_name: '11', section: 'B', roll: '07', status: 'Active' },
  { name: 'Sara Khan', class_name: '9', section: 'C', roll: '31', status: 'Pending' },
  { name: 'Mihir Joshi', class_name: '12', section: 'A', roll: '12', status: 'Active' },
];

const initialClasses: SchoolClass[] = [
  { class_name: '10', section: 'A' },
  { class_name: '10', section: 'B' },
  { class_name: '11', section: 'A' },
  { class_name: '11', section: 'B' },
  { class_name: '12', section: 'A' },
  { class_name: '9', section: 'C' },
];

const initialTeachers: Teacher[] = [
  { id: 't1', name: 'Priya Sharma', subjects: ['English'], assignedClasses: ['10 A', '11 B'] },
  { id: 't2', name: 'Deepak Verma', subjects: ['Mathematics'], assignedClasses: ['12 A', '12 B'] },
  { id: 't3', name: 'Nisha Rao', subjects: ['Science'], assignedClasses: ['9 C', '10 A'] },
  { id: 't4', name: 'Vikram Patel', subjects: ['History'], assignedClasses: ['11 B', '12 B'] },
];

const STORAGE_KEYS = {
  students: 'bridge_students',
  classes: 'bridge_classes',
  teachers: 'bridge_teachers',
};

const loadFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const saveToStorage = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors
  }
};

let studentsDB = loadFromStorage(STORAGE_KEYS.students, initialStudents);
let classesDB = loadFromStorage(STORAGE_KEYS.classes, initialClasses);
let teachersDB = loadFromStorage(STORAGE_KEYS.teachers, initialTeachers);

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulate network errors randomly (5% chance)
const simulateNetworkError = () => {
  if (Math.random() < 0.05) {
    throw new Error('Network error: Unable to connect to server');
  }
};

// Simulate server processing delays
const simulateServerDelay = async (baseDelay: number) => {
  const variance = Math.random() * 0.5 + 0.75; // 75-125% variance
  await delay(baseDelay * variance);
};

export const getStudents = async (): Promise<Student[]> => {
  await simulateServerDelay(200);
  simulateNetworkError();
  return [...studentsDB];
};

export const getClasses = async (): Promise<SchoolClass[]> => {
  await simulateServerDelay(180);
  simulateNetworkError();
  return [...classesDB];
};

export const createClass = async (schoolClass: SchoolClass): Promise<SchoolClass> => {
  await simulateServerDelay(300);
  simulateNetworkError();

  // Validate input
  if (!schoolClass.class_name?.trim() || !schoolClass.section?.trim()) {
    throw new Error('Class name and section are required');
  }

  const exists = classesDB.some(
    (item) => item.class_name === schoolClass.class_name && item.section === schoolClass.section,
  );
  if (exists) {
    throw new Error('A class with this name and section already exists');
  }

  classesDB = [...classesDB, schoolClass];
  saveToStorage(STORAGE_KEYS.classes, classesDB);
  return schoolClass;
};

export const updateClass = async (oldClass: SchoolClass, newClass: SchoolClass): Promise<SchoolClass> => {
  await simulateServerDelay(250);
  simulateNetworkError();

  // Validate input
  if (!newClass.class_name?.trim() || !newClass.section?.trim()) {
    throw new Error('Class name and section are required');
  }

  const exists = classesDB.some(
    (item) => item.class_name === newClass.class_name && item.section === newClass.section &&
             !(item.class_name === oldClass.class_name && item.section === oldClass.section)
  );
  if (exists) {
    throw new Error('A class with this name and section already exists');
  }

  classesDB = classesDB.map((item) =>
    item.class_name === oldClass.class_name && item.section === oldClass.section ? newClass : item,
  );
  saveToStorage(STORAGE_KEYS.classes, classesDB);
  return newClass;
};

export const deleteClass = async (schoolClass: SchoolClass): Promise<void> => {
  await simulateServerDelay(200);
  simulateNetworkError();

  // Check if class has students
  const hasStudents = studentsDB.some(
    (student) => student.class_name === schoolClass.class_name && student.section === schoolClass.section
  );
  if (hasStudents) {
    throw new Error('Cannot delete class that contains students. Please remove all students first.');
  }

  classesDB = classesDB.filter(
    (item) => !(item.class_name === schoolClass.class_name && item.section === schoolClass.section),
  );
  saveToStorage(STORAGE_KEYS.classes, classesDB);
};

export const createStudent = async (student: Student): Promise<Student> => {
  await simulateServerDelay(350);
  simulateNetworkError();

  // Validate input
  if (!student.name?.trim()) throw new Error('Student name is required');
  if (!student.class_name?.trim()) throw new Error('Class is required');
  if (!student.section?.trim()) throw new Error('Section is required');
  if (!student.roll?.trim()) throw new Error('Roll number is required');
  if (!['Active', 'Pending'].includes(student.status)) throw new Error('Invalid status');

  const exists = studentsDB.some((item) => item.roll === student.roll);
  if (exists) {
    throw new Error('A student with this roll number already exists');
  }

  // Check if class exists
  const classExists = classesDB.some(
    (cls) => cls.class_name === student.class_name && cls.section === student.section
  );
  if (!classExists) {
    throw new Error('The specified class does not exist');
  }

  studentsDB = [...studentsDB, student];
  saveToStorage(STORAGE_KEYS.students, studentsDB);
  return student;
};

export const updateStudent = async (student: Student): Promise<Student> => {
  await simulateServerDelay(280);
  simulateNetworkError();

  // Validate input
  if (!student.name?.trim()) throw new Error('Student name is required');
  if (!student.class_name?.trim()) throw new Error('Class is required');
  if (!student.section?.trim()) throw new Error('Section is required');
  if (!student.roll?.trim()) throw new Error('Roll number is required');
  if (!['Active', 'Pending'].includes(student.status)) throw new Error('Invalid status');

  // Check if class exists
  const classExists = classesDB.some(
    (cls) => cls.class_name === student.class_name && cls.section === student.section
  );
  if (!classExists) {
    throw new Error('The specified class does not exist');
  }

  studentsDB = studentsDB.map((item) => (item.roll === student.roll ? student : item));
  saveToStorage(STORAGE_KEYS.students, studentsDB);
  return student;
};

export const deleteStudent = async (roll: string): Promise<void> => {
  await simulateServerDelay(220);
  simulateNetworkError();

  const exists = studentsDB.some((item) => item.roll === roll);
  if (!exists) {
    throw new Error('Student not found');
  }

  studentsDB = studentsDB.filter((item) => item.roll !== roll);
  saveToStorage(STORAGE_KEYS.students, studentsDB);
};

// Teacher API functions
export const getTeachers = async (): Promise<Teacher[]> => {
  await simulateServerDelay(200);
  simulateNetworkError();
  return [...teachersDB];
};

export const createTeacher = async (teacher: Omit<Teacher, 'id'>): Promise<Teacher> => {
  await simulateServerDelay(350);
  simulateNetworkError();

  if (!teacher.name?.trim()) throw new Error('Teacher name is required');
  if (!Array.isArray(teacher.subjects) || teacher.subjects.length === 0) {
    throw new Error('Select at least one subject');
  }
  if (!Array.isArray(teacher.assignedClasses) || teacher.assignedClasses.length === 0) {
    throw new Error('Assigned classes are required');
  }

  const newTeacher: Teacher = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: teacher.name,
    subjects: teacher.subjects,
    assignedClasses: teacher.assignedClasses,
  };

  teachersDB = [...teachersDB, newTeacher];
  saveToStorage(STORAGE_KEYS.teachers, teachersDB);
  return newTeacher;
};

export const updateTeacher = async (id: string, updates: Omit<Teacher, 'id'>): Promise<Teacher> => {
  await simulateServerDelay(280);
  simulateNetworkError();

  if (!updates.name?.trim()) throw new Error('Teacher name is required');
  if (!Array.isArray(updates.subjects) || updates.subjects.length === 0) {
    throw new Error('Select at least one subject');
  }
  if (!Array.isArray(updates.assignedClasses) || updates.assignedClasses.length === 0) {
    throw new Error('Assigned classes are required');
  }

  const teacherIndex = teachersDB.findIndex((t) => t.id === id);
  if (teacherIndex === -1) throw new Error('Teacher not found');

  const updatedTeacher: Teacher = {
    ...teachersDB[teacherIndex],
    ...updates,
  };

  teachersDB[teacherIndex] = updatedTeacher;
  saveToStorage(STORAGE_KEYS.teachers, teachersDB);
  return updatedTeacher;
};

export const deleteTeacher = async (id: string): Promise<void> => {
  await simulateServerDelay(220);
  simulateNetworkError();

  const exists = teachersDB.some((t) => t.id === id);
  if (!exists) throw new Error('Teacher not found');

  teachersDB = teachersDB.filter((t) => t.id !== id);
  saveToStorage(STORAGE_KEYS.teachers, teachersDB);
};
