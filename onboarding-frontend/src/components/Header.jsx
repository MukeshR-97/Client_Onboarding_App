export default function Header({ title }) {
  return (
    <div style={{ padding: 20, borderBottom: "1px solid #ccc" }}>
      <h1 style={{ margin: 0 }}>{title}</h1>
    </div>
  );
}