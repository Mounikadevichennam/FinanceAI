function UploadInvoice() {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const steps = [
    ["01", "Document Upload", "Securely upload invoice document"],
    ["02", "Data Extraction", "Read vendor and invoice details"],
    ["03", "Validation", "Check invoice information and totals"],
    ["04", "Risk Analysis", "Identify duplicate and suspicious invoices"],
    ["05", "Approval", "Send invoice for human review"],
  ];

  const handleFileSelected = async (file) => {
    setError("");
    setStatus("");
    setExtractedData(null);
    setCompletedSteps([]);

    if (!file) return;

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowedTypes.includes(file.type)) {
      setError("Invalid format. Please upload PDF, JPG or PNG.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be below 10 MB.");
      return;
    }

    setSelectedFile(file);
    setExtracting(true);
    setStatus("Extracting details from receipt automatically...");

    try {
      const data = await extractInvoice(file);
      const info = data.extracted || {};
      setExtractedData(info);
      setStatus(
        data.warning
          ? `${data.warning} Using defaults for AI review.`
          : `Extracted: ${info.supplier} | ${info.invoice_number} | ₹${info.amount} | Due: ${info.due_date}`
      );
    } catch (err) {
      setError(`Could not read receipt: ${err.message}`);
      setStatus("");
    } finally {
      setExtracting(false);
    }
  };

  const formatSize = (size) =>
    size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(2)} MB`;

  const handleProcess = () => {
    if (!selectedFile || processing || extracting) return;

    setProcessing(true);
    setStatus("Processing invoice with Finora AI...");
    setCompletedSteps([]);

    let currentStep = 0;

    const timer = setInterval(async () => {
      currentStep += 1;
      setCompletedSteps((previous) => [...previous, currentStep]);

      if (currentStep >= steps.length) {
        clearInterval(timer);
        setProcessing(false);
        try {
          const info = extractedData || {};
          const result = await verifyInvoice({
            invoice_number: info.invoice_number || "INV-AUTO",
            supplier: info.supplier || "Unknown Vendor",
            amount: Number(info.amount) || 0,
            invoice_date: info.invoice_date || "2026-12-19",
            due_date: info.due_date || "2026-12-19",
            category: info.category || "General",
            notes: info.notes || `Uploaded: ${selectedFile.name}`,
            use_memory: true,
          });

          setStatus(
            `Status: ${result.verification.status} | Risk: ${result.verification.risk_score}/100 | ${result.verification.reason}`
          );
        } catch (err) {
          setStatus(`Error: ${err.message}`);
        }
      }
    }, 700);
  };

  return (
    <div className="upload-page">
      <div className="upload-heading">
        <div>
          <h1>Upload Invoice</h1>
          <p>Receipt details are extracted automatically for AI review.</p>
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
              <p>Select or drag and drop your invoice document.</p>
            </div>
          </div>

          <div
            className={`drop-zone ${dragging ? "dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFileSelected(e.dataTransfer.files?.[0]);
            }}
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

            <span>Supported formats: PDF, JPG, PNG</span>
            <span>Maximum size: 10 MB</span>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              hidden
              onChange={(e) => {
                handleFileSelected(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>

          {error && <div className="upload-error"><span>!</span>{error}</div>}

          {selectedFile && (
            <div className="selected-file">
              <div className="file-icon">
                {selectedFile.type === "application/pdf" ? "PDF" : "IMG"}
              </div>
              <div className="file-info">
                <strong>{selectedFile.name}</strong>
                <span>{formatSize(selectedFile.size)}</span>
              </div>
              <span className="file-ready">{extracting ? "Reading..." : "Ready"}</span>
              <button
                type="button"
                className="remove-file"
                disabled={processing || extracting}
                onClick={() => {
                  setSelectedFile(null);
                  setExtractedData(null);
                  setCompletedSteps([]);
                  setStatus("");
                  setError("");
                }}
              >
                Remove
              </button>
            </div>
          )}

          {extractedData && (
            <div className="panel" style={{ marginTop: "16px", padding: "14px" }}>
              <strong>Auto-Extracted Receipt Details</strong>
              <p style={{ marginTop: "6px" }}>
                Vendor: <strong>{extractedData.supplier}</strong> · ID:{" "}
                <strong>{extractedData.invoice_number}</strong> · Amount:{" "}
                <strong>₹{extractedData.amount}</strong> · Due:{" "}
                <strong>{extractedData.due_date}</strong>
              </p>
            </div>
          )}

          <button
            type="button"
            className="process-button"
            disabled={!selectedFile || processing || extracting}
            onClick={handleProcess}
          >
            {processing ? "Processing..." : extracting ? "Extracting..." : "✦ Start AI Invoice Review"}
          </button>

          {status && (
            <div className="upload-success">
              <strong>{processing || extracting ? "Processing" : "AI Review Result"}</strong>
              <p>{status}</p>
            </div>
          )}

          <div className="upload-security">
            <span>🔒</span>
            <p>
              Connected to Finora backend for AI invoice risk verification and
              memory recall.
            </p>
          </div>
        </div>

        <div className="upload-info">
          <div className="process-heading">
            <div>
              <h3>AI Processing Steps</h3>
              <p>How your invoice will be reviewed</p>
            </div>
            <span className="ai-badge">AI</span>
          </div>

          <div className="process-list">
            {steps.map((step, index) => {
              const completed = completedSteps.includes(index + 1);
              const current = processing && completedSteps.length === index;

              return (
                <div
                  className={`process-step ${completed ? "completed" : ""} ${current ? "current" : ""}`}
                  key={step[0]}
                >
                  <div className="step-number">{completed ? "✓" : step[0]}</div>
                  <div className="step-content">
                    <strong>{step[1]}</strong>
                    <p>{step[2]}</p>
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
              <p>OCR, validation, duplicate detection and risk assessment will run through the connected backend.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="upload-bottom-grid">
        <div className="upload-tip-card">
          <span className="tip-icon">📄</span>
          <div><h4>Supported Documents</h4><p>PDF documents and JPG/PNG invoice images.</p></div>
        </div>
        <div className="upload-tip-card">
          <span className="tip-icon">⚡</span>
          <div><h4>Automated Review</h4><p>Prepare invoices for extraction and validation.</p></div>
        </div>
        <div className="upload-tip-card">
          <span className="tip-icon">🛡️</span>
          <div><h4>Risk Detection</h4><p>Identify duplicate invoices and mismatched amounts.</p></div>
        </div>
      </div>
    </div>
  );
}