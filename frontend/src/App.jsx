import { useState, useEffect } from "react"
import Row from "./components/Row"
import api from "./axios"
import Login from "./Login"

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState("")
  const [editId, setEditId] = useState(null)
  const [token, setToken] = useState(localStorage.getItem("token"))

  useEffect(() => {
    if (!token) return
    api
      .get("/tasks", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setTasks(res.data))
      .catch(() => alert("Virhe haettaessa tehtäviä"))
  }, [token])

  const handleSave = () => {
    if (!title.trim() || !token) return
    const config = { headers: { Authorization: `Bearer ${token}` } }

    if (editId) {
      api
        .put(`/tasks/update/${editId}`, { title }, config)
        .then((res) => {
          setTasks((prev) => prev.map((t) => (t.id === res.data.id ? res.data : t)))
          setTitle("")
          setEditId(null)
        })
        .catch(() => alert("Virhe muokkaamisessa"))
    } else {
      api
        .post("/tasks/create", { title }, config)
        .then((res) => {
          setTasks((prev) => prev.concat(res.data))
          setTitle("")
        })
        .catch(() => alert("Virhe lisättäessä tehtävää"))
    }
  }

  const deleteTask = (id) => {
    if (!token) return
    api
      .delete(`/tasks/delete/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(() => setTasks((prev) => prev.filter((t) => t.id !== id)))
      .catch(() => alert("Virhe poistossa"))
  }

  const toggleDone = (id, done) => {
    if (!token) return
    const config = { headers: { Authorization: `Bearer ${token}` } }
    api
      .put(`/tasks/update/${id}`, { done: !done }, config)
      .then((res) => {
        setTasks((prev) => prev.map((t) => (t.id === res.data.id ? res.data : t)))
      })
      .catch(() => alert("Virhe tehtävän tilan vaihtamisessa"))
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    setToken(null)
  }

  if (!token) {
    return <Login onLogin={setToken} />
  }

  return (
    <div style={{ maxWidth: "600px", margin: "2rem auto", textAlign: "left" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Todo App</h1>
        <button onClick={handleLogout}>Logout</button>
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSave()}
        placeholder="Write a task..."
        style={{ padding: "0.5rem", marginRight: "0.5rem", width: "60%" }}
      />
      <button onClick={handleSave}>{editId ? "Save" : "Add"}</button>
      {editId && (
        <button
          onClick={() => {
            setTitle("")
            setEditId(null)
          }}
          style={{ marginLeft: "0.5rem" }}
        >
          Cancel
        </button>
      )}

      <ul style={{ paddingLeft: 0, marginTop: "1rem" }}>
        {tasks.map((item) => (
          <Row key={item.id} item={item} deleteTask={deleteTask} toggleDone={toggleDone} />
        ))}
      </ul>
    </div>
  )
}

export default App
