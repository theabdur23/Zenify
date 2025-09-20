export default function Game() {
  return (
    <div style={{ width: "100%", height: "100%" }}>
      <iframe
        src="/game/h.html"
        style={{
          width: "100%",
          height: "600px",
          border: "none",
        }}
        title="Game"
      />
    </div>
  );
}
