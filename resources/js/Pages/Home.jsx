import { router } from '@inertiajs/react';
import Layout from '@/Layouts/GeneralLayout';
import { useEffect } from 'react';
import { onPageLoad } from '@/Helpers/DomHelpers';
import { toast } from 'react-toastify';
import { ConsortiumLogos } from '@/Components/Logo';
import { PrivacyPolicyLink } from '@/Components/IntLink';
import { GuidelinesLink, PPLearningProgrammeLink, PROSPECTlink } from '@/Components/ExtLink';
import useTransHelper from '@/Helpers/TransHelpers';

const start = () => router.post(route('info.load'));

export default function Home({ auth, env, locale }) {
    const { t, tHTML } = useTransHelper();

    useEffect(() => onPageLoad(() => auth.user || toast.info(t("Guest mode: log in if you want your analyses to be saved!"), {autoClose: 10000})), []);

    return (
        <Layout title="Home" auth={auth} env={env} locale={locale} className="grid grid-cols-1">
            <h2 className="text-center">
                Recommendation-Decision Matrix Tool<br />
                for selecting financing schemes
            </h2>
            <hr />
            <div className="flex flex-col gap-3 text-left pp-text">
                <h3 className="text-center" {...tHTML(`
                    Explore financing options. Assess your readiness. Unlock opportunities.
                `)}/>
                <p {...tHTML(`
                    Innovative financing can help cities turn their energy and climate ambitions into concrete investments.
                    But how can they identify and activate the right financing opportunities?
                `)}/>
                <p {...tHTML(`
                    The <b>PROSPECT Recommendation – Decision Matrix tool</b> is designed to help them take these first steps!
                `)}/>
                <p {...tHTML(`
                    A <b>practical</b>, <b>interactive</b> and <b>easy-to-use</b> tool, <b>freely accessible</b> to all local and regional authorities and their implementing agencies,
                    it supports informed decision-making and the exploration of innovative financing schemes across <b>six thematic areas</b>:
                `)}/>
                <ul>
                    <li>{t("Public Buildings")}</li>
                    <li>{t("Private Buildings")}</li>
                    <li>{t("Lightning")}</li>
                    <li>{t("Transport & E-mobility")}</li>
                    <li>{t("District Heating & Cooling")}</li>
                    <li>{t("Renewable Energy Projects")}</li>
                </ul>
                <p {...tHTML("<b>How does the tool work?</b> The upgraded Recommendation – Decision Matrix tool combines three complementary assessment layers:")}/>
                <ul>
                    <li {...tHTML(`
                        <b>Thematic applicability:</b> identification of relevant financing schemes for the selected thematic area.
                    `)}/>
                    <li {...tHTML(`
                        <b>Municipal capacity assessment:</b> 31 questions structured around six readiness pillars,
                        with a differentiated weighting system informed by the expertise of PROSPECT mentors.
                    `)}/>
                    <li {...tHTML(`
                        <b>Institutional enablers assessment:</b> evaluation of the potential contribution of Energy Agencies,
                        Energy Communities and One-Stop Shops, based on their presence, maturity and relevance to each financing scheme.
                    `)}/>
                </ul>
                <p {...tHTML(`
                    Through enhanced visualisations, the tool provides a context-specific indication of the <b>Ease of Implementation</b> of each relevant financing scheme,
                    helping users identify strengths, readiness gaps and opportunities for institutional collaboration.
                `)}/>
                <p {...tHTML(`
                    Users can complement their assessment with the <b>Quick Finance Readiness Check</b>, which provides a preliminary indication of their project's financial maturity.
                `)}/>
                <p {...tHTML(`
                    The assessment is designed to be <b>repeated over time</b> throughout project planning and preparation,
                    while also serving as <b>a capacity-building resource</b> for exploring innovative financing mechanisms and their areas of application.
                `)}/>
                <p {...tHTML("<b>First-time user?</b> Check out the :GuidelinesLink.", {GuidelinesLink: (<GuidelinesLink text={t("Recommendation-Decision Matrix tool User Guide")}/>)})}/>
            </div>
            <button type="button" onClick={start} className="self-center my-2 text-2xl w-52 sm:w-64 pp-btn-green justify-self-center">{t("Start!")}</button>
            <p className="text-sm pp-text" {...tHTML(`
                Originally developed under the Horizon 2020 PROSPECT project and subsequently upgraded through PROSPECT+,
                the Recommendation – Decision Matrix tool has been further enhanced under :PROSPECTlink,
                strengthening the capacity of local and regional authorities to explore :PPLearningProgrammeLink for their sustainable energy and climate investments.
            `, {
                PROSPECTlink: (<PROSPECTlink text={t("LIFE PROSPECT CUBE")}/>),
                PPLearningProgrammeLink: (<PPLearningProgrammeLink text={t("innovative financing schemes")}/>)
            })}/>
            <ConsortiumLogos />
            <PrivacyPolicyLink className="mr-2 text-right justify-self-end"/>
        </Layout>
    );
}
