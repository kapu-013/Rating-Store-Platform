import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  const getDashboardLink = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'admin':
        return '/admin';
      case 'user':
        return '/user';
      case 'store_owner':
        return '/store-owner';
      default:
        return '/login';
    }
  };

  return (
    <div className="min-vh-100">
      {/* Ultra Modern Hero Section */}
      <section className="position-relative overflow-hidden" style={{ minHeight: '100vh' }}>
        {/* Animated Background */}
        <div className="position-absolute top-0 start-0 w-100 h-100" style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          zIndex: -2
        }}></div>
        
        {/* Floating Elements */}
        <div className="position-absolute top-0 start-0 w-100 h-100" style={{ zIndex: -1 }}>
          <div className="position-absolute bounce" style={{
            top: '10%',
            left: '10%',
            width: '100px',
            height: '100px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%'
          }}></div>
          <div className="position-absolute pulse" style={{
            top: '60%',
            right: '15%',
            width: '150px',
            height: '150px',
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '30px'
          }}></div>
          <div className="position-absolute bounce" style={{
            bottom: '20%',
            left: '20%',
            width: '80px',
            height: '80px',
            background: 'rgba(255, 255, 255, 0.08)',
            borderRadius: '50%'
          }}></div>
        </div>

        <Container className="position-relative" style={{ zIndex: 1 }}>
          <Row className="align-items-center min-vh-100">
            <Col lg={6} className="text-white">
              <div className="fade-in-up">
                <div className="d-flex align-items-center mb-4">
                  <div className="glass-container p-3 me-3">
                    <i className="fas fa-store" style={{ fontSize: '2rem', color: 'white' }}></i>
                  </div>
                  <div>
                    <h1 className="display-3 fw-bold mb-0" style={{ 
                      fontFamily: 'var(--font-heading)',
                      lineHeight: '1.1'
                    }}>
                      Rate Your<br />
                      <span style={{
                        background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text'
                      }}>Favorite Stores</span>
                    </h1>
                  </div>
                </div>
                
                <p className="fs-5 mb-5 opacity-90" style={{ 
                  lineHeight: '1.6',
                  maxWidth: '500px'
                }}>
                  Discover amazing stores, share your experiences, and help others make informed decisions. 
                  Join our community of reviewers and store owners today!
                </p>
                
                <div className="d-flex flex-wrap gap-3">
                  {isAuthenticated ? (
                    <Link to={getDashboardLink()} className="text-decoration-none">
                      <button className="btn-modern primary" style={{
                        padding: 'var(--space-4) var(--space-8)',
                        fontSize: 'var(--text-lg)',
                        background: 'rgba(255, 255, 255, 0.2)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        color: 'white'
                      }}>
                        <i className="fas fa-tachometer-alt me-2"></i>
                        Go to Dashboard
                      </button>
                    </Link>
                  ) : (
                    <>
                      <Link to="/signup" className="text-decoration-none">
                        <button className="btn-modern primary" style={{
                          padding: 'var(--space-4) var(--space-8)',
                          fontSize: 'var(--text-lg)',
                          background: 'rgba(255, 255, 255, 0.2)',
                          backdropFilter: 'blur(10px)',
                          border: '1px solid rgba(255, 255, 255, 0.3)',
                          color: 'white'
                        }}>
                          <i className="fas fa-user-plus me-2"></i>
                          Get Started
                        </button>
                      </Link>
                      <Link to="/login" className="text-decoration-none">
                        <button className="btn-modern ghost" style={{
                          padding: 'var(--space-4) var(--space-8)',
                          fontSize: 'var(--text-lg)',
                          background: 'transparent',
                          border: '2px solid rgba(255, 255, 255, 0.3)',
                          color: 'white'
                        }}>
                          <i className="fas fa-sign-in-alt me-2"></i>
                          Login
                        </button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </Col>
            
            <Col lg={6} className="text-center">
              <div className="slide-in-left">
                <div className="position-relative">
                  <div className="glass-container p-5" style={{
                    display: 'inline-block'
                  }}>
                    <i className="fas fa-store" style={{ 
                      fontSize: '8rem', 
                      color: 'rgba(255, 255, 255, 0.9)',
                      filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.3))'
                    }}></i>
                  </div>
                  
                  {/* Floating Stats */}
                  <div className="position-absolute top-0 end-0 glass-container p-3 bounce">
                    <div className="text-white text-center">
                      <div className="fw-bold fs-4">1000+</div>
                      <div className="small">Stores</div>
                    </div>
                  </div>
                  
                  <div className="position-absolute bottom-0 start-0 glass-container p-3 pulse">
                    <div className="text-white text-center">
                      <div className="fw-bold fs-4">5000+</div>
                      <div className="small">Reviews</div>
                    </div>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Features Section */}
      <section className="py-5" style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <div className="fade-in-up">
                <h2 className="display-4 fw-bold mb-4 text-white" style={{ 
                  fontFamily: 'var(--font-heading)'
                }}>
                  Why Choose RateMyStore?
                </h2>
                <p className="fs-5 text-white opacity-90 mx-auto" style={{ maxWidth: '600px' }}>
                  Everything you need to discover, rate, and manage store reviews
                </p>
              </div>
            </Col>
          </Row>
          
          <Row className="g-4">
            <Col md={4} className="mb-4">
              <div className="modern-card h-100 text-center p-5 fade-in-up">
                <div className="mb-4">
                  <div className="glass-container d-inline-flex p-4" style={{
                    background: 'var(--gradient-primary)'
                  }}>
                    <i className="fas fa-search" style={{ fontSize: '2.5rem', color: 'white' }}></i>
                  </div>
                </div>
                <h4 className="fw-bold mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
                  Discover Stores
                </h4>
                <p className="text-muted" style={{ lineHeight: '1.6' }}>
                  Search and explore stores in your area with our intelligent discovery system. 
                  Find the perfect place for your needs.
                </p>
              </div>
            </Col>
            
            <Col md={4} className="mb-4">
              <div className="modern-card h-100 text-center p-5 fade-in-up">
                <div className="mb-4">
                  <div className="glass-container d-inline-flex p-4" style={{
                    background: 'var(--gradient-success)'
                  }}>
                    <i className="fas fa-star" style={{ fontSize: '2.5rem', color: 'white' }}></i>
                  </div>
                </div>
                <h4 className="fw-bold mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
                  Rate & Review
                </h4>
                <p className="text-muted" style={{ lineHeight: '1.6' }}>
                  Share your experiences with our intuitive 5-star rating system. 
                  Help others make informed decisions.
                </p>
              </div>
            </Col>
            
            <Col md={4} className="mb-4">
              <div className="modern-card h-100 text-center p-5 fade-in-up">
                <div className="mb-4">
                  <div className="glass-container d-inline-flex p-4" style={{
                    background: 'var(--gradient-info)'
                  }}>
                    <i className="fas fa-chart-line" style={{ fontSize: '2.5rem', color: 'white' }}></i>
                  </div>
                </div>
                <h4 className="fw-bold mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
                  Store Analytics
                </h4>
                <p className="text-muted" style={{ lineHeight: '1.6' }}>
                  Store owners get powerful analytics to track ratings and improve services 
                  based on real user insights.
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* User Types Section */}
      <section className="py-5" style={{ 
        background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)'
      }}>
        <Container>
          <Row className="text-center mb-5">
            <Col>
              <div className="fade-in-up">
                <h2 className="display-4 fw-bold mb-4 text-white" style={{ fontFamily: 'var(--font-heading)' }}>
                  Join Our Community
                </h2>
                <p className="fs-5 text-white opacity-90 mx-auto" style={{ maxWidth: '600px' }}>
                  Different roles, same goal - building a better shopping experience
                </p>
              </div>
            </Col>
          </Row>
          
          <Row className="g-4">
            <Col lg={4} className="mb-4">
              <div className="gradient-card primary h-100 fade-in-up">
                <div className="text-center mb-4">
                  <div className="glass-container d-inline-flex p-3 mb-3" style={{
                    background: 'rgba(255, 255, 255, 0.2)'
                  }}>
                    <i className="fas fa-users" style={{ fontSize: '2rem', color: 'white' }}></i>
                  </div>
                  <h4 className="fw-bold mb-0" style={{ fontFamily: 'var(--font-heading)' }}>
                    Regular Users
                  </h4>
                </div>
                <div className="d-flex flex-column gap-3">
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle me-3" style={{ color: 'rgba(255,255,255,0.8)' }}></i>
                    <span>Browse and search stores</span>
                  </div>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle me-3" style={{ color: 'rgba(255,255,255,0.8)' }}></i>
                    <span>Rate stores (1-5 stars)</span>
                  </div>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle me-3" style={{ color: 'rgba(255,255,255,0.8)' }}></i>
                    <span>Write detailed reviews</span>
                  </div>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle me-3" style={{ color: 'rgba(255,255,255,0.8)' }}></i>
                    <span>View rating history</span>
                  </div>
                </div>
              </div>
            </Col>
            
            <Col lg={4} className="mb-4">
              <div className="gradient-card success h-100 fade-in-up">
                <div className="text-center mb-4">
                  <div className="glass-container d-inline-flex p-3 mb-3" style={{
                    background: 'rgba(255, 255, 255, 0.2)'
                  }}>
                    <i className="fas fa-store" style={{ fontSize: '2rem', color: 'white' }}></i>
                  </div>
                  <h4 className="fw-bold mb-0" style={{ fontFamily: 'var(--font-heading)' }}>
                    Store Owners
                  </h4>
                </div>
                <div className="d-flex flex-column gap-3">
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle me-3" style={{ color: 'rgba(255,255,255,0.8)' }}></i>
                    <span>Manage store information</span>
                  </div>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle me-3" style={{ color: 'rgba(255,255,255,0.8)' }}></i>
                    <span>View customer ratings</span>
                  </div>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle me-3" style={{ color: 'rgba(255,255,255,0.8)' }}></i>
                    <span>Track average ratings</span>
                  </div>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle me-3" style={{ color: 'rgba(255,255,255,0.8)' }}></i>
                    <span>Analytics dashboard</span>
                  </div>
                </div>
              </div>
            </Col>
            
            <Col lg={4} className="mb-4">
              <div className="gradient-card warning h-100 fade-in-up">
                <div className="text-center mb-4">
                  <div className="glass-container d-inline-flex p-3 mb-3" style={{
                    background: 'rgba(255, 255, 255, 0.2)'
                  }}>
                    <i className="fas fa-crown" style={{ fontSize: '2rem', color: 'white' }}></i>
                  </div>
                  <h4 className="fw-bold mb-0" style={{ fontFamily: 'var(--font-heading)' }}>
                    Administrators
                  </h4>
                </div>
                <div className="d-flex flex-column gap-3">
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle me-3" style={{ color: 'rgba(255,255,255,0.8)' }}></i>
                    <span>Manage all users</span>
                  </div>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle me-3" style={{ color: 'rgba(255,255,255,0.8)' }}></i>
                    <span>Add/remove stores</span>
                  </div>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle me-3" style={{ color: 'rgba(255,255,255,0.8)' }}></i>
                    <span>System analytics</span>
                  </div>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle me-3" style={{ color: 'rgba(255,255,255,0.8)' }}></i>
                    <span>Platform oversight</span>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="py-5 position-relative overflow-hidden">
          <div className="position-absolute top-0 start-0 w-100 h-100" style={{
            background: 'linear-gradient(135deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.6) 100%)',
            zIndex: -1
          }}></div>
          
          <Container className="position-relative" style={{ zIndex: 1 }}>
            <Row className="text-center">
              <Col>
                <div className="fade-in-up">
                  <div className="glass-container d-inline-flex p-4 mb-4">
                    <i className="fas fa-rocket" style={{ fontSize: '3rem', color: 'white' }}></i>
                  </div>
                  
                  <h2 className="display-4 fw-bold mb-4 text-white" style={{ fontFamily: 'var(--font-heading)' }}>
                    Ready to Get Started?
                  </h2>
                  <p className="fs-5 mb-5 text-white opacity-90 mx-auto" style={{ maxWidth: '600px' }}>
                    Join thousands of users who are already rating and discovering amazing stores. 
                    Start your journey today!
                  </p>
                  
                  <div className="d-flex flex-wrap justify-content-center gap-4">
                    <Link to="/signup" className="text-decoration-none">
                      <button className="btn-modern primary" style={{
                        padding: 'var(--space-4) var(--space-8)',
                        fontSize: 'var(--text-lg)',
                        background: 'var(--gradient-primary)',
                        border: 'none',
                        color: 'white',
                        boxShadow: 'var(--shadow-xl)'
                      }}>
                        <i className="fas fa-user-plus me-2"></i>
                        Create Account
                      </button>
                    </Link>
                    <Link to="/login" className="text-decoration-none">
                      <button className="btn-modern ghost" style={{
                        padding: 'var(--space-4) var(--space-8)',
                        fontSize: 'var(--text-lg)',
                        background: 'transparent',
                        border: '2px solid rgba(255, 255, 255, 0.3)',
                        color: 'white'
                      }}>
                        <i className="fas fa-sign-in-alt me-2"></i>
                        Sign In
                      </button>
                    </Link>
                  </div>
                </div>
              </Col>
            </Row>
          </Container>
        </section>
      )}
    </div>
  );
};

export default Home;