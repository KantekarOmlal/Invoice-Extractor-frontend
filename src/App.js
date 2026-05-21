import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

// ==============================
// BACKEND URL
// Replace this with your
// Cloudflare Tunnel URL
// ==============================

const API_BASE_URL =
  'https://your-cloudflare-url.trycloudflare.com';

function App() {

  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [allInvoices, setAllInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAllInvoices();
  }, []);

  // ==============================
  // FETCH ALL INVOICES
  // ==============================

  const fetchAllInvoices = async () => {

    try {

      const res = await axios.get(
        `${API_BASE_URL}/all-invoices`
      );

      setAllInvoices(res.data);

    } catch (err) {
      console.log(err);
    }
  };

  // ==============================
  // HANDLE FILE SELECT
  // ==============================

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError('');
  };

  // ==============================
  // HANDLE FILE UPLOAD
  // ==============================

  const handleUpload = async () => {

    if (!file) {
      setError("Please select a PDF file");
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {

      const res = await axios.post(
        `${API_BASE_URL}/extract`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      setResult(res.data);

      // Refresh table
      fetchAllInvoices();

    } catch (err) {

      setError(
        err.response?.data?.detail ||
        "Failed to extract invoice"
      );

    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // DOWNLOAD CSV
  // ==============================

  const downloadCSV = async () => {

    try {

      const res = await axios.get(
        `${API_BASE_URL}/download-csv`,
        {
          responseType: 'blob'
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([res.data])
      );

      const link = document.createElement('a');

      link.href = url;

      link.setAttribute(
        'download',
        'all_invoices.csv'
      );

      document.body.appendChild(link);

      link.click();

      link.remove();

    } catch (err) {
      alert("Failed to download CSV");
    }
  };

  return (

    <div className="App">

      <header className="App-header">

        <h1>AI Invoice Extractor</h1>

        <p>
          Upload PDF • Extract Data • Download CSV
        </p>

      </header>

      <div className="upload-section">

        <input
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
        />

        <button
          onClick={handleUpload}
          disabled={loading || !file}
          className="extract-btn"
        >
          {loading
            ? "Extracting..."
            : "Extract Invoice"}
        </button>

        <button
          onClick={downloadCSV}
          className="csv-btn"
        >
          Download CSV
        </button>

      </div>

      {error && (
        <p className="error">{error}</p>
      )}

      {/* Latest Invoice */}

      {result && (

        <div className="result-container">

          <div className="result-header">

            <h2>Latest Extracted Invoice</h2>

            <span
              className={`confidence ${
                result.confidence >= 75
                  ? 'high'
                  : 'medium'
              }`}
            >
              Confidence:
              {result.confidence}%
            </span>

          </div>

        </div>

      )}

      {/* All Invoices Table */}

      {allInvoices.length > 0 && (

        <div className="invoice-table">

          <h2>All Extracted Invoices</h2>

          <table>

            <thead>

              <tr>

                <th>Invoice Number</th>
                <th>Invoice Date</th>
                <th>Vendor Name</th>
                <th>Buyer Name</th>
                <th>Subtotal</th>
                <th>Tax Amount</th>
                <th>Total</th>
                <th>Due Date</th>
                <th>Status</th>

                <th>Description</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Line Total</th>

              </tr>

            </thead>

            <tbody>

              {allInvoices.map((row, idx) => (

                <tr key={idx}>

                  <td>{row.invoice_number}</td>
                  <td>{row.invoice_date}</td>
                  <td>{row.vendor_name}</td>
                  <td>{row.buyer_name}</td>
                  <td>{row.subtotal}</td>
                  <td>{row.tax_amount}</td>
                  <td>{row.total}</td>
                  <td>{row.due_date}</td>
                  <td>{row.status}</td>

                  <td>{row.description}</td>
                  <td>{row.quantity}</td>
                  <td>{row.unit_price}</td>
                  <td>{row.line_total}</td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>

  );
}

export default App;