import React, { useState } from 'react';
import axios from 'axios';
import { Card, Button, Form, Alert } from 'react-bootstrap';

const CreateEntry = ({ onEntryCreated }) => {
  const [actor, setActor] = useState('');
  const [action, setAction] = useState('');
  const [payload, setPayload] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState('');

  const handleCreate = async () => {
    if (!actor || !action) {
      alert('Please fill in actor and action fields.');
      return;
    }

    setSubmitting(true);
    setStatus('');

    try {
      const response = await axios.post(
        '/api/logs',
        { actor, action, payload: payload ? JSON.parse(payload) : {} },
        { headers: { 'Api-Key': apiKey } }
      );
      
      setStatus('✅ ' + response.data.message);
      onEntryCreated(); // Refresh parent dashboard
      
      // Clear form after a delay
      setTimeout(() => {
        setActor('');
        setAction('');
        setPayload('');
      }, 2000);
    } catch (error) {
      setStatus('❌ ' + (error.response?.data?.error || 'Failed to create entry'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card variant="light">
      <Card.Header>Create New Log Entry</Card.Header>
      <Card.Body>
        <Form>
          <Form.Group controlId="formActor">
            <label className="form-label">Actor</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g., admin, system"
              value={actor}
              onChange={(e) => setActor(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group controlId="formAction">
            <label className="form-label">Action</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g., user_created, deployment"
              value={action}
              onChange={(e) => setAction(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group controlId="formPayload">
            <label className="form-label">Payload (JSON)</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder='e.g., {"key": "value"}'
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
            ></textarea>
          </Form.Group>
        </Form>

        <Button variant="primary" onClick={handleCreate} disabled={submitting}>
          {submitting ? 'Creating...' : 'Add Entry'}
        </Button>

        {status && <Alert variant="success" style={{ marginTop: '10px' }}>{status}</Alert>}
      </Card.Body>
    </Card>
  );
};

export default CreateEntry;