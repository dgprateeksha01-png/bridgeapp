const Dashboard = () => {
  return (
    <>
      <section className="header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-description">Get a quick overview of school operations, fee status, and recent activity.</p>
        </div>
        <button className="button">Create announcement</button>
      </section>

      <div className="grid grid-4">
        <div className="card stats-card">
          <div>
            <p className="stats-label">Total students</p>
            <p className="stats-value">1,280</p>
          </div>
          <span className="badge">+12 today</span>
        </div>

        <div className="card stats-card">
          <div>
            <p className="stats-label">Total teachers</p>
            <p className="stats-value">86</p>
          </div>
          <span className="badge">Core faculty</span>
        </div>

        <div className="card stats-card">
          <div>
            <p className="stats-label">Classes & sections</p>
            <p className="stats-value">24</p>
          </div>
          <span className="badge">Grades 1-12</span>
        </div>

        <div className="card stats-card">
          <div>
            <p className="stats-label">Pending fees</p>
            <p className="stats-value">72</p>
          </div>
          <span className="badge warning">Urgent</span>
        </div>
      </div>

      <section className="section" style={{ marginTop: '24px' }}>
        <h2 style={{ marginTop: 0 }}>Summary</h2>
        <div className="grid" style={{ gridTemplateColumns: '1.5fr 1fr', gap: '20px' }}>
          <div>
            <p>Bridge App gives the principal a central place to manage students, teachers, classes, subjects, fee payments, student reports, and announcements.</p>
            <ul style={{ marginTop: '18px', paddingLeft: '20px', color: '#475569' }}>
              <li>Track student enrollment and academic performance</li>
              <li>Assign subjects and manage teaching staff</li>
              <li>Monitor fee payments and generate reports</li>
            </ul>
          </div>

          <div className="section" style={{ background: '#eef2ff' }}>
            <h3 style={{ marginTop: 0 }}>Recent activity</h3>
            <ul className="list">
              <li className="list-item">
                <strong>New teacher added</strong>
                <span>Mathematics department</span>
              </li>
              <li className="list-item">
                <strong>Section B created</strong>
                <span>Class 10</span>
              </li>
              <li className="list-item">
                <strong>Fee reminder sent</strong>
                <span>65 pending invoices</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
};

export default Dashboard;
