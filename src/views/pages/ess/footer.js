// Microsite footer (replaces the main site footer on this page).
// CMS: { left_text, right_text }
export const EssFooter = ({ data = {}, slug = "ess_footer" }) => {
    const { left_text = "", right_text = "" } = data;
    if (!left_text && !right_text) return null;

    return (
        <footer className="ess_footer" data-slug={slug}>
            <div className="custom-container ess_footer_row">
                <span dangerouslySetInnerHTML={{ __html: left_text }} />
                <span dangerouslySetInnerHTML={{ __html: right_text }} />
            </div>
        </footer>
    );
};
