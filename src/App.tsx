import { Route, Routes, useLocation } from "react-router-dom"

import Navbar from "./components/Navbar/Navbar"
import ConsultationsPage from "./pages/ConsultationsPage/ConsultationsPage"
import HomePage from "./pages/HomePage"
import CreateInspectionPage from "./pages/InspectionsPage/CreateInspectionPage/CreateInspectionPage"
import InspectionDetailsPage from "./pages/InspectionsPage/InspectionDetailsPage/InspectionDetailsPage"
import PatientInspectionPage from "./pages/InspectionsPage/PatientInspectionPage/PatientInspectionPage"
import LoginPage from "./pages/LoginPage/LoginPage"
import PatientsPage from "./pages/PatientsPage/PatientsPage"
import ProfilePage from "./pages/ProfilePage/ProfilePage"
import RegisterPage from "./pages/RegisterPage/RegisterPage"
import ReportsPage from "./pages/ReportsPage/ReportsPage"

function App() {
    const location = useLocation()
    const state = location.state as { background?: Location }

    return (
        <>
            <Navbar />

            <Routes location={state?.background || location}>
                <Route path="/" element={<HomePage />} />
                <Route path="/login/" element={<HomePage />} />
                <Route path="/registration/" element={<HomePage />} />
                <Route path="/profile" element={<HomePage />} />
                <Route path="/patients" element={<PatientsPage />} />
                <Route path="/patient/:id" element={<PatientInspectionPage />} />
                <Route path="/inspection/create" element={<CreateInspectionPage />} />
                <Route path="/inspection/:id" element={<InspectionDetailsPage />} />
                <Route path="/consultations" element={<ConsultationsPage />} />
                <Route path="/reports" element={<ReportsPage />} />
            </Routes>

            {location.pathname === "/login/" && <LoginPage />}
            {location.pathname === "/registration/" && <RegisterPage />}
            {location.pathname === "/profile" && <ProfilePage />}
        </>
    )
}

export default App
