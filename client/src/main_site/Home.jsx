import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Fundal from "../assets/Fundal.webp";
import "./home.css";

function Home() {
	return (
		<>
      <div className="home-container">
				<Navbar />
				<div className="fundal-mask">
					<img id="fundal" src={Fundal} />
				</div>
        <span id="overlay"></span>
        {/* <h1 className="mentenanta">PAGINA ESTE IN MENTENANTA! REVENIM CAT DE CURANT POSIBIL!</h1>*/}

				<h1>
					<b>BARBER</b>
					ANDREI VIZITEU
				</h1>
				<h1>
					<b>TUNSORI</b>
					MODERNE
				</h1>
				<h1>
					<b>STIL</b>
					PERSONALIZAT
				</h1>
				<div className="reserveButton">
				<span >
					<Link className="main" to="/programare">PROGRAMEAZĂ-TE</Link>
				</span>
					{/* <p>PE 1 DECEMBRIE PREȚURILE SE VOR ACTUALIZA!</p>
					<Link className="second" to="/servicii">VEZI DETALII AICI</Link> */}
				</div>
			</div>
		</>
	);
}

export default Home;
