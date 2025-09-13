import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Form, Button, Modal, Nav } from 'react-bootstrap';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import StarRating from '../components/StarRating';
import { validateStoreName, validateEmail, validateStoreAddress } from '../components/FormValidation';

const StoreOwnerDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [storeRatings, setStoreRatings] = useState([]);
  const [myStore, setMyStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [storeForm, setStoreForm] = useState({ name: '', email: '', address: '' });
  const [storeErrors, setStoreErrors] = useState({});
  const location = useLocation();

  useEffect(() => {
    fetchDashboardData();
    fetchStoreRatings();
    fetchMyStore();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/store-owner/dashboard');
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      toast.error('Failed to fetch dashboard data');
      setLoading(false);
    }
  };

  const fetchStoreRatings = async () => {
    try {
      const response = await axios.get('/api/store-owner/ratings');
      setStoreRatings(response.data.data.ratings);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch store ratings');
      setLoading(false);
    }
  };

  const fetchMyStore = async () => {
    try {
      const response = await axios.get('/api/store-owner/store');
      const store = response.data.data?.store;
      if (store) {
        setMyStore(store);
        setStoreForm({
          name: store.name || '',
          email: store.email || '',
          address: store.address || ''
        });
      }
    } catch (error) {
      console.error('Failed to fetch store data:', error);
      toast.error('Failed to load store information');
    }
  };

  const validateStoreForm = () => {
    const errors = {};
    
    const nameError = validateStoreName(storeForm.name);
    if (nameError) errors.name = nameError;
    
    const emailError = validateEmail(storeForm.email);
    if (emailError) errors.email = emailError;
    
    const addressError = validateStoreAddress(storeForm.address);
    if (addressError) errors.address = addressError;
    
    setStoreErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleUpdateStore = async (e) => {
    e.preventDefault();
    if (!validateStoreForm()) return;

    try {
      await axios.put('/api/store-owner/store', storeForm);
      toast.success('Store updated successfully');
      setShowEditModal(false);
      fetchMyStore();
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update store');
    }
  };

  const DashboardOverview = () => (
    <Container fluid className="fade-in-up">
      <Row className="mb-5">
        <Col>
          <div className="d-flex align-items-center mb-4">
            <div className="me-3">
              <div style={{
                background: 'var(--primary-gradient)',
                borderRadius: '16px',
                padding: '1rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'var(--shadow-lg)'
              }}>
                <i className="fas fa-store text-white" style={{ fontSize: '1.5rem' }}></i>
              </div>
            </div>
            <div>
              <h1 className="mb-1" style={{ 
                background: 'var(--primary-gradient)', 
                WebkitBackgroundClip: 'text', 
                WebkitTextFillColor: 'transparent',
                fontWeight: '700'
              }}>
                Store Owner Dashboard
              </h1>
              <p className="text-muted mb-0">Manage your store and track customer feedback</p>
            </div>
          </div>
        </Col>
      </Row>

      {dashboardData && (
        <>
          {/* Store Info Card */}
          <Row className="mb-5">
            <Col>
              <Card className="store-info-card" style={{ 
                background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.2)'
              }}>
                <Card.Header className="d-flex justify-content-between align-items-center" style={{
                  background: 'var(--primary-gradient)',
                  borderRadius: '12px 12px 0 0'
                }}>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-info-circle me-2"></i>
                    <h5 className="mb-0">My Store Information</h5>
                  </div>
                  <Button 
                    variant="light" 
                    size="sm" 
                    onClick={() => setShowEditModal(true)}
                    style={{ 
                      borderRadius: '8px',
                      fontWeight: '500',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}
                  >
                    <i className="fas fa-edit me-1"></i>Edit Store
                  </Button>
                </Card.Header>
                <Card.Body style={{ padding: '2rem' }}>
                  <Row>
                    <Col md={6}>
                      <div className="info-item mb-3">
                        <div className="d-flex align-items-center mb-2">
                          <i className="fas fa-store-alt me-2 text-primary"></i>
                          <strong>Store Name</strong>
                        </div>
                        <p className="ms-4 mb-0" style={{ fontSize: '1.1rem' }}>{dashboardData.store.name}</p>
                      </div>
                      <div className="info-item mb-3">
                        <div className="d-flex align-items-center mb-2">
                          <i className="fas fa-envelope me-2 text-primary"></i>
                          <strong>Email</strong>
                        </div>
                        <p className="ms-4 mb-0" style={{ fontSize: '1.1rem' }}>{dashboardData.store.email}</p>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="info-item mb-3">
                        <div className="d-flex align-items-center mb-2">
                          <i className="fas fa-map-marker-alt me-2 text-primary"></i>
                          <strong>Address</strong>
                        </div>
                        <p className="ms-4 mb-0" style={{ fontSize: '1.1rem' }}>{dashboardData.store.address}</p>
                      </div>
                      <div className="info-item mb-3">
                        <div className="d-flex align-items-center mb-2">
                          <i className="fas fa-calendar-alt me-2 text-primary"></i>
                          <strong>Member Since</strong>
                        </div>
                        <p className="ms-4 mb-0" style={{ fontSize: '1.1rem' }}>
                          {new Date(dashboardData.store.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Statistics Cards */}
          <Row className="mb-5">
            <Col md={3} className="mb-4">
              <Card className="dashboard-card text-white h-100" style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                transform: 'translateY(0)',
                transition: 'all 0.3s ease'
              }}>
                <Card.Body className="d-flex flex-column justify-content-between" style={{ padding: '2rem' }}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h2 className="mb-2" style={{ fontWeight: '700', fontSize: '2.5rem' }}>
                        {dashboardData.stats?.average_rating ? parseFloat(dashboardData.stats.average_rating).toFixed(1) : '0.0'}
                      </h2>
                      <p className="mb-0" style={{ fontSize: '1.1rem', opacity: '0.9' }}>Average Rating</p>
                    </div>
                    <div className="align-self-center">
                      <div style={{
                        background: 'rgba(255,255,255,0.2)',
                        borderRadius: '12px',
                        padding: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <i className="fas fa-star" style={{ fontSize: '1.5rem' }}></i>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <StarRating rating={parseFloat(dashboardData.stats?.average_rating || 0)} readOnly size="sm" />
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3} className="mb-4">
              <Card className="dashboard-card success text-white h-100" style={{
                background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
                transform: 'translateY(0)',
                transition: 'all 0.3s ease'
              }}>
                <Card.Body className="d-flex flex-column justify-content-between" style={{ padding: '2rem' }}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h2 className="mb-2" style={{ fontWeight: '700', fontSize: '2.5rem' }}>
                        {dashboardData.stats?.total_ratings || 0}
                      </h2>
                      <p className="mb-0" style={{ fontSize: '1.1rem', opacity: '0.9' }}>Total Ratings</p>
                    </div>
                    <div className="align-self-center">
                      <div style={{
                        background: 'rgba(255,255,255,0.2)',
                        borderRadius: '12px',
                        padding: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <i className="fas fa-users" style={{ fontSize: '1.5rem' }}></i>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <small style={{ opacity: '0.8' }}>
                      {dashboardData.stats.total_ratings > 0 ? 'Great engagement!' : 'Encourage more reviews'}
                    </small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3} className="mb-4">
              <Card className="dashboard-card warning text-white h-100" style={{
                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                transform: 'translateY(0)',
                transition: 'all 0.3s ease'
              }}>
                <Card.Body className="d-flex flex-column justify-content-between" style={{ padding: '2rem' }}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h2 className="mb-2" style={{ fontWeight: '700', fontSize: '2.5rem' }}>
                        {dashboardData.total_users_rated || 0}
                      </h2>
                      <p className="mb-0" style={{ fontSize: '1.1rem', opacity: '0.9' }}>Users Rated</p>
                    </div>
                    <div className="align-self-center">
                      <div style={{
                        background: 'rgba(255,255,255,0.2)',
                        borderRadius: '12px',
                        padding: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <i className="fas fa-user-friends" style={{ fontSize: '1.5rem' }}></i>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <small style={{ opacity: '0.8' }}>
                      Unique customers who rated
                    </small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3} className="mb-4">
              <Card className="dashboard-card info text-white h-100" style={{
                background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                transform: 'translateY(0)',
                transition: 'all 0.3s ease'
              }}>
                <Card.Body className="d-flex flex-column justify-content-between" style={{ padding: '2rem' }}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h2 className="mb-2" style={{ fontWeight: '700', fontSize: '2.5rem' }}>
                        {dashboardData.monthly_ratings_count || 0}
                      </h2>
                      <p className="mb-0" style={{ fontSize: '1.1rem', opacity: '0.9' }}>This Month</p>
                    </div>
                    <div className="align-self-center">
                      <div style={{
                        background: 'rgba(255,255,255,0.2)',
                        borderRadius: '12px',
                        padding: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <i className="fas fa-calendar" style={{ fontSize: '1.5rem' }}></i>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <small style={{ opacity: '0.8' }}>
                      {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Rating Distribution */}
          {dashboardData.stats && (
            <Row className="mb-4">
              <Col md={6}>
                <Card>
                  <Card.Header>
                    <h5><i className="fas fa-chart-bar me-2"></i>Rating Distribution</h5>
                  </Card.Header>
                  <Card.Body>
                    {[5, 4, 3, 2, 1].map(star => (
                      <div key={star} className="d-flex justify-content-between align-items-center mb-2">
                        <div className="d-flex align-items-center">
                          <span className="me-2">{star}</span>
                          <i className="fas fa-star text-warning"></i>
                        </div>
                        <div className="flex-grow-1 mx-3">
                          <div className="progress" style={{ height: '8px' }}>
                            <div
                              className="progress-bar bg-warning"
                              style={{
                                width: `${dashboardData.stats?.total_ratings > 0 
                                  ? ((dashboardData.stats[`${star === 5 ? 'five' : star === 4 ? 'four' : star === 3 ? 'three' : star === 2 ? 'two' : 'one'}_star`] || 0) / dashboardData.stats.total_ratings) * 100 
                                  : 0}%`
                              }}
                            ></div>
                          </div>
                        </div>
                        <Badge bg="secondary">
                          {dashboardData.stats?.[`${star === 5 ? 'five' : star === 4 ? 'four' : star === 3 ? 'three' : star === 2 ? 'two' : 'one'}_star`] || 0}
                        </Badge>
                      </div>
                    ))}
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6}>
                <Card>
                  <Card.Header>
                    <h5><i className="fas fa-clock me-2"></i>Recent Ratings</h5>
                  </Card.Header>
                  <Card.Body>
                    {!dashboardData.recent_ratings || dashboardData.recent_ratings.length === 0 ? (
                      <p className="text-muted text-center">No recent ratings</p>
                    ) : (
                      dashboardData.recent_ratings.map((rating, index) => (
                        <div key={index} className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                          <div>
                            <strong>{rating.user_name}</strong>
                            <br />
                            <small className="text-muted">{new Date(rating.created_at).toLocaleDateString()}</small>
                          </div>
                          <StarRating rating={parseFloat(rating.rating_value || 0)} readOnly size="sm" />
                        </div>
                      ))
                    )}
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}
        </>
      )}
    </Container>
  );

  const RatingsManagement = () => (
    <Container fluid>
      <Row className="mb-4">
        <Col>
          <h2><i className="fas fa-star me-2"></i>Customer Ratings</h2>
        </Col>
      </Row>

      {storeRatings.length === 0 ? (
        <div className="empty-state">
          <i className="fas fa-star-half-alt"></i>
          <h4>No ratings yet</h4>
          <p>Your store hasn't received any ratings yet. Encourage customers to rate your store!</p>
        </div>
      ) : (
        <Card>
          <Card.Body>
            <Table responsive striped hover>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {storeRatings.map(rating => (
                  <tr key={rating.id}>
                    <td>
                      <div>
                        <strong>{rating.user_name}</strong>
                        <br />
                        <small className="text-muted">{rating.user_email}</small>
                      </div>
                    </td>
                    <td>
                      <StarRating rating={rating.rating_value} readOnly size="sm" />
                    </td>
                    <td>
                      {rating.comment ? (
                        <span>{rating.comment}</span>
                      ) : (
                        <span className="text-muted">No comment</span>
                      )}
                    </td>
                    <td>{new Date(rating.created_at).toLocaleDateString()}</td>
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
            <Nav.Link as={Link} to="/store-owner" className={location.pathname === '/store-owner' ? 'active' : ''}>
              <i className="fas fa-tachometer-alt me-2"></i>Dashboard
            </Nav.Link>
            <Nav.Link as={Link} to="/store-owner/ratings" className={location.pathname === '/store-owner/ratings' ? 'active' : ''}>
              <i className="fas fa-star me-2"></i>Ratings
            </Nav.Link>
          </Nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content flex-grow-1 p-4">
        <Routes>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/ratings" element={<RatingsManagement />} />
        </Routes>
      </div>

      {/* Edit Store Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Store Information</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleUpdateStore}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Store Name *</Form.Label>
              <Form.Control
                type="text"
                value={storeForm.name}
                onChange={(e) => setStoreForm({...storeForm, name: e.target.value})}
                isInvalid={!!storeErrors.name}
                required
              />
              <Form.Control.Feedback type="invalid">
                {storeErrors.name}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email *</Form.Label>
              <Form.Control
                type="email"
                value={storeForm.email}
                onChange={(e) => setStoreForm({...storeForm, email: e.target.value})}
                isInvalid={!!storeErrors.email}
                required
              />
              <Form.Control.Feedback type="invalid">
                {storeErrors.email}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Address *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={storeForm.address}
                onChange={(e) => setStoreForm({...storeForm, address: e.target.value})}
                isInvalid={!!storeErrors.address}
                required
              />
              <Form.Control.Feedback type="invalid">
                {storeErrors.address}
              </Form.Control.Feedback>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Update Store
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default StoreOwnerDashboard;
