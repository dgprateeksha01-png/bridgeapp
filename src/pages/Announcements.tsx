const announcements = [
  { title: 'Holiday notice', target: 'All students', date: 'May 12, 2026' },
  { title: 'Home assignment', target: 'Class 10', date: 'May 9, 2026' },
  { title: 'Parent meeting', target: 'Grade 11 parents', date: 'May 16, 2026' },
];

const Announcements = () => {
  return (
    <>
      <section className="header">
        <div>
          <h1 className="page-title">Announcements</h1>
          <p className="page-description">Send notices to all students or to specific classes and sections.</p>
        </div>
        <button className="button">New announcement</button>
      </section>

      <section className="section">
        <h2 style={{ marginTop: 0 }}>Recent announcements</h2>
        <ul className="list">
          {announcements.map((announcement) => (
            <li key={announcement.title} className="list-item">
              <div>
                <strong>{announcement.title}</strong>
                <p style={{ margin: '4px 0 0', color: '#64748b' }}>{announcement.target}</p>
              </div>
              <span>{announcement.date}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

export default Announcements;
