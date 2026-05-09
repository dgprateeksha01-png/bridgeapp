const subjects = [
  { title: 'Mathematics', teacher: 'Deepak Verma', classes: '10 A, 12 A' },
  { title: 'Science', teacher: 'Nisha Rao', classes: '9 C, 10 A' },
  { title: 'English', teacher: 'Priya Sharma', classes: '11 B, 12 B' },
  { title: 'Social Studies', teacher: 'Vikram Patel', classes: '10 A, 11 B' },
];

const Subjects = () => {
  return (
    <>
      <section className="header">
        <div>
          <h1 className="page-title">Subjects</h1>
          <p className="page-description">Manage subject definitions, teacher assignments, and class coverage.</p>
        </div>
        <button className="button">Add subject</button>
      </section>

      <section className="section">
        <h2 style={{ marginTop: 0 }}>Subject details</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Subject</th>
              <th>Teacher</th>
              <th>Classes</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((subject) => (
              <tr key={subject.title}>
                <td>{subject.title}</td>
                <td>{subject.teacher}</td>
                <td>{subject.classes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
};

export default Subjects;
