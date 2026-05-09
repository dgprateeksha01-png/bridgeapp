const feeRecords = [
  { student: 'Ananya Singh', className: '10 A', amount: '₹12,500', status: 'Paid' },
  { student: 'Rohan Patel', className: '11 B', amount: '₹14,200', status: 'Pending' },
  { student: 'Sara Khan', className: '9 C', amount: '₹11,300', status: 'Pending' },
  { student: 'Mihir Joshi', className: '12 A', amount: '₹13,800', status: 'Paid' },
];

const Fees = () => {
  return (
    <>
      <section className="header">
        <div>
          <h1 className="page-title">Fees</h1>
          <p className="page-description">Track fee payments, update payment status, and view pending invoices.</p>
        </div>
        <button className="button">Update fee status</button>
      </section>

      <section className="section">
        <h2 style={{ marginTop: 0 }}>Fee payments</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Class</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {feeRecords.map((record) => (
              <tr key={record.student}>
                <td>{record.student}</td>
                <td>{record.className}</td>
                <td>{record.amount}</td>
                <td>
                  <span
                    className={`label ${record.status === 'Paid' ? 'success' : 'danger'}`}
                  >
                    {record.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
};

export default Fees;
