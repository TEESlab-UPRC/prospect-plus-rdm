import { analyticsEvent, analyticsException } from '@/Helpers/AnalyticsHelpers';
import { confirm } from '@/Helpers/DialogHelpers';
import { getCSSVar, getTextWidth } from '@/Helpers/RenderHelpers';
import useTransHelper from '@/Helpers/TransHelpers';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'react-toastify';

const Analysis = ({ analysis }) => {
    const { t } = useTransHelper();
    const [deleting, setDeleting] = useState(false);
    const [updating, setUpdating] = useState(false);
    const {id, org, title, sector, hasRDM, hasFRC, isLegacy, isLegacySector} = analysis;

    const editInfo = () => router.post(route('info.load'), {analysis: id});
    const editQ = (type, edit) => router.post(route('questionnaire.load'), Object.assign({type: type}, edit ? {analysis: id} : {}));
    const editFRC = () => editQ('frc', hasFRC);
    const editRDM = () => editQ('rdm', hasRDM);
    const updateA = () => {
        setUpdating(true);
        confirm(t("Please confirm analysis update"), t("Are you sure you want to update this analysis?\nThe latest features and calculations will become available.\nThis cannot be reverted!"),
            () => router.post(route('analyses.update'), {analysis: id}, {preserveState: true, preserveScroll: true,
                onSuccess: () => {
                    toast.success(t("Analysis updated successfully!"));
                    analyticsEvent("updated_analysis_model");
                },
                onError: () => {
                    toast.error(t("Failed to update analysis!"));
                    analyticsException("failed to update analysis model");
                }
            }), null, () => setUpdating(false), t
        );
    };
    const delA = () => {
        setDeleting(true);
        confirm(t("Please confirm deletion"), t("Are you sure you want to delete this analysis?"),
            () => router.post(route('analyses.delete'), {analysis: id}, {preserveState: true, preserveScroll: true,
                onSuccess: () => {
                    toast.success(t("Analysis deleted successfully!"));
                    analyticsEvent("deleted_analysis");
                },
                onError: () => {
                    toast.error(t("Failed to delete analysis!"));
                    analyticsException("failed to delete analysis");
                }
            }), null, () => setDeleting(false), t
        );
    };

    const btnTxt = type => t((type == 'rdm' ? hasRDM : hasFRC) ? "View/Edit" : "Create");
    const frcBtnW = Math.max(64, getTextWidth(t("View/Edit"), 14, getCSSVar("pp-font-def"), 700));

    return (
        <tr className={[...(deleting ? ["pp-table-del"] : []), ...(updating ? ["pp-table-upd"] : [])].join(" ")} children={[
            org, title, sector,
            (<button style={{minWidth: `${frcBtnW}px`}} className={`${hasFRC ? "pp-table-btn-lime" : "pp-table-btn-lime-trans"}`} onClick={editFRC}>{btnTxt("frc")}</button>),
            (<button className="min-w-[64px] pp-table-btn-green" onClick={editRDM}>{btnTxt("rdm")}</button>),
            (<>
                <button className="min-w-[95px] pp-table-btn-cyan" onClick={editInfo}>{t("View/Edit Info")}</button>
                {isLegacy && (<button className="pp-table-btn-viridian" onClick={updateA} {...(isLegacySector ? {disabled: true, title: t("This sector is not supported in the latest version.")} : {})}>{t("Update")}</button>)}
                <button className="pp-table-btn-red" onClick={delA}>{t("Delete")}</button>
            </>)
        ].map((c, i) => (
            <td key={`a${id}c${i}`}>{c}</td>
        ))}/>
    );
};

const Analyses = ({ analyses }) => {
    const { t } = useTransHelper();

    return (
        <table className="pp-analysis-list-table">
            <colgroup children={Array.from({length: 6}, (_, i) => (
                <col key={`c${i}`}/>
            ))}/>
            <thead>
                <tr children={[
                    "Authority/Agency", "Project Title", "Sector", "Quick Finance Readiness Check", "Recommendation-Decision Matrix", "Analysis Actions"
                ].map((h, i) => (
                    <th key={`h${i}`}>{t(h)}</th>
                ))}/>
            </thead>
            <tbody children={analyses.map(a => (
                <Analysis analysis={a} key={`a${a.id}`}/>
            ))}/>
        </table>
    )
};

export default Analyses;
