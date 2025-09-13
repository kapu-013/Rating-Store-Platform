import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Modal, Table, Badge, InputGroup } from 'react-bootstrap';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import StarRating from '../components/StarRating';
import { validateRating, validateComment } from '../components/FormValidation';

const UserDashboard = () => {
  const [stores, setStores] = useState([]);
  const [myRatings, setMyRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [ratingForm, setRatingForm] = useState({ rating_value: 0, comment: '' });
  const [ratingErrors, setRatingErrors] = useState({});
  const location = useLocation();

  useEffect(() => {
    fetchStores();
    fetchMyRatings();
  }, [searchTerm, sortBy, sortOrder]);

  const fetchStores = async () => {
    try {
      const params = {
        search: searchTerm,
        sortBy,
        sortOrder,
        limit: 20
      };
      const response = await axios.get('/api/user/stores', { params });
      setStores(response.data.data.stores);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch stores');
      setLoading(false);
    }
  };

  const fetchMyRatings = async () => {
    try {
      const response = await axios.get('/api/user/ratings');
      setMyRatings(response.data.data.ratings);
    } catch (error) {
      toast.error('Failed to fetch your ratings');
    }
  };

  const handleRateStore = (store) => {
    setSelectedStore(store);
    // Check if user already rated this store
    const existingRating = myRatings.find(r => r.store_id === store.id);
    if (existingRating) {
      setRatingForm({
        rating_value: existingRating.rating_value,
        comment: existingRating.comment || ''
      });
    } else {
      setRatingForm({ rating_value: 0, comment: '' });
    }
    setShowRatingModal(true);
  };

  const validateRatingForm = () => {
    const errors = {};
    
    const ratingError = validateRating(ratingForm.rating_value);
    if (ratingError) errors.rating_value = ratingError;
    
    const commentError = validateComment(ratingForm.comment);
    if (commentError) errors.comment = commentError;
    
    setRatingErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (!validateRatingForm()) return;

    try {
      await axios.post('/api/user/ratings', {
        store_id: selectedStore.id,
        rating_value: ratingForm.rating_value,
        comment: ratingForm.comment
      });
      
      toast.success('Rating submitted successfully!');
      setShowRatingModal(false);
      fetchStores();
      fetchMyRatings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit rating');
    }
  };

  const handleDeleteRating = async (storeId) => {
    if (window.confirm('Are you sure you want to delete this rating?')) {
      try {
        await axios.delete(`/api/user/ratings/store/${storeId}`);
        toast.success('Rating deleted successfully');
        fetchStores();
        fetchMyRatings();
      } catch (error) {
        toast.error('Failed to delete rating');
      }
    }
  };

  const StoresBrowser = () => (
    <Container fluid>
      <Row className="mb-4">
        <Col>
          <h2><i className="fas fa-store me-2"></i>Browse Stores</h2>
        </Col>
      </Row>

      {/* Search and Filter Controls */}
      <Row className="mb-4">
        <Col md={6}>
          <InputGroup>
            <InputGroup.Text><i className="fas fa-search"></i></InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search stores by name or address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col md={3}>
          <Form.Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="rating">Sort by Rating</option>
            <option value="name">Sort by Name</option>
            <option value="total_ratings">Sort by Total Ratings</option>
            <option value="created_at">Sort by Date Added</option>
          </Form.Select>
        </Col>
        <Col md={3}>
          <Form.Select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </Form.Select>
        </Col>
      </Row>

      {/* Stores Grid */}
      <Row>
        {stores.length === 0 ? (
          <Col>
            <div className="empty-state">
              <i className="fas fa-store-slash"></i>
              <h4>No stores found</h4>
              <p>Try adjusting your search criteria</p>
            </div>
          </Col>
        ) : (
          stores.map(store => {
            const userRating = myRatings.find(r => r.store_id === store.id);
            return (
              <Col md={6} lg={4} key={store.id} className="mb-4">
                <Card className="store-card h-100">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h5 className="card-title">{store.name}</h5>
                      <Badge bg={store.rating > 4 ? 'success' : store.rating > 3 ? 'warning' : 'secondary'}>
                        {store.rating}★
                      </Badge>
                    </div>
                    <p className="text-muted small mb-2">
                      <i className="fas fa-envelope me-1"></i>{store.email}
                    </p>
                    <p className="text-muted small mb-3">
                      <i className="fas fa-map-marker-alt me-1"></i>{store.address}
                    </p>
                    <div className="mb-3">
                      <StarRating rating={store.rating} readOnly />
                      <small className="text-muted ms-2">({store.total_ratings} reviews)</small>
                    </div>
                    {userRating && (
                      <div className="mb-2">
                        <Badge bg="info">Your Rating: {userRating.rating_value}★</Badge>
                      </div>
                    )}
                    <div className="d-grid gap-2">
                      <Button
                        variant={userRating ? 'outline-primary' : 'primary'}
                        onClick={() => handleRateStore(store)}
                      >
                        <i className={`fas ${userRating ? 'fa-edit' : 'fa-star'} me-2`}></i>
                        {userRating ? 'Update Rating' : 'Rate Store'}
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })
        )}
      </Row>
    </Container>
  );

  const MyRatings = () => (
    <Container fluid>
      <Row className="mb-4">
        <Col>
          <h2><i className="fas fa-star me-2"></i>My Ratings</h2>
        </Col>
      </Row>

      {myRatings.length === 0 ? (
        <div className="empty-state">
          <i className="fas fa-star-half-alt"></i>
          <h4>No ratings yet</h4>
          <p>Start rating stores to see them here</p>
          <Link to="/user" className="btn btn-primary">
            <i className="fas fa-store me-2"></i>Browse Stores
          </Link>
        </div>
      ) : (
        <Card>
          <Card.Body>
            <Table responsive striped hover>
              <thead>
                <tr>
                  <th>Store</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {myRatings.map(rating => (
                  <tr key={rating.id}>
                    <td>
                      <div>
                        <strong>{rating.store_name}</strong>
                        <br />
                        <small className="text-muted">{rating.store_address}</small>
                      </div>
                    </td>
                    <td>
                      <StarRating rating={rating.rating_value} readOnly size="sm" />
                    </td>
                    <td>
                      {rating.comment ? (
                        <span>{rating.comment.length > 50 ? `${rating.comment.substring(0, 50)}...` : rating.comment}</span>
                      ) : (
                        <span className="text-muted">No comment</span>
                      )}
                    </td>
                    <td>{new Date(rating.created_at).toLocaleDateString()}</td>
                    <td>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => handleRateStore({ id: rating.store_id, name: rating.store_name })}
                      >
                        <i className="fas fa-edit"></i>
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDeleteRating(rating.store_id)}
                      >
                        <i className="fas fa-trash"></i>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}
    </Container>
  );

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <div className="sidebar" style={{ width: '250px' }}>
        <div className="p-3">
          <Nav className="flex-column">
            <Nav.Link as={Link} to="/user" className={location.pathname === '/user' ? 'active' : ''}>
              <i className="fas fa-store me-2"></i>Browse Stores
            </Nav.Link>
            <Nav.Link as={Link} to="/user/ratings" className={location.pathname === '/user/ratings' ? 'active' : ''}>
              <i className="fas fa-star me-2"></i>My Ratings
            </Nav.Link>
          </Nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content flex-grow-1 p-4">
        <Routes>
          <Route path="/" element={<StoresBrowser />} />
          <Route path="/ratings" element={<MyRatings />} />
        </Routes>
      </div>

      {/* Rating Modal */}
      <Modal show={showRatingModal} onHide={() => setShowRatingModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {myRatings.find(r => r.store_id === selectedStore?.id) ? 'Update Rating' : 'Rate Store'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmitRating}>
          <Modal.Body>
            {selectedStore && (
              <div className="mb-3">
                <h5>{selectedStore.name}</h5>
                <p className="text-muted">{selectedStore.address}</p>
              </div>
            )}
            
            <Form.Group className="mb-3">
              <Form.Label>Rating *</Form.Label>
              <div className="mb-2">
                <StarRating
                  rating={ratingForm.rating_value}
                  onRatingChange={(value) => setRatingForm({...ratingForm, rating_value: value})}
                  size="lg"
                />
              </div>
              {ratingErrors.rating_value && (
                <div className="text-danger small">{ratingErrors.rating_value}</div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Comment (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={ratingForm.comment}
                onChange={(e) => setRatingForm({...ratingForm, comment: e.target.value})}
                placeholder="Share your experience with this store..."
                isInvalid={!!ratingErrors.comment}
              />
              <Form.Control.Feedback type="invalid">
                {ratingErrors.comment}
              </Form.Control.Feedback>
              <Form.Text className="text-muted">
                Maximum 1000 characters
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowRatingModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={ratingForm.rating_value === 0}>
              {myRatings.find(r => r.store_id === selectedStore?.id) ? 'Update Rating' : 'Submit Rating'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default UserDashboard;
