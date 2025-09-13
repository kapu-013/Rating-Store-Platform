import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Nav, Tab, Table, Button, Modal, Form, Badge } from 'react-bootstrap';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { validateUser, validateStore } from '../components/FormValidation';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'user', address: '' });
  const [storeForm, setStoreForm] = useState({ name: '', email: '', address: '', owner_id: '' });
  const [userErrors, setUserErrors] = useState({});
  const [storeErrors, setStoreErrors] = useState({});
  const location = useLocation();

  useEffect(() => {
    fetchDashboardData();
    fetchUsers();
    fetchStores();
    fetchRatings();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/admin/dashboard');
      setDashboardData(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/api/admin/users');
      setUsers(response.data.data.users);
    } catch (error) {
      toast.error('Failed to fetch users');
    }
  };

  const fetchStores = async () => {
    try {
      const response = await axios.get('/api/admin/stores');
      setStores(response.data.data.stores);
    } catch (error) {
      toast.error('Failed to fetch stores');
    }
  };

  const fetchRatings = async () => {
    try {
      const response = await axios.get('/api/admin/ratings');
      setRatings(response.data.data.ratings);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch ratings');
      setLoading(false);
    }
  };

  const validateUserForm = () => {
    const errors = {};
    
    if (!userForm.name || userForm.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters long';
    }
    
    if (!userForm.email || !/\S+@\S+\.\S+/.test(userForm.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (!userForm.password || userForm.password.length < 6) {
      errors.password = 'Password must be at least 6 characters long';
    }
    
    setUserErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!validateUserForm()) return;

    try {
      await axios.post('/api/admin/users', userForm);
      toast.success('User added successfully');
      setShowUserModal(false);
      setUserForm({ name: '', email: '', password: '', role: 'user', address: '' });
      fetchUsers();
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add user');
    }
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/admin/stores', storeForm);
      toast.success('Store added successfully');
      setShowStoreModal(false);
      setStoreForm({ name: '', email: '', address: '', owner_id: '' });
      fetchStores();
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add store');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`/api/admin/users/${userId}`);
        toast.success('User deleted successfully');
        fetchUsers();
        fetchDashboardData();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  const handleDeleteStore = async (storeId) => {
    if (window.confirm('Are you sure you want to delete this store?')) {
      try {
        await axios.delete(`/api/admin/stores/${storeId}`);
        toast.success('Store deleted successfully');
        fetchStores();
        fetchDashboardData();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete store');
      }
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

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
                <i className="fas fa-tachometer-alt text-white" style={{ fontSize: '1.5rem' }}></i>
              </div>
            </div>
            <div>
              <h1 className="mb-1" style={{ 
                background: 'var(--primary-gradient)', 
                WebkitBackgroundClip: 'text', 
                WebkitTextFillColor: 'transparent',
                fontWeight: '700'
              }}>
                Admin Dashboard
              </h1>
              <p className="text-muted mb-0">Manage users, stores, and monitor platform activity</p>
            </div>
          </div>
        </Col>
      </Row>

      {dashboardData && (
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
                      {dashboardData.users.total_users}
                    </h2>
                    <p className="mb-0" style={{ fontSize: '1.1rem', opacity: '0.9' }}>Total Users</p>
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
                    Platform members
                  </small>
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
                      {dashboardData.stores.total_stores}
                    </h2>
                    <p className="mb-0" style={{ fontSize: '1.1rem', opacity: '0.9' }}>Total Stores</p>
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
                      <i className="fas fa-store" style={{ fontSize: '1.5rem' }}></i>
                    </div>
                  </div>
                </div>
                <div className="mt-3">
                  <small style={{ opacity: '0.8' }}>
                    Registered businesses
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
                      {dashboardData.ratings.total_ratings}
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
                      <i className="fas fa-star" style={{ fontSize: '1.5rem' }}></i>
                    </div>
                  </div>
                </div>
                <div className="mt-3">
                  <small style={{ opacity: '0.8' }}>
                    Platform engagement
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
                      {dashboardData.stores.average_rating}
                    </h2>
                    <p className="mb-0" style={{ fontSize: '1.1rem', opacity: '0.9' }}>Avg Rating</p>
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
                      <i className="fas fa-chart-line" style={{ fontSize: '1.5rem' }}></i>
                    </div>
                  </div>
                </div>
                <div className="mt-3">
                  <small style={{ opacity: '0.8' }}>
                    Platform quality
                  </small>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      <Row>
        <Col md={6}>
          <Card>
            <Card.Header>
              <h5><i className="fas fa-users me-2"></i>User Distribution</h5>
            </Card.Header>
            <Card.Body>
              {dashboardData?.users.role_distribution.map(role => (
                <div key={role.role} className="d-flex justify-content-between mb-2">
                  <span className="text-capitalize">{role.role.replace('_', ' ')}</span>
                  <Badge bg="primary">{role.count}</Badge>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card>
            <Card.Header>
              <h5><i className="fas fa-trophy me-2"></i>Top Rated Stores</h5>
            </Card.Header>
            <Card.Body>
              {dashboardData?.stores.top_stores.map((store, index) => (
                <div key={index} className="d-flex justify-content-between mb-2">
                  <span>{store.name}</span>
                  <div>
                    <Badge bg="warning" className="me-1">{store.rating}★</Badge>
                    <Badge bg="secondary">({store.total_ratings})</Badge>
                  </div>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );

  const UsersManagement = () => (
    <Container fluid>
      <Row className="mb-3">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <h3><i className="fas fa-users me-2"></i>Users Management</h3>
            <Button variant="primary" onClick={() => setShowUserModal(true)}>
              <i className="fas fa-plus me-2"></i>Add User
            </Button>
          </div>
        </Col>
      </Row>

      <Card>
        <Card.Body>
          <Table responsive striped hover>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <Badge bg={user.role === 'admin' ? 'danger' : user.role === 'store_owner' ? 'warning' : 'primary'}>
                      {user.role.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </td>
                  <td>{new Date(user.created_at).toLocaleDateString()}</td>
                  <td>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDeleteUser(user.id)}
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
    </Container>
  );

  const StoresManagement = () => (
    <Container fluid>
      <Row className="mb-3">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <h3><i className="fas fa-store me-2"></i>Stores Management</h3>
            <Button variant="primary" onClick={() => setShowStoreModal(true)}>
              <i className="fas fa-plus me-2"></i>Add Store
            </Button>
          </div>
        </Col>
      </Row>

      <Card>
        <Card.Body>
          <Table responsive striped hover>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Rating</th>
                <th>Total Ratings</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {stores.map(store => (
                <tr key={store.id}>
                  <td>{store.id}</td>
                  <td>{store.name}</td>
                  <td>{store.email}</td>
                  <td>
                    <Badge bg="warning">{store.rating}★</Badge>
                  </td>
                  <td>{store.total_ratings}</td>
                  <td>{new Date(store.created_at).toLocaleDateString()}</td>
                  <td>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDeleteStore(store.id)}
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
    </Container>
  );

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <div className="sidebar" style={{ width: '250px' }}>
        <Nav className="flex-column p-3">
          <Nav.Link as={Link} to="/admin" className={location.pathname === '/admin' ? 'active' : ''}>
            <i className="fas fa-tachometer-alt me-2"></i>Dashboard
          </Nav.Link>
          <Nav.Link as={Link} to="/admin/users" className={location.pathname === '/admin/users' ? 'active' : ''}>
            <i className="fas fa-users me-2"></i>Users
          </Nav.Link>
          <Nav.Link as={Link} to="/admin/stores" className={location.pathname === '/admin/stores' ? 'active' : ''}>
            <i className="fas fa-store me-2"></i>Stores
          </Nav.Link>
        </Nav>
      </div>

      {/* Main Content */}
      <div className="main-content flex-grow-1 p-4">
        <Routes>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/users" element={<UsersManagement />} />
          <Route path="/stores" element={<StoresManagement />} />
        </Routes>
      </div>

      {/* Add User Modal */}
      <Modal show={showUserModal} onHide={() => setShowUserModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Add New User</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddUser}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Name *</Form.Label>
                  <Form.Control
                    type="text"
                    value={userForm.name}
                    onChange={(e) => setUserForm({...userForm, name: e.target.value})}
                    isInvalid={!!userErrors.name}
                    required
                  />
                  <Form.Control.Feedback type="invalid">{userErrors.name}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email *</Form.Label>
                  <Form.Control
                    type="email"
                    value={userForm.email}
                    onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Password *</Form.Label>
                  <Form.Control
                    type="password"
                    value={userForm.password}
                    onChange={(e) => setUserForm({...userForm, password: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Role</Form.Label>
                  <Form.Select
                    value={userForm.role}
                    onChange={(e) => setUserForm({...userForm, role: e.target.value})}
                  >
                    <option value="user">User</option>
                    <option value="store_owner">Store Owner</option>
                    <option value="admin">Admin</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Address</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={userForm.address}
                onChange={(e) => setUserForm({...userForm, address: e.target.value})}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowUserModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Add User
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Add Store Modal */}
      <Modal show={showStoreModal} onHide={() => setShowStoreModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Add New Store</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddStore}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Store Name *</Form.Label>
              <Form.Control
                type="text"
                value={storeForm.name}
                onChange={(e) => setStoreForm({...storeForm, name: e.target.value})}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email *</Form.Label>
              <Form.Control
                type="email"
                value={storeForm.email}
                onChange={(e) => setStoreForm({...storeForm, email: e.target.value})}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Address *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={storeForm.address}
                onChange={(e) => setStoreForm({...storeForm, address: e.target.value})}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Owner (Optional)</Form.Label>
              <Form.Select
                value={storeForm.owner_id}
                onChange={(e) => setStoreForm({...storeForm, owner_id: e.target.value})}
              >
                <option value="">Select Owner</option>
                {users.filter(u => u.role === 'store_owner').map(user => (
                  <option key={user.id} value={user.id}>{user.name} ({user.email})</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowStoreModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Add Store
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
