import Image from "next/image";

export default function Home() {
  return (
    <main style={{
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      height: "100vh",
      backgroundColor: "#0f172a",
      color: "white",
      fontFamily: "sans-serif",
    }}>

      <h1 style={{ fontSize: "48px", marginBottom: "10px" }}>Admin Panel HADI</h1>
      <p style={{ fontSize: " 18px", opacity: 0.8 }}>Islamic Lifestyle Companion</p>
      <div style={{ marginTop: "30px" }}>
        <button style={{
          padding: "12px 20px",
          marginRight: "10px",
          borderRadius: "10px",
          border: "none",
          backgroundColor: "#22c55e",
          color: "white",
          cursor: "pointer"
        }}>
          Prayer Times
        </button>

        <button style={{
          padding: "12px 20px",
          borderRadius: "8px",
          border: "1px solid white",
          backgroundColor: "transparent",
          color: "white",
          cursor: "pointer"
        }}>
          Qibla Direction
        </button>
      </div>

      <p style={{ marginTop: "40px", fontSize: "14px", opacity: 0.6 }}>
        © 2026 Malayan Tech Labs
      </p>
    </main>
  );
}
