import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { EspadaProvider } from './store/EspadaContext';
import { PublicLandingPage } from './pages/PublicLandingPage';
import { SignInPage } from './pages/SignInPage';
import { BloodBankDashboard } from './pages/BloodBankDashboard';
import { HospitalDashboard } from './pages/HospitalDashboard';
import { DonorDashboard } from './pages/DonorDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { PatientDashboard } from './pages/PatientDashboard';

export const App: React.FC = () => {
  return (
    <EspadaProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicLandingPage />} />
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/patient-auth" element={<SignInPage />} />
          <Route path="/patient" element={<PatientDashboard />} />
          <Route path="/blood-bank" element={<BloodBankDashboard />} />
          <Route path="/hospital" element={<HospitalDashboard />} />
          <Route path="/donor" element={<DonorDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </EspadaProvider>
  );
};

export default App;
