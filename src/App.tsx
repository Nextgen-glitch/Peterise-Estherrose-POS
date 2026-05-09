/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Toast from './components/Toast';
import Login from './pages/Login';
import POS from './pages/POS';
import Orders from './pages/Orders';
import Receipts from './pages/Receipts';
import Inventory from './pages/Inventory';
import Dashboard from './pages/Dashboard';
import MenuManagement from './pages/MenuManagement';
import StaffPage from './pages/Staff';
import Settings from './pages/Settings';
import { useStore } from './store';

export default function App() {
  const currentStaff = useStore(state => state.currentStaff);

  return (
    <BrowserRouter>
      <Toast />
      {currentStaff ? (
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/pos" replace />} />
            <Route path="/pos" element={<POS />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/receipts" element={<Receipts />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/menu" element={currentStaff?.role === 'Admin' ? <MenuManagement /> : <Navigate to="/pos" replace />} />
            <Route path="/staff" element={currentStaff?.role === 'Admin' ? <StaffPage /> : <Navigate to="/pos" replace />} />
            <Route path="/settings" element={currentStaff?.role === 'Admin' ? <Settings /> : <Navigate to="/pos" replace />} />
          </Routes>
        </Layout>
      ) : (
        <Routes>
          <Route path="*" element={<Login />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}

