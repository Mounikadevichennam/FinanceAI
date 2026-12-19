
import { useRef, useState } from "react";

const processingSteps = [
  { number: "01", title: "Document Upload", description: "Securely upload your invoice document" },
  { number: "02", title: "Data Extraction", description: "Read vendor and invoice details" },
  { number: "03", title: "Validation", description: "Check invoice information and totals" },
  { number: "04", title: "Risk Analysis", description: "Identify duplicate and suspicious invoices" },
  { number: "05", title: "Approval", description: "Send invoice for human review" },
];

export default function UploadInvoice() {
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const validateFile = (file) => {
    setError("");
    setStatus("");
    setCompletedSteps([]);

    if (!file) return;

    const allowed = ["application/pdf", "image/jpeg", "image/png"];

    if (!allowed.includes(file.type)) {
      setError("Please select a PDF, JPG or PNG file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be below 10 MB.");
      return;
    }

    setSelectedFile(file);
  };

  const handleFileChange = (event) => {
    validateFile(event.target.files?.[0]);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    validateFile(event.dataTransfer.files?.[0]);
  };

  const removeFile = () => {
    setSelectedFile(null);
    setStatus("");
    setError("");
    setCompletedSteps([]);
  };

  const handleProcess = () => {
    if (!selectedFile || processing) return;

    setProcessing(true);
    setStatus("Processing invoice demo...");
    setCompletedSteps([]);

    let step = 0;

    const interval = setInterval(() => {
      step++;
      setCompletedSteps((previous) => [...previous, step]);

      if (step >= processingSteps.length) {
        clearInterval(interval);
        setProcessing(false);
        setStatus(
          "Demo completed. Backend OCR and AI integration is pending."
        );
      }
    }, 700);
  };

  const formatSize = (size) =>
    size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(2)} MB`;

  return (
    <div className="upload-page">
      <div className="upload-heading">
        <div>
          <h1>Upload Invoice</h1>
          <p>Upload your invoice for AI-powered review.</p>
        </div>
        <span className="upload-page-tag">
          <span className="upload-live-dot"></span>
          AI Invoice Processing
        </span>
      </div>

      <div className="upload-layout">
        <div className="upload-main">
          <div className="upload-card-heading">
            <div className="upload-heading-icon">↑</div>
            <div>
              <h3>Upload Document</h3>
              <p>Select or drag and drop your invoice.</p>
            </div>
          </div>

          <div
            className={`drop-zone ${dragging ? "dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            <div className="upload-cloud">↑</div>
            <h3>Drag and drop your invoice here</h3>
            <p>or browse files from your computer</p>

            <button
              type="button"
              className="browse-button"
              onClick={() => fileInputRef.current?.click()}
            >
              Browse Files
            </button>

            <span>Supported: PDF, JPG, PNG</span>
            <span>Maximum size: 10 MB</span>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              hidden
            />
          </div>

          {error && (
            <div className="upload-error">
              <span>!</span> {error}
            </div>
          )}

          {selectedFile && (
            <div className="selected-file">
              <div className="file-icon">
                {selectedFile.type === "application/pdf" ? "PDF" : "IMG"}
              </div>
              <div className="file-info">
                <strong>{selectedFile.name}</strong>
                <span>{formatSize(selectedFile.size)}</span>
              </div>
              <span className="file-ready">Ready</span>
              <button
                type="button"
                className="remove-file"
                onClick={removeFile}
                disabled={processing}
              >
                Remove
              </button>
            </div>
          )}

          <button
            type="button"
            className="process-button"
            onClick={handleProcess}
            disabled={!selectedFile || processing}
          >
            {processing ? "Processing..." : "✦ Start AI Invoice Review"}
          </button>

          {status && (
            <div className="upload-success">
              <strong>{processing ? "Processing" : "Demo Status"}</strong>
              <p>{status}</p>
            </div>
          )}

          <div className="upload-security">
            <span>🔒</span>
            <p>
              This is a frontend demo. Backend upload and secure storage
              integration is pending.
            </p>
          </div>
        </div>

        <div className="upload-info">
          <div className="process-heading">
            <div>
              <h3>AI Processing Steps</h3>
              <p>Invoice review workflow</p>
            </div>
            <span className="ai-badge">AI</span>
          </div>

          <div className="process-list">
            {processingSteps.map((step, index) => {
              const completed = completedSteps.includes(index + 1);
              const active =
                processing && completedSteps.length === index;

              return (
                <div
                  key={step.number}
                  className={`process-step ${
                    completed ? "completed" : ""
                  } ${active ? "current" : ""}`}
                >
                  <div className="step-number">
                    {completed ? "✓" : step.number}
                  </div>
                  <div className="step-content">
                    <strong>{step.title}</strong>
                    <p>{step.description}</p>
                  </div>
                  {completed && <span className="step-check">✓</span>}
                </div>
              );
            })}
          </div>

          <div className="upload-info-footer">
            <span>✦</span>
            <div>
              <strong>Intelligent Invoice Review</strong>
              <p>
                OCR, validation, duplicate detection and risk assessment
                will run through the connected backend.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="upload-bottom-grid">
        <div className="upload-tip-card">
          <span className="tip-icon">📄</span>
          <div>
            <h4>Supported Documents</h4>
            <p>PDF, JPG and PNG invoices.</p>
          </div>
        </div>

        <div className="upload-tip-card">
          <span className="tip-icon">⚡</span>
          <div>
            <h4>Automated Review</h4>
            <p>Prepare invoices for extraction and validation.</p>
          </div>
        </div>

        <div className="upload-tip-card">
          <span className="tip-icon">🛡️</span>
          <div>
            <h4>Risk Detection</h4>
            <p>Identify duplicate invoices and mismatches.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
