export default function Row({ item, deleteTask, toggleDone }) {
  return (
    <li
      style={{
        margin: "0.5rem 0",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0.5rem 0.5rem",
        borderBottom: "1px solid #ddd",
        textAlign: "left",
        listStyle: "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", flex: 1 }}>
        <input
          type="checkbox"
          checked={item.done}
          onChange={() => toggleDone(item.id, item.done)}
          style={{ marginRight: "0.5rem" }}
        />
        <span
          style={{
            flex: 1,
            textDecoration: item.done ? "line-through" : "none",
          }}
        >
          {item.title}
        </span>
      </div>

      <button
        onClick={() => deleteTask(item.id)}
        style={{
          color: "red",
          backgroundColor: "transparent",
          border: "none",
          fontSize: "1.2rem",
          fontWeight: "bold",
          cursor: "pointer",
        }}
      >
        X
      </button>
    </li>
  )
}
