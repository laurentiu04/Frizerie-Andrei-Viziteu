import { Route, Routes } from "react-router-dom";
import Navbar from "./main_site/Navbar";
import Home from "./main_site/Home";
import Dashboard from "./admin_page/Dashboard";
import Services from "./main_site/Services"
import Contact from "./main_site/contact";
import AdminLogin from "./admin_page/Login";
import BookingPage from "./main_site/BookingPage";

function App() {
	return (
		<>
			<Routes>
				<Route path="/" element={<Home />} />
				<Route path="/programare" element={<BookingPage />} />
				<Route path="/admin" element={<Dashboard />} />
				<Route path="/admin-login" element={<AdminLogin />} />
				<Route path="/servicii" element={<Services />} />
				<Route path="/contact" element={<Contact />} />
			</Routes>
		</>
	);
}

export default App;
