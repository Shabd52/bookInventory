import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Pencil, Trash2, BookOpen, Calendar,
  Hash, Building2, ShoppingCart, BookMarked,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../components/ConfirmDialog';
import StarRating from '../components/StarRating';
import { getBookById, deleteBook, rateBook } from '../services/bookService';

const DEFAULT_COVER = 'https://placehold.co/200x270/1e3a5f/ffffff?text=No+Cover';

function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook]               = useState(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting]       = useState(false);

  // Rating state
  const [userRated, setUserRated]       = useState(false);
  const [ratingLoading, setRatingLoading] = useState(false);

  // Rent modal state
  const [showRentModal, setShowRentModal] = useState(false);
  const [rentDays, setRentDays]         = useState(7);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const { data } = await getBookById(id);
        setBook(data.data);
      } catch {
        setError('Book not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [id]);

  /* ── Delete ─────────────────────────────────────────────────────────── */
  const handleDelete = async () => {
    try {
      setDeleting(true);
      await deleteBook(id);
      toast.success('Book deleted successfully');
      navigate('/books');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete book');
    } finally {
      setDeleting(false);
      setShowConfirm(false);
    }
  };

  /* ── Rate ────────────────────────────────────────────────────────────── */
  const handleRate = async (star) => {
    if (userRated) { toast('You have already rated this book.', { icon: '⭐' }); return; }
    try {
      setRatingLoading(true);
      const { data } = await rateBook(id, star);
      setBook((prev) => ({
        ...prev,
        averageRating: data.data.averageRating,
        ratingCount:   data.data.ratingCount,
      }));
      setUserRated(true);
      toast.success(`You rated this book ${star} star${star > 1 ? 's' : ''}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setRatingLoading(false);
    }
  };

  /* ── Payment navigation ──────────────────────────────────────────────── */
  const goToBuy = () => {
    // Merge resolved price into book so PaymentPage always has a value
    navigate('/payment', {
      state: { book: { ...book, buyPrice: book.buyPrice ?? 299 }, mode: 'buy' },
    });
  };

  const goToRent = () => {
    setShowRentModal(false);
    navigate('/payment', {
      state: {
        book: { ...book, rentPricePerDay: book.rentPricePerDay ?? 20 },
        mode: 'rent',
        days: rentDays,
      },
    });
  };

  /* ── Loading / error states ──────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner-border text-primary" />
        <p>Loading book details...</p>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="page">
        <div className="alert alert-danger">{error || 'Book not found'}</div>
        <Link to="/books" className="btn btn-secondary">Back to Books</Link>
      </div>
    );
  }

  const availabilityColor = book.availability === 'Available' ? 'status-available' : 'status-unavailable';

  // Resolved prices — always show buy/rent even if DB field is null
  const buyPrice        = book.buyPrice        ?? 299;
  const rentPricePerDay = book.rentPricePerDay ?? 20;

  return (
    <div className="page">
      {/* Back link */}
      <Link to="/books" className="back-link mb-3 d-inline-flex">
        <ArrowLeft size={16} /> Back to Books
      </Link>

      <div className="book-details-card">

        {/* ── Cover column ── */}
        <div className="book-details-cover">
          <img
            src={book.coverImage || DEFAULT_COVER}
            alt={`${book.title} cover`}
            onError={(e) => { e.target.src = DEFAULT_COVER; }}
          />
          <span className={`status-badge mt-3 ${availabilityColor}`}>
            {book.availability}
          </span>

          {/* Average rating display */}
          <div className="mt-3">
            <StarRating
              value={book.averageRating || 0}
              count={book.ratingCount  || 0}
              size={20}
            />
          </div>

          {/* Interactive rating */}
          <div className="rate-this-book mt-3">
            <p className="rate-label">
              {userRated ? '✅ Thanks for rating!' : 'Rate this book:'}
            </p>
            <StarRating
              value={userRated ? (book.averageRating || 5) : 0}
              interactive={!userRated && !ratingLoading}
              onRate={handleRate}
              size={22}
            />
            {ratingLoading && (
              <div className="spinner-border spinner-border-sm text-warning mt-1" />
            )}
          </div>
        </div>

        {/* ── Info column ── */}
        <div className="book-details-info">

          {/* Header */}
          <div className="book-details-header">
            <div>
              <span className="category-pill mb-2">{book.category}</span>
              <h1 className="book-details-title">{book.title}</h1>
              <p className="book-details-author">by {book.author}</p>
            </div>
            <div className="book-details-actions">
              <Link to={`/books/${id}/edit`} className="btn btn-primary">
                <Pencil size={15} className="me-1" /> Edit
              </Link>
              <button className="btn btn-danger" onClick={() => setShowConfirm(true)}>
                <Trash2 size={15} className="me-1" /> Delete
              </button>
            </div>
          </div>

          {/* Meta grid */}
          <div className="book-details-meta">
            <div className="meta-item">
              <Hash size={16} />
              <div>
                <p className="meta-label">ISBN</p>
                <p className="meta-value">{book.isbn || 'N/A'}</p>
              </div>
            </div>
            <div className="meta-item">
              <Building2 size={16} />
              <div>
                <p className="meta-label">Publisher</p>
                <p className="meta-value">{book.publisher || 'N/A'}</p>
              </div>
            </div>
            <div className="meta-item">
              <Calendar size={16} />
              <div>
                <p className="meta-label">Publication Year</p>
                <p className="meta-value">{book.publicationYear || 'N/A'}</p>
              </div>
            </div>
            <div className="meta-item">
              <BookOpen size={16} />
              <div>
                <p className="meta-label">Copies</p>
                <p className="meta-value">
                  {book.availableCopies} available / {book.totalCopies} total
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          {book.description && (
            <div className="book-details-description">
              <h3 className="description-title">About This Book</h3>
              <p>{book.description}</p>
            </div>
          )}

          {/* Inventory bar */}
          <div className="inventory-bar-wrapper">
            <div className="d-flex justify-content-between mb-1">
              <small>Availability</small>
              <small>{book.availableCopies}/{book.totalCopies} copies</small>
            </div>
            <div className="progress" style={{ height: '8px' }}>
              <div
                className="progress-bar bg-success"
                style={{
                  width: book.totalCopies
                    ? `${(book.availableCopies / book.totalCopies) * 100}%`
                    : '0%',
                }}
              />
            </div>
          </div>

          {/* ── Buy / Rent — always visible ── */}
          <div className="buy-rent-section">
            <h4 className="buy-rent-title">Get This Book</h4>
            <div className="buy-rent-actions">
              <button className="btn btn-buy" onClick={goToBuy}>
                <ShoppingCart size={17} className="me-2" />
                Buy Now &nbsp;·&nbsp; ₹{Number(buyPrice).toFixed(2)}
              </button>
              <button className="btn btn-rent" onClick={() => setShowRentModal(true)}>
                <BookMarked size={17} className="me-2" />
                Rent &nbsp;·&nbsp; ₹{rentPricePerDay}/day
              </button>
            </div>
          </div>

          {/* Added date */}
          <p className="book-details-date">
            Added on {new Date(book.createdAt).toLocaleDateString('en-IN', {
              year: 'numeric', month: 'long', day: 'numeric',
            })}
          </p>
        </div>
      </div>

      {/* ── Rent duration modal ── */}
      {showRentModal && (
        <div className="modal-overlay" onClick={() => setShowRentModal(false)}>
          <div className="rent-modal" onClick={(e) => e.stopPropagation()}>
            <h5 className="mb-3">Choose Rental Duration</h5>
            <div className="rent-days-grid">
              {[3, 7, 14, 30].map((d) => (
                <button
                  key={d}
                  className={`rent-day-btn ${rentDays === d ? 'active' : ''}`}
                  onClick={() => setRentDays(d)}
                >
                  {d} days<br />
                  <small>₹{(rentPricePerDay * d).toFixed(2)}</small>
                </button>
              ))}
            </div>
            <div className="rent-custom-row mt-3">
              <label className="form-label mb-1">Custom days:</label>
              <input
                type="number"
                className="form-control"
                min={1} max={365}
                value={rentDays}
                onChange={(e) => setRentDays(Math.max(1, Number(e.target.value)))}
              />
            </div>
            <div className="rent-modal-total">
              Total: <strong>₹{(rentPricePerDay * rentDays).toFixed(2)}</strong>
            </div>
            <div className="d-flex gap-2 mt-3">
              <button className="btn btn-primary flex-fill" onClick={goToRent}>
                Proceed to Pay
              </button>
              <button className="btn btn-outline-secondary" onClick={() => setShowRentModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm delete */}
      <ConfirmDialog
        show={showConfirm}
        title="Delete Book"
        message={`Are you sure you want to delete "${book.title}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setShowConfirm(false)}
        isLoading={deleting}
      />
    </div>
  );
}

export default BookDetails;
