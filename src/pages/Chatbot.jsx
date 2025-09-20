import { useState } from "react";
import axios from "axios";
//import "../styles/Chatbot.css";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const sendMessage = async () => {
    const res = await axios.post("http://localhost:5000/api/chat", { message: input });
    setMessages([...messages, { user: input, bot: res.data.reply }]);
    setInput("");
  };

  return (
    <div>
      <h2>Chatbot</h2>
      <div>
        {messages.map((msg, i) => (
          <p key={i}><b>You:</b> {msg.user} <br/><b>Bot:</b> {msg.bot}</p>
        ))}
      </div>
      <input value={input} onChange={e => setInput(e.target.value)} />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}
