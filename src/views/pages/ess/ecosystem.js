import { EssIcon } from "./ess-icons";
import { ESS_ANCHORS, StatList, asList, isYes } from "./utils";

// CMS: { title, description, stats, here_label, list: [{ icon, title, description, here }] }
export const EssEcosystem = ({ data = {}, slug = "ess_ecosystem" }) => {
    const { title = "", description = "", stats, here_label = "You are here" } = data;
    const nodes = asList(data?.list).filter((n) => n?.title);

    return (
        <section className="ess_section ess_section_alt ess_eco" id={ESS_ANCHORS.ecosystem} data-slug={slug}>
            <div className="custom-container">
                <div className="ess_head">
                    <h2 className="ess_title" dangerouslySetInnerHTML={{ __html: title }} />
                    {description && <p className="ess_lead" dangerouslySetInnerHTML={{ __html: description }} />}
                </div>
                <StatList text={stats} className="ess_stats ess_eco_stats" />
                {nodes.length > 0 && (
                    <div className="ess_card ess_eco_flow">
                        {nodes.map((n, i) => {
                            const here = isYes(n.here);
                            return (
                                <div className={`ess_eco_node${here ? " here" : ""}`} key={i}>
                                    {here && <span className="ess_tag">{here_label}</span>}
                                    <EssIcon name={n.icon} />
                                    <b>{n.title}</b>
                                    {n.description && <span>{n.description}</span>}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};
