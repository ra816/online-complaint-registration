import { useEffect, useRef, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

// Simple polling-based chat window scoped to a single complaint. Polls every
// 4 seconds for new messages, which is enough for a complaint-status
// conversation without needing a socket server.
const ChatWindow = ({ complaintId }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const logRef = useRef(null);

  const loadMessages = async () => {
    try {
      const res = await api.get(`/messages/${complaintId}`);
      setMessages(res.data);
    } catch (err) {
      // fail silently on poll errors
    }
  };

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 4000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complaintId]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      const res = await api.post(`/messages/${complaintId}`, { text });
      setMessages((prev) => [...prev, res.data]);
      setText("");
    } catch (err) {
      // ignore; user can retry
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="chat-window">
      <div className="chat-log" ref={logRef}>
        {messages.length === 0 && (
          <p style={{ color: "var(--slate)", fontSize: "0.85rem" }}>
            No messages yet. Start the conversation below.
          </p>
        )}
        {messages.map((m) => {
          const mine = m.sender?._id === user?._id || m.sender === user?._id;
          return (
            <div key={m._id} className={`chat-bubble ${mine ? "mine" : "theirs"}`}>
              <div className="who">{mine ? "You" : m.sender?.name || m.senderRole}</div>
              {m.text}
            </div>
          );
        })}
      </div>
      <form className="chat-input-row" onSubmit={handleSend}>
        <input
          type="text"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn btn-primary btn-sm" type="submit" disabled={sending}>
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
