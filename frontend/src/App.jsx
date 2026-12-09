import { useEffect, useMemo, useState } from "react";

const API = "http://localhost:3000/notes";

export default function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [isPinned, setIsPinned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiOk, setApiOk] = useState(null);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  // READ ALL - GET /notes
  const load = async () => {
    try {
      const res = await fetch(API);
      const data = await res.json();
      setNotes(data);
      setApiOk(true);
    } catch {
      setApiOk(false);
      setNotes([]);
    }
  };
  useEffect(() => {
    load();
  }, []);

  // CREATE + UPDATE
  const saveNote = async () => {
    if (!title.trim()) return showToast("⚠️ Pehle Title to likh bhai");
    setLoading(true);
    const finalTitle =
      isPinned && !title.startsWith("📌") ? "📌 " + title : title;
    try {
      if (editingId) {
        await fetch(`${API}/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: finalTitle, content }),
        });
        showToast(`✅ Update ho gaya - PATCH /notes/${editingId}`);
      } else {
        await fetch(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: finalTitle, content }),
        });
        showToast("✅ Naya Note ban gaya - POST /notes");
      }
      setTitle("");
      setContent("");
      setEditingId(null);
      setIsPinned(false);
      await load();
    } catch {
      showToast("❌ Backend band hai");
    }
    setLoading(false);
  };

  // DELETE - DELETE /notes/:id
  const delNote = async (id) => {
    if (!confirm("Pakka delete karna hai?")) return;
    await fetch(`${API}/${id}`, { method: "DELETE" });
    showToast(`🗑️ Delete ho gaya - DELETE /notes/${id}`);
    await load();
  };

  // TOGGLE DONE - PATCH /notes/:id
  const toggleDone = async (n) => {
    await fetch(`${API}/${n.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDone: !n.isDone }),
    });
    showToast(n.isDone ? "↩ Wapas Pending" : "✅ Done mark - PATCH");
    await load();
  };

  // READ ONE - GET /notes/:id
  const viewOne = async (id) => {
    const res = await fetch(`${API}/${id}`);
    const n = await res.json();
    alert(
      `GET /notes/${id}\n\nTitle: ${n.title}\nContent: ${n.content}\nDone: ${n.isDone}\nCreated: ${n.createdAt}`,
    );
  };

  const startEdit = (n) => {
    setEditingId(n.id);
    setTitle(n.title.replace("📌 ", ""));
    setContent(n.content);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filtered = useMemo(() => {
    let f = notes.filter((n) =>
      (n.title + " " + n.content).toLowerCase().includes(search.toLowerCase()),
    );
    if (filter === "done") f = f.filter((n) => n.isDone);
    if (filter === "pending") f = f.filter((n) => !n.isDone);
    f.sort(
      (a, b) =>
        (b.title.startsWith("📌") ? 1 : 0) - (a.title.startsWith("📌") ? 1 : 0),
    );
    return f;
  }, [notes, search, filter]);

  const doneCount = notes.filter((n) => n.isDone).length;

  return (
    <div
      style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px 60px" }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
          alignItems: "center",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: "#4f46e5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
              }}
            >
              📝
            </div>
            <h1 style={{ fontSize: 32, margin: 0, fontWeight: 800 }}>
              Mere Notes
            </h1>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                background: "#14532d",
                color: "#86efac",
                padding: "5px 10px",
                borderRadius: 99,
              }}
            >
              ● LIVE • React + NestJS
            </span>
          </div>
          <p style={{ color: "#a1a1aa", fontSize: 13, marginTop: 8 }}>
            React → API → NestJS → Database • Full CRUD
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {[
            { label: "TOTAL", val: notes.length, color: "#fff" },
            { label: "DONE", val: doneCount, color: "#4ade80" },
            {
              label: "PENDING",
              val: notes.length - doneCount,
              color: "#fbbf24",
            },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                background: "#1a1a1f",
                border: "1px solid #2a2a32",
                borderRadius: 14,
                padding: "10px 18px",
                textAlign: "center",
                minWidth: 90,
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>
                {s.val}
              </div>
              <div style={{ fontSize: 11, color: "#71717a", fontWeight: 700 }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "340px 1fr",
          gap: 20,
          marginTop: 28,
          alignItems: "start",
        }}
      >
        <div
          style={{
            background: "#1a1a1f",
            border: "1px solid #2a2a32",
            borderRadius: 20,
            padding: 20,
            position: "sticky",
            top: 20,
          }}
        >
          <h2 style={{ margin: 0 }}>
            {editingId
              ? `✏️ Edit Kar Raha Hai - #${editingId}`
              : "✨ Naya Note Banao"}
          </h2>
          <p style={{ color: "#71717a", fontSize: 12, margin: "6px 0 0" }}>
            {editingId
              ? `PATCH /notes/${editingId} API use hogi`
              : "POST /notes API use hogi"}
          </p>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title likh... ex: Kal ka homework"
            style={{
              width: "100%",
              marginTop: 18,
              background: "#111116",
              border: "1px solid #2a2a32",
              borderRadius: 12,
              padding: "12px 14px",
              color: "#fff",
              fontSize: 14,
            }}
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            placeholder="Content likh... ex: Maths ke 5 question"
            style={{
              width: "100%",
              marginTop: 10,
              background: "#111116",
              border: "1px solid #2a2a32",
              borderRadius: 12,
              padding: "12px 14px",
              color: "#fff",
              fontSize: 14,
              resize: "none",
            }}
          />
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button
              onClick={() => setIsPinned(!isPinned)}
              style={{
                flex: 1,
                background: "#24242b",
                border: "1px solid #2a2a32",
                color: "#fff",
                borderRadius: 12,
                padding: "10px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              📌 Pin: {isPinned ? "ON" : "OFF"}
            </button>
            <button
              onClick={() => {
                setTitle("");
                setContent("");
                setEditingId(null);
              }}
              style={{
                background: "#24242b",
                border: "1px solid #2a2a32",
                color: "#fff",
                borderRadius: 12,
                padding: "10px 16px",
                cursor: "pointer",
              }}
            >
              Clear
            </button>
          </div>
          <button
            onClick={saveNote}
            disabled={loading}
            style={{
              width: "100%",
              marginTop: 12,
              background: "#4f46e5",
              color: "#fff",
              border: "none",
              borderRadius: 12,
              padding: "14px",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            {loading
              ? "Saving..."
              : editingId
                ? "Update Note → PATCH"
                : "+ Add Note → POST /notes"}
          </button>
          {editingId && (
            <button
              onClick={() => {
                setEditingId(null);
                setTitle("");
                setContent("");
              }}
              style={{
                width: "100%",
                marginTop: 8,
                background: "#27272a",
                color: "#fff",
                border: "none",
                borderRadius: 12,
                padding: "10px",
                cursor: "pointer",
              }}
            >
              Cancel Edit
            </button>
          )}
          <div
            style={{
              marginTop: 14,
              background: "rgba(79,70,229,.12)",
              border: "1px solid rgba(79,70,229,.3)",
              borderRadius: 12,
              padding: 12,
              fontSize: 12,
              lineHeight: 1.6,
              color: "#c7d2fe",
            }}
          >
            <b>API Status:</b>{" "}
            {apiOk === null
              ? "Checking..."
              : apiOk
                ? `✅ Connected - ${notes.length} notes mile`
                : "❌ Backend band hai - npm run start:dev chala"}
            <br />
            Backend: <code>http://localhost:3000</code>
          </div>
        </div>

        <div>
          <div
            style={{
              display: "flex",
              gap: 10,
              marginBottom: 14,
              flexWrap: "wrap",
            }}
          >
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="🔍 Notes me search kar..."
              style={{
                flex: 1,
                minWidth: 200,
                background: "#1a1a1f",
                border: "1px solid #2a2a32",
                borderRadius: 99,
                padding: "12px 18px",
                color: "#fff",
              }}
            />
            <div
              style={{
                display: "flex",
                background: "#1a1a1f",
                border: "1px solid #2a2a32",
                borderRadius: 99,
                padding: 4,
                gap: 4,
              }}
            >
              {["all", "pending", "done"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 99,
                    border: "none",
                    fontWeight: 700,
                    cursor: "pointer",
                    background: filter === f ? "#fff" : "transparent",
                    color: filter === f ? "#000" : "#a1a1aa",
                    textTransform: "capitalize",
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: 50,
                background: "#1a1a1f",
                border: "1px dashed #2a2a32",
                borderRadius: 20,
              }}
            >
              <div style={{ fontSize: 48 }}>🗒️</div>
              <b>Abhi koi note nahi hai</b>
              <p style={{ color: "#71717a", fontSize: 13 }}>
                Left side se pehla note bana ke dekh
              </p>
            </div>
          )}

          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}
          >
            {filtered.map((n) => (
              <div
                key={n.id}
                style={{
                  background: "#1a1a1f",
                  border: "1px solid #2a2a32",
                  borderRadius: 16,
                  padding: 16,
                  opacity: n.isDone ? 0.6 : 1,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <h3
                    style={{
                      margin: 0,
                      textDecoration: n.isDone ? "line-through" : "none",
                    }}
                  >
                    {n.title}
                  </h3>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: "4px 8px",
                      borderRadius: 99,
                      background: n.isDone ? "#14532d" : "#713f12",
                      color: n.isDone ? "#86efac" : "#fde68a",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {n.isDone ? "DONE" : "PENDING"}
                  </span>
                </div>
                <p style={{ color: "#a1a1aa", fontSize: 13, lineHeight: 1.5 }}>
                  {n.content}
                </p>
                <p style={{ color: "#52525b", fontSize: 11 }}>
                  ID #{n.id} •{" "}
                  {new Date(n.createdAt).toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <button
                    onClick={() => toggleDone(n)}
                    style={{
                      flex: 1,
                      background: n.isDone ? "#27272a" : "#16a34a",
                      color: "#fff",
                      border: "none",
                      borderRadius: 8,
                      padding: "8px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {n.isDone ? "↩ Undo" : "✓ Done"}
                  </button>
                  <button
                    onClick={() => startEdit(n)}
                    style={{
                      flex: 1,
                      background: "#4f46e5",
                      color: "#fff",
                      border: "none",
                      borderRadius: 8,
                      padding: "8px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => viewOne(n.id)}
                    style={{
                      background: "#24242b",
                      color: "#fff",
                      border: "1px solid #2a2a32",
                      borderRadius: 8,
                      padding: "8px 10px",
                      cursor: "pointer",
                    }}
                  >
                    👁️
                  </button>
                  <button
                    onClick={() => delNote(n.id)}
                    style={{
                      background: "#7f1d1d",
                      color: "#fca5a5",
                      border: "1px solid #991b1b",
                      borderRadius: 8,
                      padding: "8px 10px",
                      cursor: "pointer",
                    }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            background: "#fff",
            color: "#000",
            fontWeight: 800,
            fontSize: 13,
            padding: "12px 20px",
            borderRadius: 99,
            boxShadow: "0 10px 30px rgba(0,0,0,.5)",
            zIndex: 50,
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
