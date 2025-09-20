// src/pages/Dashboard.jsx
import { useEffect, useMemo, useState } from "react";
import Chat from "./Chatbot";
import { useNavigate } from "react-router-dom";

/** Small helper to call your backend with JWT */
async function api(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`http://localhost:5000${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : undefined,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `API ${method} ${path} failed`);
  }
  return res.json();
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [active, setActive] = useState("chat"); // chat | history | analysis | routine | privacy
  const [loading, setLoading] = useState(false);
  const [chats, setChats] = useState([]); // [{_id, role, text, emotion, createdAt}, ...]
  const [analysis, setAnalysis] = useState(null); // summary object
  const [routine, setRoutine] = useState([]);
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  }, []);

  // protect route
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/login");
  }, [navigate]);

  // lazy loaders per tab
  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await api(`/api/chat/history`); // implement on backend
      setChats(data.chats || []);
    } catch (e) {
      console.error(e);
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const loadAnalysis = async () => {
    setLoading(true);
    try {
      const data = await api(`/api/analysis/me`); // returns sentiment distribution & trends
      setAnalysis(data);
    } catch (e) {
      console.error(e);
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const loadRoutine = async () => {
    setLoading(true);
    try {
      const data = await api(`/api/routine/today`, { method: "POST" }); // generate (or fetch existing) routine
      setRoutine(data.items || []);
    } catch (e) {
      console.error(e);
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  // sidebar click handler
  const onNav = async (key) => {
    setActive(key);
    if (key === "history") await loadHistory();
    if (key === "analysis") await loadAnalysis();
    if (key === "routine") await loadRoutine();
  };
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };


  

  const exportData = async () => {
    setLoading(true);
    try {
      const blobJson = await api(`/api/privacy/export`);
      const blob = new Blob([JSON.stringify(blobJson, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "mindcare_data.json";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteData = async () => {
    if (!confirm("This will permanently delete your chat data. Continue?")) return;
    setLoading(true);
    try {
      await api(`/api/privacy/delete`, { method: "DELETE" });
      setChats([]);
      alert("Your data was deleted.");
    } catch (e) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-100 text-gray-900">
      {/* Sidebar */}
      {/* <aside className="w-72 bg-blue-900 text-white p-5 hidden md:block">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">MindCare AI</h1>
          <p className="text-sm mt-1 opacity-80">for Students’ Mental Health</p>
        </div>

       <div className="mt-8 border-t border-white/20 pt-4">
          <div className="text-sm opacity-80">
            <div>{user?.name}</div>
            <div>{user?.gender} • {user?.age}</div>
            <div className="truncate">{user?.email}</div>
            <div className="truncate">{user?.location}</div>
          </div>
          <button onClick={logout} className="mt-4 w-full bg-red-500 hover:bg-red-600 rounded p-2">Logout</button>
        </div>
      </aside> */}

      {/* Main */}
      <main className="flex-1 p-4 md:p-8">
        {/* Mobile topbar */}
        <div className="md:hidden mb-4">
        
        </div>

        {active === "chat" && (
          <section>
            <Chat onNewMessageSaved={loadHistory} />
          </section>
        )}

        {active === "analysis" && (
          <section>
            <h2 className="text-xl font-semibold mb-3">Mood Analysis</h2>
            {loading ? <p>Analyzing…</p> : analysis ? (
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl p-4 shadow">
                  <div className="text-sm opacity-70">Dominate Emotion (last 7 days)</div>
                  <div className="mt-2 text-2xl font-bold">{analysis?.topEmotion || "—"}</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow">
                  <div className="text-sm opacity-70">Stress Trend</div>
                  <div className="mt-2 text-2xl font-bold">{analysis?.stressTrend || "Stable"}</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow">
                  <div className="text-sm opacity-70">Sleep / Routine Hint</div>
                  <div className="mt-2">{analysis?.hint || "Keep consistent sleep & short walks."}</div>
                </div>
                <div className="md:col-span-3 bg-white rounded-xl p-4 shadow">
                  <div className="text-sm opacity-70 mb-2">Emotion Distribution</div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(analysis?.distribution || {}).map(([emo, pct]) => (
                      <div key={emo} className="px-3 py-2 rounded bg-gray-100">
                        {emo}: <span className="font-semibold">{Math.round(pct * 100)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm opacity-70">No analysis yet. Start chatting to generate insights.</p>
            )}
          </section>
        )}

      </main>
    </div>
  );
}
