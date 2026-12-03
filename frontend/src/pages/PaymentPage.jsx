import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  CreditCard, Smartphone, Building2, ArrowLeft,
  CheckCircle2, Lock, ChevronDown,
} from 'lucide-react';
import toast from 'react-hot-toast';

/** Simulated payment — no real gateway; demonstrates UI flow for college project. */
function PaymentPage() {
  const { state } = useLocation();      // { book, mode: 'buy'|'rent', days? }
  const navigate = useNavigate();

  const book  = state?.book  || {};
  const mode  = state?.mode  || 'buy';
  const days  = state?.days  || 7;

  const amount = mode === 'buy'
    ? (book.buyPrice ?? 299)
    : (book.rentPricePerDay ?? 20) * days;

  // ── UI state ──────────────────────────────────────────────────────────────
  const [method, setMethod]       = useState('card');   // 'card' | 'upi' | 'netbanking'
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess]     = useState(false);

  // Card fields
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  // UPI
  const [upiId, setUpiId] = useState('');
  // Net Banking
  const [bank, setBank] = useState('');

  const banks = [
    'State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank',
    'Kotak Mahindra Bank', 'Punjab National Bank', 'Bank of Baroda',
    'Canara Bank', 'Union Bank of India', 'Yes Bank',
  ];

  // ── Format card number with spaces ───────────────────────────────────────
  const formatCardNumber = (val) =>
    val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  };

  // ── Validate before pay ───────────────────────────────────────────────────
  const validate = () => {
    if (method === 'card') {
      if (card.number.replace(/\s/g, '').length < 16) return 'Enter a valid 16-digit card number';
      if (!card.name.trim()) return 'Enter cardholder name';
      if (card.expiry.length < 5) return 'Enter valid expiry (MM/YY)';
      if (card.cvv.length < 3) return 'Enter valid CVV';
    }
    if (method === 'upi') {
      if (!upiId.trim() || !upiId.includes('@')) return 'Enter a valid UPI ID (e.g. name@upi)';
    }
    if (method === 'netbanking') {
      if (!bank) return 'Please select a bank';
    }
    return null;
  };

  // ── Simulate payment ──────────────────────────────────────────────────────
  const handlePay = async () => {
    const err = validate();
    if (err) { toast.error(err); return; }

    setProcessing(true);
    // Simulate a 2-second payment gateway call
    await new Promise((r) => setTimeout(r, 2000));
    setProcessing(false);
    setSuccess(true);
  };

  // ── Success screen ────────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="page">
        <div className="payment-success-card">
          <CheckCircle2 size={72} className="payment-success-icon" />
          <h2>Payment Successful!</h2>
          <p className="payment-success-sub">
            {mode === 'buy'
              ? `You have successfully purchased "${book.title}".`
              : `You have rented "${book.title}" for ${days} day${days > 1 ? 's' : ''}.`}
          </p>
          <div className="payment-success-amount">₹{amount.toFixed(2)} paid via {method === 'card' ? 'Card' : method === 'upi' ? 'UPI' : 'Net Banking'}</div>
          <div className="payment-success-actions">
            <button className="btn btn-primary" onClick={() => navigate(`/books/${book._id}`)}>
              Back to Book
            </button>
            <button className="btn btn-outline-secondary" onClick={() => navigate('/books')}>
              Browse More Books
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Payment Form ──────────────────────────────────────────────────────────
  return (
    <div className="page">
      <button className="back-link mb-3 d-inline-flex btn btn-link p-0" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} className="me-1" /> Back
      </button>

      <div className="payment-layout">

        {/* ── Order Summary ── */}
        <div className="payment-summary-card">
          <h5 className="payment-section-title">Order Summary</h5>
          <div className="payment-book-row">
            <img
              src={book.coverImage || 'https://placehold.co/60x80/1e3a5f/ffffff?text=Book'}
              alt={book.title}
              className="payment-book-cover"
              onError={(e) => { e.target.src = 'https://placehold.co/60x80/1e3a5f/ffffff?text=Book'; }}
            />
            <div>
              <p className="payment-book-title">{book.title || 'Book Title'}</p>
              <p className="payment-book-author">{book.author || ''}</p>
              <span className={`badge ${mode === 'buy' ? 'bg-primary' : 'bg-warning text-dark'}`}>
                {mode === 'buy' ? 'Purchase' : `Rent · ${days} days`}
              </span>
            </div>
          </div>

          <hr className="payment-divider" />

          <div className="payment-price-row">
            <span>{mode === 'buy' ? 'Book Price' : `Rent (₹${book.rentPricePerDay ?? 20}/day × ${days} days)`}</span>
            <span>₹{amount.toFixed(2)}</span>
          </div>
          <div className="payment-price-row text-muted small">
            <span>Taxes &amp; Fees</span>
            <span>₹0.00</span>
          </div>
          <hr className="payment-divider" />
          <div className="payment-price-row payment-total">
            <span>Total</span>
            <span>₹{amount.toFixed(2)}</span>
          </div>

          <div className="payment-secure-note">
            <Lock size={13} /> 100% Secure &amp; Encrypted Payment
          </div>
        </div>

        {/* ── Payment Methods ── */}
        <div className="payment-form-card">
          <h5 className="payment-section-title">Payment Method</h5>

          {/* Method Tabs */}
          <div className="payment-method-tabs">
            {[
              { id: 'card', label: 'Card', icon: <CreditCard size={16} /> },
              { id: 'upi',  label: 'UPI',  icon: <Smartphone size={16} /> },
              { id: 'netbanking', label: 'Net Banking', icon: <Building2 size={16} /> },
            ].map((m) => (
              <button
                key={m.id}
                className={`payment-method-tab ${method === m.id ? 'active' : ''}`}
                onClick={() => setMethod(m.id)}
              >
                {m.icon} {m.label}
              </button>
            ))}
          </div>

          {/* ── Card Form ── */}
          {method === 'card' && (
            <div className="payment-fields">
              <div className="mb-3">
                <label className="form-label">Card Number</label>
                <input
                  className="form-control payment-input"
                  placeholder="1234 5678 9012 3456"
                  value={card.number}
                  maxLength={19}
                  onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Cardholder Name</label>
                <input
                  className="form-control payment-input"
                  placeholder="Name on card"
                  value={card.name}
                  onChange={(e) => setCard({ ...card, name: e.target.value })}
                />
              </div>
              <div className="payment-row-2">
                <div>
                  <label className="form-label">Expiry (MM/YY)</label>
                  <input
                    className="form-control payment-input"
                    placeholder="MM/YY"
                    value={card.expiry}
                    maxLength={5}
                    onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="form-label">CVV</label>
                  <input
                    className="form-control payment-input"
                    placeholder="•••"
                    type="password"
                    value={card.cvv}
                    maxLength={4}
                    onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  />
                </div>
              </div>
              <div className="payment-card-logos">
                <span className="card-logo visa">VISA</span>
                <span className="card-logo mc">MC</span>
                <span className="card-logo rupay">RuPay</span>
              </div>
            </div>
          )}

          {/* ── UPI Form ── */}
          {method === 'upi' && (
            <div className="payment-fields">
              <div className="mb-3">
                <label className="form-label">UPI ID</label>
                <input
                  className="form-control payment-input"
                  placeholder="yourname@upi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                />
              </div>
              <div className="upi-apps-row">
                {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
                  <div key={app} className="upi-app-pill">{app}</div>
                ))}
              </div>
              <p className="text-muted small mt-2">
                Enter your UPI ID or scan via your preferred app after clicking Pay.
              </p>
            </div>
          )}

          {/* ── Net Banking Form ── */}
          {method === 'netbanking' && (
            <div className="payment-fields">
              <div className="mb-3">
                <label className="form-label">Select Your Bank</label>
                <div className="payment-select-wrap">
                  <select
                    className="form-select payment-input"
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                  >
                    <option value="">-- Choose a bank --</option>
                    {banks.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="payment-select-icon" />
                </div>
              </div>
              <p className="text-muted small">
                You will be redirected to your bank's secure login page to complete the payment.
              </p>
            </div>
          )}

          {/* Pay Button */}
          <button
            className="btn btn-pay w-100 mt-3"
            onClick={handlePay}
            disabled={processing}
          >
            {processing ? (
              <><span className="spinner-border spinner-border-sm me-2" /> Processing…</>
            ) : (
              <><Lock size={15} className="me-2" /> Pay ₹{amount.toFixed(2)}</>
            )}
          </button>

          <p className="payment-disclaimer">
            This is a demo payment page for a college project. No real transaction occurs.
          </p>
        </div>
      </div>
    </div>
  );
}

export default PaymentPage;
