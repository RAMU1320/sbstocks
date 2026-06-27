import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import App from './App';

// In production, set REACT_APP_API_URL to your deployed backend URL
// (e.g. https://sbstocks-server.onrender.com). In local dev, leave it
// unset and the CRA "proxy" field in package.json handles it instead.
if (process.env.REACT_APP_API_URL) {
  axios.defaults.baseURL = process.env.REACT_APP_API_URL;
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<React.StrictMode><App /></React.StrictMode>);
