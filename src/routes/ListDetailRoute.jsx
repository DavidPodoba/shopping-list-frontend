import React, { useMemo, useState } from "react";
import { useParams } from "react-router-dom";

const INITIAL_USER = { id: "u-1", name: "Ty", email: "you@example.com" };

const INITIAL_LISTS = {
  "demo-1": {
    id: "demo-1",
    name: "Víkendový nákup",
    ownerId: "u-1",
    isArchived: false,
    members: [
      { userId: "u-1", name: "Ty", role: "owner" },
      { userId: "u-2", name: "Alice", role: "member" },
      { userId: "u-3", name: "Bob", role: "member" },
    ],
    items: [
      { id: "i-1", name: "Mléko", quantity: 2, done: false },
      { id: "i-2", name: "Rohlíky", quantity: 10, done: true },
      { id: "i-3", name: "Máslo", quantity: 1, done: false },
    ],
  },
};

function uid(prefix = "id") {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function ListDetailRoute() {
  const { listId } = useParams();
  const [list, setList] = useState(() => {
    const src = INITIAL_LISTS[listId] || INITIAL_LISTS["demo-1"];
    return JSON.parse(JSON.stringify(src));
  });
  const [currentUser] = useState(INITIAL_USER);
  const isOwner = list.ownerId === currentUser.id;

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(list.name);
  const [showResolved, setShowResolved] = useState(false);

  const filteredItems = useMemo(
    () => (showResolved ? list.items : list.items.filter((i) => !i.done)),
    [list.items, showResolved]
  );

  const handleRename = () => {
    if (!isOwner) return;
    setList((prev) => ({ ...prev, name: titleDraft.trim() || prev.name }));
    setEditingTitle(false);
  };

  const handleToggleArchive = () => {
    if (!isOwner) return;
    setList((prev) => ({ ...prev, isArchived: !prev.isArchived }));
  };

  const handleDeleteList = () => {
    if (!isOwner) return;
    alert("Seznam by byl smazán (mock).");
  };

  const handleAddMember = (nameOrEmail) => {
    if (!isOwner) return;
    const trimmed = String(nameOrEmail).trim();
    if (!trimmed) return;
    setList((prev) => {
      if (prev.members.some((m) => m.name.toLowerCase() === trimmed.toLowerCase())) return prev;
      const newMember = { userId: uid("u"), name: trimmed, role: "member" };
      return { ...prev, members: [...prev.members, newMember] };
    });
  };

  const handleRemoveMember = (userId) => {
    if (!isOwner) return;
    setList((prev) => {
      const target = prev.members.find((m) => m.userId === userId);
      if (!target || target.role === "owner") return prev;
      return { ...prev, members: prev.members.filter((m) => m.userId !== userId) };
    });
  };

  const handleLeave = () => {
    if (isOwner) return;
    setList((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.userId !== currentUser.id),
    }));
    alert("Opustil jsi seznam (mock).");
  };

  const handleAddItem = ({ name, quantity }) => {
    const trimmed = String(name).trim();
    if (!trimmed) return;
    setList((prev) => ({
      ...prev,
      items: [...prev.items, { id: uid("i"), name: trimmed, quantity: quantity || "", done: false }],
    }));
  };

  const handleDeleteItem = (itemId) => {
    setList((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== itemId) }));
  };

  const handleToggleDone = (itemId, done) => {
    setList((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === itemId ? { ...i, done } : i)),
    }));
  };

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <div style={{ fontWeight: 700 }}>🛒 Shopping Lists</div>
        <div style={{ opacity: 0.7 }}>CZ/EN · Light/Dark (mock)</div>
      </header>

      <section style={styles.toolbar}>
        {!editingTitle ? (
          <h1 style={{ margin: 0 }}>
            {list.name}{" "}
            {isOwner && (
              <button style={styles.linkBtn} onClick={() => setEditingTitle(true)}>
                ✎ Přejmenovat
              </button>
            )}
          </h1>
        ) : (
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              style={styles.input}
              placeholder="Název seznamu"
            />
            <button onClick={handleRename} style={styles.primaryBtn}>Uložit</button>
            <button onClick={() => { setTitleDraft(list.name); setEditingTitle(false); }} style={styles.btn}>
              Zrušit
            </button>
          </div>
        )}

        <div style={{ display: "flex", gap: 8 }}>
          <button style={styles.btn} onClick={handleToggleArchive} disabled={!isOwner}>
            {list.isArchived ? "Zrušit archivaci" : "Archivovat"}
          </button>
          <button style={styles.dangerBtn} onClick={handleDeleteList} disabled={!isOwner}>
            Smazat seznam
          </button>
        </div>
      </section>

      <div style={styles.columns}>
        <aside style={styles.card}>
          <h2 style={styles.cardTitle}>Členové</h2>
          <MemberList
            members={list.members}
            isOwner={isOwner}
            onRemoveMember={handleRemoveMember}
          />
          {isOwner ? (
            <AddMemberForm onAddMember={handleAddMember} />
          ) : (
            <LeaveListButton onLeave={handleLeave} />
          )}
        </aside>

        <main style={styles.card}>
          <h2 style={styles.cardTitle}>Položky</h2>
          <ItemFilterToggle
            showResolved={showResolved}
            onChange={setShowResolved}
          />
          <ItemList
            items={filteredItems}
            onToggleDone={handleToggleDone}
            onDeleteItem={handleDeleteItem}
          />
          <NewItemForm onAddItem={handleAddItem} />
        </main>
      </div>
    </div>
  );
}

