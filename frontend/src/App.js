import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const empty = { actor: '', action: '', payload: '', apiKey: '' };

export default function App() {
  const [entries, setEntries] = useState([]);
  const [total, setTotal] = useState(0);
  const [form, setForm] = useState(empty);
  const [notice, setNotice] = useState(null);
  const [selected, setSelected] = useState(null);

  const fail = text => setNotice({ type: 'danger', text });

  const load = useCallback(async () => {
    try {
      const { data } = await axios.get('/api/logs?limit=20');
      setEntries(data.entries);
      setTotal(data.pagination.total);
    } catch {
      setNotice({ type: 'danger', text: 'Cannot reach the API. Is the backend running?' });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const verify = async () => {
    try {
      const { data } = await axios.get('/api/logs/verify');
      setNotice({
        type: data.valid ? 'success' : 'danger',
        text: [data.message, ...data.errors.map(e => e.error)].join('. ')
      });
      load();
    } catch {
      fail('Verification request failed');
    }
  };

  const submit = async event => {
    event.preventDefault();
    let payload;
    try {
      payload = form.payload ? JSON.parse(form.payload) : {};
    } catch {
      return fail('Payload is not valid JSON');
    }
    try {
      await axios.post('/api/logs', { actor: form.actor, action: form.action, payload },
        { headers: { 'Api-Key': form.apiKey } });
      setForm({ ...empty, apiKey: form.apiKey });
      setNotice({ type: 'success', text: 'Entry added' });
      load();
    } catch (error) {
      fail(error.response?.data?.error || 'Could not add entry');
    }
  };

  const input = (name, label, props) => (
    <input className="form-control mb-2" placeholder={label} aria-label={label} value={form[name]}
      onChange={e => setForm({ ...form, [name]: e.target.value })} {...props} />
  );

  return (
    <div className="container py-4">
      <h2>Tamper-Evident Log</h2>
      <p>Total entries: {total}</p>
      <button className="btn btn-primary mb-3" onClick={verify}>Verify chain</button>
      {notice && <div className={`alert alert-${notice.type}`}>{notice.text}</div>}

      <form onSubmit={submit} className="mb-4">
        {input('actor', 'Actor', { required: true })}
        {input('action', 'Action', { required: true })}
        {input('payload', 'Payload (JSON, optional)')}
        {input('apiKey', 'API key', { required: true, type: 'password' })}
        <button className="btn btn-success">Add entry</button>
      </form>

      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead><tr><th>Seq</th><th>Actor</th><th>Action</th><th>Created</th><th></th></tr></thead>
          <tbody>
            {entries.map(e => (
              <tr key={e.sequence}>
                <td>{e.sequence}</td><td>{e.actor}</td><td>{e.action}</td>
                <td>{new Date(e.createdAt).toLocaleString()}</td>
                <td><button className="btn btn-sm btn-link" onClick={() => setSelected(e)}>Details</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected && <pre className="border p-3">{JSON.stringify(selected, null, 2)}</pre>}
    </div>
  );
}
