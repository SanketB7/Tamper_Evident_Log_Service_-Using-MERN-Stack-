import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, Button, Alert, Spinner, Table } from 'react-bootstrap';

const Dashboard = () => {
  const [entries, setEntries] = useState([]);
  const [totalEntries, setTotalEntries] = useState(0);
  const [chainIntegrity, setChainIntegrity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiKey, setApiKey] = useState('');
  const [verifyMessage, setVerifyMessage] = useState('');
  const [latestEntries, setLatestEntries] = useState([]);

  // Fetch total entries count
  const fetchTotalEntries = async () => {
    try {
      const response = await axios.get('/api/logs/count', {
        headers: { 'Api-Key': apiKey }
      });
      setTotalEntries(response.data.totalEntries);
    } catch (error) {
      console.error('Error fetching total entries:', error.message);
    }
  };

  // Fetch latest entries
  const fetchLatestEntries = async () => {
    try {
      const response = await axios.get('/api/logs/latest?limit=5', {
        headers: { 'Api-Key': apiKey }
      });
      setLatestEntries(response.data);
    } catch (error) {
      console.error('Error fetching latest entries:', error.message);
    }
  };

  // Verify chain integrity
  const verifyChain = async () => {
    setLoading(true);
    setVerifyMessage('');
    try {
      const response = await axios.get('/api/logs/verify', {
        headers: { 'Api-Key': apiKey }
      });
      setChainIntegrity(response.data);
      setVerifyMessage(response.data.message);
      if (response.data.valid) {
        alert('✅ Hash chain integrity verified successfully!');
      } else {
        alert('⚠️ Hash chain integrity failed:\n' + response.data.errors.map(e => e.error).join('\n'));
      }
    } catch (error) {
      console.error('Error verifying chain:', error.message);
      setVerifyMessage('Error verifying chain. Check API key and connectivity.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch all entries for table
  const fetchEntries = async () => {
    try {
      const response = await axios.get('/api/logs?limit=10', {
        headers: { 'Api-Key': apiKey }
      });
      setEntries(response.data.entries);
    } catch (error) {
      console.error('Error fetching entries:', error.message);
    }
  };

  useEffect(() => {
    // Get API key from localStorage or prompt
    const storedKey = localStorage.getItem('tamperApiKey');
    if (storedKey) {
      setApiKey(storedKey);
      fetchEntries();
      fetchTotalEntries();
      fetchLatestEntries();
    } else {
      // Prompt for API key
      const key = prompt('Enter your API key to access the log dashboard:');
      if (key) {
        setApiKey(key);
        localStorage.setItem('tamperApiKey', key);
        fetchEntries();
        fetchTotalEntries();
        fetchLatestEntries();
      }
    }
  }, [apiKey]);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2>📋 Tamper-Evident Log Dashboard</h2>
      
      {/* Chain Integrity Section */}
      <Card style={{ marginBottom: '20px' }} variant="light">
        <Card.Header>Chain Integrity Status</Card.Header>
        <Card.Body>
          <Button 
            variant={chainIntegrity?.valid ? 'success' : 'danger'} 
            onClick={verifyChain}
            style={{ width: '100%' }}
          >
            {chainIntegrity ? 
              `Verify Chain (${chainIntegrity.valid ? '✅ Valid' : '❌ Invalid'})` 
              : 'Verify Chain'
            }
          </Button>
          {verifyMessage && (
            <Alert variant={chainIntegrity?.valid ? 'success' : 'danger'} style={{ marginTop: '10px' }}>
              {verifyMessage}
            </Alert>
          )}
        </Card.Body>
      </Card>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit', gap: '10px', marginBottom: '20px' }}>
        <Card style={{ padding: '15px' }}>
          <h4>Total Entries</h4>
          <h2>{totalEntries}</h2>
        </Card>
        <Card style={{ padding: '15px' }}>
          <h4>Latest Entry</h4>
          <h2>{latestEntries[0] ? latestEntries[0].sequence : '—'}</h2>
        </Card>
      </div>

      {/* Latest Entries Table */}
      <Card variant="light">
        <Card.Header>Latest Log Entries</Card.Header>
        <Card.Body>
          {loading ? (
            <Spinner animation="border" size="sm" />
          ) : (
            <Table striped bordered hover>
              <Table.Header>
                <Table.Row>
                  <Table.HeaderRow>Seq</Table.HeaderRow>
                  <Table.HeaderRow>Actor</Table.HeaderRow>
                  <Table.HeaderRow>Action</Table.HeaderRow>
                  <Table.HeaderRow>Created At</Table.HeaderRow>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {entries.map((entry) => (
                  <Table.Row key={entry.sequence}>
                    <Table.Cell>{entry.sequence}</Table.Cell>
                    <Table.Cell>{entry.actor}</Table.Cell>
                    <Table.Cell>{entry.action}</Table.Cell>
                    <Table.Cell>{new Date(entry.createdAt).toLocaleString()}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Create Entry Form */}
      <Card variant="light" style={{ marginTop: '20px' }}>
        <Card.Header>Create New Log Entry</Card.Header>
        <Card.Body>
          <div style={{ marginBottom: '15px' }}>
            <label htmlFor="actor" className="form-label">Actor</label>
            <input 
              type="text" 
              id="actor" 
              className="form-control" 
              placeholder="e.g., admin, system"
              defaultValue=""
              onChange={(e) => setActor(e.target.value)}
            />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label htmlFor="action" className="form-label">Action</label>
            <input 
              type="text" 
              id="action" 
              className="form-control" 
              placeholder="e.g., user_created, deployment"
              defaultValue=""
              onChange={(e) => setAction(e.target.value)}
            />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label htmlFor="payload" className="form-label">Payload (JSON)</label>
            <textarea 
              id="payload" 
              className="form-control" 
              rows={3}
              placeholder='e.g., {"userId": "usr123"}'
              defaultValue=""
              onChange={(e) => setPayload(e.target.value)}
            ></textarea>
          </div>
          <Button 
            variant="primary" 
            onClick={handleCreateEntry}
            disabled={!actor || !action}
          >
            Add Entry
          </Button>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Dashboard;