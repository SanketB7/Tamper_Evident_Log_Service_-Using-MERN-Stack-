import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import 'bootstrap/dist/bootstrap.min.css';
import Dashboard from './components/Dashboard';
import CreateEntry from './components/CreateEntry';
import LogEntryDetail from './components/LogEntryDetail';

const App = () => {
  return (
    <Router>
      <div style={{ minHeight: '100vh' }}>
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
          <div className="container-fluid">
            <Link className="navbar-brand" href="/">
              🛡️ Tamper-Evident Log
            </Link>
            <Button variant="outline-light" onClick={() => window.location.href = '}'}>
              Login
            </Button>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/create" element={<CreateEntry />} />
          <Route path="/entry/:sequence" element={<LogEntryDetail />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;