import { useState } from "react";

const SYSTEM_PROMPT = `Si expert na SEO optimalizáciu pre slovenské weby. Používateľ ti pošle URL webstránky a názov podstránky.

Tvojou úlohou je vygenerovať:
1. SEO titulok (50-60 znakov)
2. Meta description (140-155 znakov)
3. 2 alternatívne meta descriptions

Odpovedaj VÝHRADNE vo formáte JSON bez akýchkoľvek markdown backticks, bez vysvetlení, len čistý JSON objekt:
{
  "title": "SEO titulok tu",
  "description": "Hlavný meta description tu",
  "alternatives": [
    "Alternatíva 1",
    "Alternatíva 2"
  ],
  "tips": "Krátky tip prečo sú tieto texty dobré pre SEO"
}

Pravidlá:
- Píš v slovenčine
- Používaj kľúčové slová prirodzene
- Zahrň výzvu k akcii kde to dáva zmysel
- Buď konkrétny a relevantný k danému webu a podstránke`;

export default function SEOGenerator() {
  const [url, setUrl] = useState("");
  const [page, setPage] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  const generate = async () => {
    if (!url.trim() || !page.trim()) {
      setError("Vyplň prosím oba polia.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [
            {
              role: "user",
              content: `URL webu: ${url}\nNázov podstránky: ${page}`,
            },
          ],
        }),
      });

      const data = await response.json();
      const text = data.content.map((i) => i.text || "").join("");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
    } catch (err) {
      setError("Niečo sa pokazilo. Skús to znova.");
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(""), 2000);
  };

  const charColor = (len, min, max) => {
    if (len < min) return "#f59e0b";
    if (len > max) return "#ef4444";
    return "#22c55e";
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f0f14",
      fontFamily: "'Georgia', serif",
      padding: "40px 20px",
      color: "#e8e4dc"
    }}>
      {/* Header */}
      <div style={{ maxWidth: 680, margin: "0 auto" }}>
        <div style={{ marginBottom: 48, textAlign: "center" }}>
          <div style={{
            display: "inline-block",
            background: "linear-gradient(135deg, #c8a96e, #e8d5a3)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontSize: 13,
            letterSpacing: "0.25em",
            textTransform: "uppercase",
            marginBottom: 12,
            fontFamily: "sans-serif"
          }}>
            Nástroj
          </div>
          <h1 style={{
            fontSize: "clamp(32px, 6vw, 52px)",
            fontWeight: 400,
            margin: "0 0 12px",
            lineHeight: 1.1,
            letterSpacing: "-0.02em"
          }}>
            SEO Generátor
          </h1>
          <p style={{
            color: "#8a8070",
            fontSize: 16,
            fontFamily: "sans-serif",
            fontWeight: 300
          }}>
            Zadaj URL a podstránku — AI vygeneruje titulok a description
          </p>
        </div>

        {/* Form */}
        <div style={{
          background: "#18181f",
          border: "1px solid #2a2a35",
          borderRadius: 16,
          padding: "32px",
          marginBottom: 24
        }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{
              display: "block",
              fontSize: 12,
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: "#c8a96e",
              fontFamily: "sans-serif",
              marginBottom: 8
            }}>
              URL Webstránky
            </label>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="napr. levickerybniky.eu"
              style={{
                width: "100%",
                background: "#0f0f14",
                border: "1px solid #2a2a35",
                borderRadius: 8,
                padding: "12px 16px",
                color: "#e8e4dc",
                fontSize: 15,
                fontFamily: "sans-serif",
                outline: "none",
                boxSizing: "border-box",
                transition: "border-color 0.2s"
              }}
              onFocus={(e) => e.target.style.borderColor = "#c8a96e"}
              onBlur={(e) => e.target.style.borderColor = "#2a2a35"}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{
              display: "block",
              fontSize: 12,
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: "#c8a96e",
              fontFamily: "sans-serif",
              marginBottom: 8
            }}>
              Názov Podstránky
            </label>
            <input
              value={page}
              onChange={(e) => setPage(e.target.value)}
              placeholder="napr. Kontakt, História, Aktuality..."
              style={{
                width: "100%",
                background: "#0f0f14",
                border: "1px solid #2a2a35",
                borderRadius: 8,
                padding: "12px 16px",
                color: "#e8e4dc",
                fontSize: 15,
                fontFamily: "sans-serif",
                outline: "none",
                boxSizing: "border-box",
                transition: "border-color 0.2s"
              }}
              onFocus={(e) => e.target.style.borderColor = "#c8a96e"}
              onBlur={(e) => e.target.style.borderColor = "#2a2a35"}
              onKeyDown={(e) => e.key === "Enter" && generate()}
            />
          </div>

          {error && (
            <p style={{
              color: "#ef4444",
              fontSize: 13,
              fontFamily: "sans-serif",
              marginBottom: 16
            }}>{error}</p>
          )}

          <button
            onClick={generate}
            disabled={loading}
            style={{
              width: "100%",
              background: loading ? "#2a2a35" : "linear-gradient(135deg, #c8a96e, #a8894e)",
              color: loading ? "#555" : "#0f0f14",
              border: "none",
              borderRadius: 8,
              padding: "14px",
              fontSize: 14,
              fontFamily: "sans-serif",
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.2s"
            }}
          >
            {loading ? "Generujem..." : "Vygenerovať SEO"}
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: "center", padding: "32px", color: "#8a8070", fontFamily: "sans-serif" }}>
            <div style={{
              width: 32, height: 32,
              border: "2px solid #2a2a35",
              borderTop: "2px solid #c8a96e",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              margin: "0 auto 16px"
            }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            Analyujem web a generujem SEO texty...
          </div>
        )}

        {/* Results */}
        {result && (
          <div style={{ animation: "fadeIn 0.4s ease" }}>
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>

            {/* Google Preview */}
            <div style={{
              background: "#18181f",
              border: "1px solid #2a2a35",
              borderRadius: 16,
              padding: "24px",
              marginBottom: 16
            }}>
              <div style={{
                fontSize: 11,
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                color: "#8a8070",
                fontFamily: "sans-serif",
                marginBottom: 16
              }}>Náhľad v Google</div>

              <div style={{
                background: "#fff",
                borderRadius: 8,
                padding: "16px 20px",
                fontFamily: "Arial, sans-serif"
              }}>
                <div style={{ fontSize: 13, color: "#202124", marginBottom: 2 }}>
                  {url || "vas-web.sk"} › {page.toLowerCase()}
                </div>
                <div style={{ fontSize: 18, color: "#1a0dab", marginBottom: 4 }}>
                  {result.title}
                </div>
                <div style={{ fontSize: 14, color: "#4d5156", lineHeight: 1.5 }}>
                  {result.description}
                </div>
              </div>
            </div>

            {/* Title Card */}
            <ResultCard
              label="SEO Titulok"
              text={result.title}
              min={50} max={60}
              copyKey="title"
              copied={copied}
              onCopy={copyText}
              charColor={charColor}
            />

            {/* Main Description */}
            <ResultCard
              label="Meta Description"
              text={result.description}
              min={140} max={155}
              copyKey="desc"
              copied={copied}
              onCopy={copyText}
              charColor={charColor}
            />

            {/* Alternatives */}
            <div style={{
              background: "#18181f",
              border: "1px solid #2a2a35",
              borderRadius: 16,
              padding: "24px",
              marginBottom: 16
            }}>
              <div style={{
                fontSize: 11,
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                color: "#8a8070",
                fontFamily: "sans-serif",
                marginBottom: 16
              }}>Alternatívy</div>

              {result.alternatives.map((alt, i) => (
                <div key={i} style={{
                  background: "#0f0f14",
                  borderRadius: 8,
                  padding: "14px 16px",
                  marginBottom: i < result.alternatives.length - 1 ? 10 : 0,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: 12
                }}>
                  <p style={{ margin: 0, fontSize: 14, fontFamily: "sans-serif", lineHeight: 1.5, color: "#c8c0b4", flex: 1 }}>
                    {alt}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                    <span style={{
                      fontSize: 11,
                      fontFamily: "sans-serif",
                      color: charColor(alt.length, 140, 155)
                    }}>{alt.length}</span>
                    <button
                      onClick={() => copyText(alt, `alt${i}`)}
                      style={{
                        background: copied === `alt${i}` ? "#22c55e20" : "#2a2a35",
                        border: "none",
                        borderRadius: 6,
                        padding: "6px 12px",
                        color: copied === `alt${i}` ? "#22c55e" : "#8a8070",
                        fontSize: 11,
                        fontFamily: "sans-serif",
                        cursor: "pointer"
                      }}
                    >
                      {copied === `alt${i}` ? "✓" : "Kopírovať"}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Tip */}
            {result.tips && (
              <div style={{
                background: "#c8a96e15",
                border: "1px solid #c8a96e30",
                borderRadius: 12,
                padding: "16px 20px",
                marginBottom: 16
              }}>
                <span style={{ fontSize: 12, color: "#c8a96e", fontFamily: "sans-serif" }}>💡 {result.tips}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ResultCard({ label, text, min, max, copyKey, copied, onCopy, charColor }) {
  return (
    <div style={{
      background: "#18181f",
      border: "1px solid #2a2a35",
      borderRadius: 16,
      padding: "24px",
      marginBottom: 16
    }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12
      }}>
        <span style={{
          fontSize: 11,
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          color: "#8a8070",
          fontFamily: "sans-serif"
        }}>{label}</span>
        <span style={{
          fontSize: 12,
          fontFamily: "sans-serif",
          color: charColor(text.length, min, max),
          fontWeight: 600
        }}>
          {text.length} / {max} znakov
        </span>
      </div>

      <p style={{
        margin: "0 0 16px",
        fontSize: 15,
        lineHeight: 1.6,
        fontFamily: "sans-serif",
        color: "#e8e4dc"
      }}>{text}</p>

      <button
        onClick={() => onCopy(text, copyKey)}
        style={{
          background: copied === copyKey ? "#22c55e20" : "#2a2a35",
          border: "none",
          borderRadius: 6,
          padding: "8px 16px",
          color: copied === copyKey ? "#22c55e" : "#8a8070",
          fontSize: 12,
          fontFamily: "sans-serif",
          cursor: "pointer",
          transition: "all 0.2s"
        }}
      >
        {copied === copyKey ? "✓ Skopírované!" : "Kopírovať"}
      </button>
    </div>
  );
}
