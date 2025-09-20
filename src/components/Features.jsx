import "../styles/Features.css";
import { useNavigate } from "react-router-dom";

function Features() {
  const navigate = useNavigate();

  return (
    <section className="features">
      <h2>Features</h2>
      <ul className="ul">
        <li className="li">
          <button className="button" onClick={() => navigate("/mood-tracker")}>
            <p className="p">Mood Tracker</p>
          </button>
        </li>
        <li className="li">
          <button className="button" onClick={() => navigate("/dashboard")}>
            <p className="p">Chatbot</p>
          </button>
        </li>
        <li className="li">
          <button className="button" onClick={() => navigate("/mentor")}>
            <p className="p">Peers / Mentor</p>
          </button>
        </li>
        <li className="li">
          <button className="button" onClick={() => navigate("/game")}>
            <p className="p">Games</p>
          </button>
        </li>
      </ul>
    </section>
  );
}

export default Features;