function MemberList({ members, isOwner, onRemoveMember }) {
  return (
    <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 }}>
      {members.map((m) => (
        <li key={m.userId} style={styles.row}>
          <span>
            <strong>{m.name}</strong>{" "}
            {m.role === "owner" && <span style={styles.badge}>vlastník</span>}
          </span>
          {isOwner && m.role !== "owner" && (
            <button style={styles.smallBtn} onClick={() => onRemoveMember(m.userId)}>
              Odebrat
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function AddMemberForm({ onAddMember }) {
  const [value, setValue] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onAddMember(value);
        setValue("");
      }}
      style={{ marginTop: 12, display: "flex", gap: 8 }}
    >
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="jméno nebo e-mail"
        style={styles.input}
      />
      <button type="submit" style={styles.primaryBtn}>Přidat</button>
    </form>
  );
}

function LeaveListButton({ onLeave }) {
  return (
    <button style={{ ...styles.btn, marginTop: 12 }} onClick={onLeave}>
      Opustit seznam
    </button>
  );
}

function ItemFilterToggle({ showResolved, onChange }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <label style={{ display: "inline-flex", gap: 6, alignItems: "center", cursor: "pointer" }}>
        <input
          type="checkbox"
          checked={showResolved}
          onChange={(e) => onChange(e.target.checked)}
        />
        Zobrazit i vyřešené položky
      </label>
    </div>
  );
}

function ItemList({ items, onToggleDone, onDeleteItem }) {
  if (items.length === 0) {
    return <div style={styles.empty}>Žádné položky k zobrazení.</div>;
  }
  return (
    <ul style={{ listStyle: "none", padding: 0, margin: "8px 0 12px", display: "grid", gap: 8 }}>
      {items.map((it) => (
        <li key={it.id} style={styles.row}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
            <input
              type="checkbox"
              checked={it.done}
              onChange={(e) => onToggleDone(it.id, e.target.checked)}
            />
            <span style={{ textDecoration: it.done ? "line-through" : "none" }}>
              {it.name}
              {String(it.quantity || "") && (
                <span style={{ opacity: 0.7 }}> · {it.quantity}</span>
              )}
            </span>
          </label>
          <button style={styles.smallDangerBtn} onClick={() => onDeleteItem(it.id)}>🗑</button>
        </li>
      ))}
    </ul>
  );
}

function NewItemForm({ onAddItem }) {
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onAddItem({ name, quantity: qty });
        setName("");
        setQty("");
      }}
      style={{ display: "flex", gap: 8 }}
    >
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Název položky"
        style={{ ...styles.input, flex: 2 }}
      />
      <input
        value={qty}
        onChange={(e) => setQty(e.target.value)}
        placeholder="Množství"
        style={{ ...styles.input, flex: 1 }}
      />
      <button type="submit" style={styles.primaryBtn}>Přidat</button>
    </form>
  );
}

const styles = {
  app: { maxWidth: 1100, margin: "24px auto", padding: "0 16px", fontFamily: "system-ui, Arial" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0" },
  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: "12px 0",
    flexWrap: "wrap",
    borderBottom: "1px solid #eee",
  },
  columns: {
    display: "grid",
    gridTemplateColumns: "1fr 2fr",
    gap: 16,
    marginTop: 16,
  },
  card: {
    border: "1px solid #e5e7eb",
    borderRadius: 10,
    padding: 16,
    background: "#fff",
    boxShadow: "0 1px 2px rgba(0,0,0,.04)",
  },
  cardTitle: { marginTop: 0, marginBottom: 8 },
  row: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    padding: "8px 10px",
    border: "1px solid #eee",
    borderRadius: 8,
    background: "#fafafa",
  },
  badge: {
    fontSize: 12,
    padding: "2px 6px",
    borderRadius: 6,
    background: "#eef2ff",
    color: "#3730a3",
    marginLeft: 6,
  },
  input: {
    border: "1px solid #d1d5db",
    borderRadius: 8,
    padding: "8px 10px",
    minWidth: 0,
  },
  btn: {
    border: "1px solid #d1d5db",
    borderRadius: 8,
    background: "#fff",
    padding: "8px 12px",
    cursor: "pointer",
  },
  primaryBtn: {
    border: "1px solid #2563eb",
    borderRadius: 8,
    background: "#2563eb",
    color: "#fff",
    padding: "8px 12px",
    cursor: "pointer",
  },
  dangerBtn: {
    border: "1px solid #ef4444",
    borderRadius: 8,
    background: "#ef4444",
    color: "#fff",
    padding: "8px 12px",
    cursor: "pointer",
  },
  smallBtn: {
    border: "1px solid #d1d5db",
    borderRadius: 6,
    background: "#fff",
    padding: "4px 8px",
    cursor: "pointer",
    fontSize: 12,
  },
  smallDangerBtn: {
    border: "1px solid #ef4444",
    borderRadius: 6,
    background: "#fff",
    color: "#ef4444",
    padding: "4px 8px",
    cursor: "pointer",
    fontSize: 12,
  },
  linkBtn: {
    border: "none",
    background: "transparent",
    color: "#2563eb",
    cursor: "pointer",
    fontSize: 16,
  },
  empty: {
    border: "1px dashed #d1d5db",
    borderRadius: 8,
    padding: 16,
    textAlign: "center",
    color: "#6b7280",
    margin: "6px 0 12px",
  },
};
