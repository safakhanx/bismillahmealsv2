import "./App.css";
import {
  BrowserRouter as Router,
  Routes,
  Route,
} from "react-router-dom";
import Login from "./views/auth/login";
import Landing from "./views/landing/landing";
import BeneficiaryRegistration from "./views/auth/register-beneficiary";
import OrganizerRegistration from "./views/auth/register-organizer";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/register-beneficiary"
          element={<BeneficiaryRegistration />}
        />
        <Route
          path="/register-organizer"
          element={<OrganizerRegistration />}
        />
      </Routes>
    </Router>
  );
}

export default App;
