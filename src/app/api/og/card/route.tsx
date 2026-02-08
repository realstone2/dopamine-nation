import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const station = searchParams.get("station") ?? "도파민의 민족";
  const nickname = searchParams.get("nickname") ?? "익명";
  const ment = searchParams.get("ment") ?? "";
  const wins = parseInt(searchParams.get("wins") ?? "0", 10);
  const losses = parseInt(searchParams.get("losses") ?? "0", 10);
  const balance = parseInt(searchParams.get("balance") ?? "0", 10);

  const balanceColor =
    balance > 0 ? "#10b981" : balance < 0 ? "#ef4444" : "#a1a1aa";
  const accentColor = balanceColor;
  const formattedBalance =
    balance === 0
      ? "0"
      : `${balance > 0 ? "+" : ""}${balance.toLocaleString("ko-KR")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "800px",
          height: "420px",
          display: "flex",
          flexDirection: "row",
          backgroundColor: "#09090b",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        {/* Accent bar */}
        <div
          style={{
            width: "4px",
            height: "100%",
            backgroundColor: accentColor,
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "40px",
            flex: 1,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ color: "#a1a1aa", fontSize: "18px" }}>{station}</div>
            <div
              style={{
                fontSize: "48px",
                fontWeight: "bold",
                marginTop: "12px",
              }}
            >
              {nickname}
            </div>
            <div
              style={{ color: "#a1a1aa", fontSize: "28px", marginTop: "8px" }}
            >
              {ment}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "flex", gap: "32px" }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ color: "#a1a1aa", fontSize: "14px" }}>승리</div>
                <div
                  style={{
                    color: "#10b981",
                    fontSize: "24px",
                    fontWeight: "bold",
                  }}
                >
                  {wins}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ color: "#a1a1aa", fontSize: "14px" }}>패배</div>
                <div
                  style={{
                    color: "#ef4444",
                    fontSize: "24px",
                    fontWeight: "bold",
                  }}
                >
                  {losses}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ color: "#a1a1aa", fontSize: "14px" }}>
                  도파민 수지
                </div>
                <div
                  style={{
                    color: balanceColor,
                    fontSize: "24px",
                    fontWeight: "bold",
                  }}
                >
                  {formattedBalance}
                </div>
              </div>
            </div>
            <div style={{ color: "#52525b", fontSize: "16px" }}>
              도파민의 민족
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 800,
      height: 420,
      headers: {
        "Cache-Control": "public, max-age=300",
      },
    }
  );
}
