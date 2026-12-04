// Helpers shared by the ESS Experience Centre sections.

// Fixed anchor ids for each section; the sticky sub-menu links to these.
export const ESS_ANCHORS = {
    home: "ess-home",
    products: "ess-products",
    cellToSystem: "ess-cell-to-system",
    applications: "ess-applications",
    useCases: "ess-use-cases",
    manufacturing: "ess-manufacturing",
    partners: "ess-partners",
    global: "ess-global",
    ecosystem: "ess-ecosystem",
};

export const isYes = (value) => /^(yes|true|1|y)$/i.test(String(value ?? "").trim());

// "value | label" lines as stat tiles (shared by several views)
export const StatList = ({ text, className = "ess_stats" }) => {
    const stats = parseLines(text);
    if (!stats.length) return null;
    return (
        <div className={className}>
            {stats.map(([value, label], i) => (
                <div className="ess_stat" key={i}>
                    <b>{value}</b>
                    {label && <span>{label}</span>}
                </div>
            ))}
        </div>
    );
};

// CMS textarea fields hold one item per line, parts separated by "|",
// e.g. "shield | High safety | Thermal and chemical stability".
export const parseLines = (text = "") =>
    String(text ?? "")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/?p[^>]*>/gi, "\n")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => line.split("|").map((part) => part.trim()));

// CMS repeaters may arrive as a list, a single object or empty.
export const asList = (value) =>
    (Array.isArray(value) ? value : value ? [value] : []).filter(Boolean);

// "38, 40, 41" -> [38, 40, 41]
export const parseNumbers = (text = "") =>
    String(text ?? "")
        .split(/[,\s;]+/)
        .map((n) => parseFloat(n))
        .filter((n) => Number.isFinite(n));

export const toAnchor = (value = "") =>
    String(value ?? "")
        .trim()
        .replace(/^#/, "");
