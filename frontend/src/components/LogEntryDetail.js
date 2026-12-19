import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, Button, Spinner, Alert } from 'react-bootstrap';

const LogEntryDetail = ({ match }) => {
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiKey, setApiKey] = useState('');
  const [verifyMessage, setVerifyMessage] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const storedKey = localStorage.getItem('tamperApiKey');
    if (storedKey) {
      setApiKey(storedKey);
    }
  }, []);

  const fetchEntry = async () => {
    setLoading(true);
    setVerifyMessage('');
    try {
      const response = await axios.get(
        `/api/logs/sequence/${match.params.sequence}`,
        { headers: { 'Api-Key': apiKey } }
      );
      setEntry(response.data);
    } catch (error) {
      console.error('Error fetching entry:', error.message);
      alert('Error fetching entry. Check API key.');
    } finally {
      setLoading(false);
    }
  };

  const verifyEntryHash = async () => {
    if (!entry) return;
    setIsVerifying(true);
    setVerifyMessage('');
    try {
      const response = await axios.post(
        `/api/logs/verify`,
        { entries: [entry] }, // Simplified - just verify this entry
        { headers: { 'Api-Key': apiKey } }
      );
      setVerifyMessage(response.data.message);
      if (response.data.valid) {
        alert('✅ Entry hash is valid!');
      } else {
        alert('❌ Entry hash verification failed: ' + (response.data.errors?.[0]?.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error verifying entry hash:', error.message);
      setVerifyMessage('Error verifying entry hash.');
    } finally {
      setIsVerifying(false);
    }
  };

  if (!entry) {
    return (
      <Card variant="light">
        <Card.Body>
          <h4>Log Entry Detail</h4>
          <Spinner animation="border" size="lg" />
        </Card.Body>
      </Card>
    );
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h3>📝 Log Entry Detail (Sequence: {entry.sequence})</h3>
      
      <Card variant="light">
        <Card.Header>Entry Information</Card.Header>
        <Card.Body>
          <Table striped>
            <Table.Row>
              <Table.Row>Sequence</Table.Row>
              <Table.Cell>{entry.sequence}</Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Row>Actor</Table.Row>
              <Table.Cell>{entry.actor}</Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Row>Action</Table.Row>
              <Table.Cell>{entry.action}</Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Row>Previous Hash</Table.Row>
              <Table.Cell>{entry.previousHash}</Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Row>Entry Hash</Table.Row>
              <Table.Cell>{entry.entryHash}</Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Row>Created At</Table.Row>
              <Table.Cell>{new Date(entry.createdAt).toLocaleString()}</Table.Cell>
            </Table.Row>
          </Table>
        </Card.Body>
      </Card>

      {/* Hash Verification Section */}
      <Card variant="light" style={{ marginTop: '20px' }}>
        <Card.Header>Hash Verification</Card.Header>
        <Card.Body>
          {entry.sequence === 1 ? (
            <p>This is the genesis entry (no previous hash to verify against).</p>
          ) : (
            <>
              <Button 
                variant="primary" 
                onClick={verifyEntryHash}
                style={{ width: '100%' }}
                disabled={isVerifying}
              >
                {isVerifying ? 'Verifying...' : 'Verify Entry Hash'}
              </Button>
              {verifyMessage && (
                <Alert 
                  variant={verifyMessage.includes('valid') ? 'success' : 'danger'} 
                  style={{ marginTop: '10px' }}
                >
                  {verifyMessage}
                </Alert>
              )}
              <p>
                <strong>Canonical format:</strong> 
                {entry.sequence}|{entry.actor}|{entry.action}|{JSON.stringify(entry.payload)}|{entry.previousHash}
              </p>
            </>
          )}
        </Card.Body>
      </Card>

      {/* Chain Status Button */}
      <Card variant="light" style={{ marginTop: '20px' }}>
        <Card.Header>Full Chain Status</Card.Header>
        <Card.Body>
          <Button 
            variant="link" 
            onClick={() => window.location.href = '/#'}
            style={{ display: 'block', marginBottom: '10px' }}
          >
            Check Full Chain Integrity (from dashboard)
          </Button>
          <small>View from dashboard for full chain verification</small>
        </Card.Body>
      </Card>
    </div>
  );
};

export default LogEntryDetail;