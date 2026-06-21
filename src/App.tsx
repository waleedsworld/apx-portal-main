import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Route-level code splitting: each portal page loads on demand so the initial
// bundle stays small and a given role only downloads the screens it visits.
const Login = lazy(() => import('./pages/Login'));

// Contractor Portal
const ContractorDashboard = lazy(() => import('./pages/contractor/ContractorDashboard'));
const ComplianceHub = lazy(() => import('./pages/contractor/ComplianceHub'));
const JobBoard = lazy(() => import('./pages/contractor/JobBoard'));
const ActiveJobView = lazy(() => import('./pages/contractor/ActiveJobView'));
const Wallet = lazy(() => import('./pages/contractor/Wallet'));

// Field Manager Portal
const FMDashboard = lazy(() => import('./pages/fm/FMDashboard'));
const FMJobVisit = lazy(() => import('./pages/fm/FMJobVisit'));
const ChangeOrderForm = lazy(() => import('./pages/fm/ChangeOrderForm'));

// Admin Portal
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const LegalCompliance = lazy(() => import('./pages/admin/LegalCompliance'));
const DisputeList = lazy(() => import('./pages/admin/DisputeList'));
const DisputeDetail = lazy(() => import('./pages/admin/DisputeDetail'));
const Ledger = lazy(() => import('./pages/admin/Ledger'));
const PayoutApproval = lazy(() => import('./pages/admin/PayoutApproval'));
const InvestorAccounting = lazy(() => import('./pages/admin/InvestorAccounting'));
const AdminJobList = lazy(() => import('./pages/admin/AdminJobList'));
const AdminMeetings = lazy(() => import('./pages/admin/AdminMeetings'));
const AdminLeads = lazy(() => import('./pages/admin/AdminLeads'));

// Investor Portal
const InvestorDashboard = lazy(() => import('./pages/investor/InvestorDashboard'));
const InvestorReports = lazy(() => import('./pages/investor/InvestorReports'));
const PropertyDetailView = lazy(() => import('./pages/investor/PropertyDetailView'));

// Customer Portal (Magic Links)
const QuoteApproval = lazy(() => import('./pages/customer/QuoteApproval'));
const ReportIssue = lazy(() => import('./pages/customer/ReportIssue'));
const MaterialPurchaseStatus = lazy(() => import('./pages/customer/MaterialPurchaseStatus'));
const MaterialDeliveryConfirmation = lazy(() => import('./pages/customer/MaterialDeliveryConfirmation'));
const CustomerTracker = lazy(() => import('./pages/customer/CustomerTracker'));
const CustomerDashboard = lazy(() => import('./pages/customer/CustomerDashboard'));
const CustomerCredentials = lazy(() => import('./pages/customer/CustomerCredentials'));
const CustomerJobView = lazy(() => import('./pages/customer/CustomerJobView'));
const CustomerPortalLayout = lazy(() => import('./layouts/CustomerPortalLayout'));

function RouteFallback() {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <div
                className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900"
                role="status"
                aria-label="Loading"
            />
        </div>
    );
}

function App() {
    const { isAuthenticated, currentUser } = useAuth();

    return (
        <div className="min-h-screen">
            <Suspense fallback={<RouteFallback />}>
            <Routes>
                {/* Public Routes */}
                <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" replace />} />
                <Route path="/track/:jobId" element={<CustomerTracker />} />

                {/* Contractor Portal */}
                <Route
                    path="/contractor/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={['contractor']}>
                            <ContractorDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/contractor/compliance"
                    element={
                        <ProtectedRoute allowedRoles={['contractor']}>
                            <ComplianceHub />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/contractor/jobs"
                    element={
                        <ProtectedRoute allowedRoles={['contractor']}>
                            <JobBoard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/contractor/jobs/:jobId"
                    element={
                        <ProtectedRoute allowedRoles={['contractor']}>
                            <ActiveJobView />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/contractor/wallet"
                    element={
                        <ProtectedRoute allowedRoles={['contractor']}>
                            <Wallet />
                        </ProtectedRoute>
                    }
                />

                {/* Field Manager Portal */}
                <Route
                    path="/fm/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={['fm']}>
                            <FMDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/fm/visits/:jobId"
                    element={
                        <ProtectedRoute allowedRoles={['fm']}>
                            <FMJobVisit />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/fm/visits/:jobId/change-order"
                    element={
                        <ProtectedRoute allowedRoles={['fm']}>
                            <ChangeOrderForm />
                        </ProtectedRoute>
                    }
                />

                {/* Admin Portal */}
                <Route
                    path="/admin/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/legal-compliance"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <LegalCompliance />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/disputes"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <DisputeList />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/disputes/:disputeId"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <DisputeDetail />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/ledger"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <Ledger />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/payouts"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <PayoutApproval />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/investors"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <InvestorAccounting />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/jobs"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <AdminJobList />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/meetings"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <AdminMeetings />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/leads"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <AdminLeads />
                        </ProtectedRoute>
                    }
                />

                {/* Investor Portal */}
                <Route
                    path="/investor/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={['investor']}>
                            <InvestorDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/investor/orders"
                    element={
                        <ProtectedRoute allowedRoles={['investor']}>
                            <InvestorDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/investor/properties"
                    element={
                        <ProtectedRoute allowedRoles={['investor']}>
                            <InvestorDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/investor/leads"
                    element={
                        <ProtectedRoute allowedRoles={['investor']}>
                            <InvestorDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/investor/reports"
                    element={
                        <ProtectedRoute allowedRoles={['investor']}>
                            <InvestorReports />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/investor/property/:address"
                    element={
                        <ProtectedRoute allowedRoles={['investor']}>
                            <PropertyDetailView />
                        </ProtectedRoute>
                    }
                />

                {/* Customer Portal */}
                <Route element={<ProtectedRoute allowedRoles={['customer']}>
                    <CustomerPortalLayout />
                </ProtectedRoute>}>
                    <Route path="/customer/dashboard" element={<CustomerDashboard />} />
                    <Route path="/materials/:token" element={<MaterialPurchaseStatus />} />
                    <Route path="/materials/:token/delivery" element={<MaterialDeliveryConfirmation />} />
                    <Route path="/issue/:token" element={<ReportIssue />} />
                </Route>

                {/* Public Magic Links */}
                <Route path="/quote/:token" element={<QuoteApproval />} />
                <Route path="/customer/credentials" element={<CustomerCredentials />} />
                <Route path="/customer/jobs/:jobId" element={<CustomerJobView />} />

                {/* Redirect root to login or dashboard based on auth */}
                <Route
                    path="/"
                    element={
                        isAuthenticated && currentUser ? (
                            <Navigate to={
                                currentUser.role === 'admin' ? '/admin/dashboard' :
                                    currentUser.role === 'fm' ? '/fm/dashboard' :
                                        currentUser.role === 'contractor' ? '/contractor/dashboard' :
                                            currentUser.role === 'investor' ? '/investor/dashboard' :
                                                currentUser.role === 'customer' ? '/customer/dashboard' :
                                                    '/login'
                            } replace />
                        ) : (
                            <Navigate to="/login" replace />
                        )
                    }
                />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
            </Suspense>
        </div >
    );
}

export default App;
