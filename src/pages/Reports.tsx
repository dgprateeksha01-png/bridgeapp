const reportData = [
  { title: 'Top performer', detail: 'Ananya Singh — 98% average' },
  { title: 'Most improved', detail: 'Sara Khan — +12 points' },
  { title: 'Needs attention', detail: 'Rohan Patel — focus on mathematics' },
];

const Reports = () => {
  return (
    <>
      <section className="header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-description">View performance summaries, identify top students, and find areas for improvement.</p>
        </div>
        <button className="button">Generate report</button>
      </section>

      <section className="section">
        <h2 style={{ marginTop: 0 }}>Performance highlights</h2>
        <ul className="list">
          {reportData.map((item) => (
            <li key={item.title} className="list-item">
              <strong>{item.title}</strong>
              <span>{item.detail}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

export default Reports;
