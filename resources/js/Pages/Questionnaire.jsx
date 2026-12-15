import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Question from '@/Components/Question';
import RDMChart from '@/Components/RDMChart';
import FRCChart from '@/Components/FRCChart';
import ChartDLBtn from '@/Components/ChartDLBtn';
import { onPageLoad, centerTo, isCentered } from '@/Helpers/DomHelpers';
import { getCSSVar } from '@/Helpers/RenderHelpers';
import Layout from '@/Layouts/GeneralLayout';
import { toast } from 'react-toastify';
import SectorCircleImg from '@/../img/sectors/SectorCircleImg';
import { analyticsEvent } from '@/Helpers/AnalyticsHelpers';
import useTransHelper from '@/Helpers/TransHelpers';
import { mapObjValues, filterObjEntries } from '@/Helpers/DataHelpers';

const onChartLoadCenterDelay = 100;
const relevanceCoefficientMax = 5;  // used for normalization
const scalingConstant = 0.541;      // enabler multiplier constant, aka λ

const imgMap = {
    'Public Buildings': SectorCircleImg.PublicBuildings,
    'Private Buildings': SectorCircleImg.PrivateBuildings,
    'Transport & E-mobility': SectorCircleImg.Transport,
    'Lighting': SectorCircleImg.Lighting,
    'Cross Sectoral': SectorCircleImg.CrossSectoral,
    'District Heating & Cooling': SectorCircleImg.HeatingCooling,
    'Renewable Energy Projects': SectorCircleImg.RenewableEnergy
}

const colorMap = mapObjValues({
    'Public Buildings': "blue",
    'Private Buildings': "cyan",
    'Transport & E-mobility': "green",
    'Lighting': "yellow",
    'Cross Sectoral': "lime",
    'District Heating & Cooling': "light-viridian",
    'Renewable Energy Projects': "lime"
}, v => getCSSVar(`pp-${v}`));

const simplifiedAnswers = answers => answers.map(({value, dataset}) => mapObjValues({value, ...dataset}, v => parseInt(v)));                           // to Objects, keeping only their values & related IDs
const ans2Obj = answers => Object.fromEntries(answers.map(d => [d.questionId, d.schemeId ? Object.fromEntries([[d.schemeId, d.answerId]]) : d.answerId])    // format each entry
        .reduce((a, c) => a.has(c[0]) ? Object.assign(a.get(c[0]), c[1]) && a : a.set(c[0], c[1]), new Map())); // merge multiple entries belonging to the same questions and transform entry array to object
const centerToChart = () => {
    let chart = document.getElementById("visible-chart");
    centerTo(chart, true);
};

export default function Questionnaire({ auth, env, locale, questionnaire, currentAnswers, currentEnablerAnswers, analysisTitle, isLegacyAnalysis }) {
    const isEdit = !!currentAnswers;
    const isLegacySector = !!questionnaire.isLegacy;
    const isRDM = !!questionnaire.isRDM;
    const dlQuestionnaireTitle = isRDM ? questionnaire.title : "Quick Finance Readiness Check";
    const resultFilename = [analysisTitle, dlQuestionnaireTitle, "results"].filter(e => e).join(" - ");
    const maxAns = Math.max(...questionnaire.answers.map(a => a.value));
    const maxEnablerAns = isRDM ? Object.fromEntries(questionnaire.enablers.map(e => [e.id, e.questions.map(q => Math.max(...q.answers.map(a => a.value))).reduce((acc, m) => acc + m, 0)])) : {};
    const ansInversionMap = Object.fromEntries(questionnaire.questions.map(q => [q.id, q.invert_ans_val]));
    const relevanceCoefficientMap = isRDM ? mapObjValues(
        Object.groupBy(questionnaire.enablers.flatMap(e => e.schemes.map(s => [e.id, s.id, s.relevance_coefficient])), i => i[1]),  // group by schema IDs
        v => Object.fromEntries(v.map(([eID, sID, RC]) => [eID, RC / relevanceCoefficientMax]))                                     // make values normalized relevance coefficients, keyed by enabler IDs
    ) : {};  // schemaID -> [enablerID -> normalized_RC]
    const pillarMap = isRDM ? Object.fromEntries(questionnaire.pillars.map(p => [p.id, p])) : {};
    const [currentAnswersState, setCurrentAnswersState] = useState(currentAnswers);
    const [initScrollY, setInitScrollY] = useState(window.scrollY);
    const [filled, setFilled] = useState(false);
    const [result, setResult] = useState([0]);
    const [currentEnablerAnswersState, setCurrentEnablerAnswersState] = useState(currentEnablerAnswers);    // TODO impl setCurrentEnablerAnswersState call
    const [enabledEnablers, setEnabledEnablers] = useState(isRDM ? Object.fromEntries(questionnaire.enablers.map(e => [e.id, Object.keys(currentEnablerAnswers ?? {}).includes(e.id)])) : {});
    const { t } = useTransHelper();

    const getAnswersWithInversions = answers => answers.map(a => ansInversionMap[a.questionId] ? Object.assign({}, a, {value: maxAns - a.value}) : a);
    const reduceAns2Percent = answers => answers.reduce((a, c) => a + c.value, 0) / (answers.length * maxAns) * 100;
    const onChartLoad = () => onPageLoad(() => setTimeout(() => window.scrollY == initScrollY && centerToChart(), onChartLoadCenterDelay));

    const DLBtn = () => (<ChartDLBtn filename={resultFilename} callback={() => analyticsEvent("download_results", {
        questionnaire_title: dlQuestionnaireTitle,
        questionnaire_context: isEdit ? "later" : "initial"
    })}/>);

    useEffect(() => onPageLoad(() => {  // executed when loaded in edit mode
        if(isEdit && !filled) showResults(document.getElementById("questionnaire-form"));
    }), [currentAnswers]);

    function calcEnablerBoosts(form){
        let enablerAnswers = simplifiedAnswers(Array.from(form.querySelectorAll(".enablers-container *[data-questionnaire-id]:checked")));
        let maturityScores = mapObjValues(Object.groupBy(enablerAnswers, i => i.questionnaireId), v => v.reduce((acc, a) => acc + a.value, 0));
        let normMaturityScores = mapObjValues(maturityScores, (score, eID) => score / maxEnablerAns[eID]);
        let scoredEnablerIDs = Object.keys(normMaturityScores);
        return mapObjValues(relevanceCoefficientMap, schemeRCs => mapObjValues(         // map calc onto RC matrix
            filterObjEntries(schemeRCs, (RC, eID) => scoredEnablerIDs.includes(eID)),   // only get RCs for scored enablers
            (RC, eID) => normMaturityScores[eID] * RC * scalingConstant * 100           // for each enabler in scheme, multiply by relevance coefficient, scaling constant (λ) & 100 to make it a percentage
        ));
    }

    function showResults(form){
        let answers = simplifiedAnswers(Array.from(form.querySelectorAll(".main-questionnaire-container :checked")));
        if(answers.length == 0) return;
        let answersWithInversions = getAnswersWithInversions(answers);
        if(isRDM){
            let enablerBoosts = isLegacyAnalysis ? {} : calcEnablerBoosts(form);
            setResult(questionnaire.schemes.map(s => ({ // for each scheme included in this questionnaire
                'title': t(s.title),
                'result': reduceAns2Percent(answersWithInversions.filter(a => a.schemeId == s.id || (a.schemeId == null && s.questions.includes(a.questionId)))), // filter for included questions in scheme (and scheme, for questions requiring separate answers) and reduce answers to percentage
                'enablers': enablerBoosts[s.id]
            })));
        }
        else setResult([reduceAns2Percent(answersWithInversions)]);
        analyticsEvent("view_results", {
            questionnaire_title: dlQuestionnaireTitle,
            questionnaire_context: isEdit ? (filled ? "later edit" : "later view") : (filled ? "initial submission edit" : "initial submission view")
        });
        setFilled(true);
        if(!env.debug && answers.length < form.getElementsByClassName("answer-list").length)
            toast.warning(t("Missing answers detected! The results might be inaccurate."), {autoClose: 10000});
        return answers; // TODO return enabler answers
    }

    function onSubmit(e){
        e.preventDefault();
        let answers = showResults(e.target);
        if(!answers) return;
        setInitScrollY(window.scrollY);
        centerToChart();
        answers = ans2Obj(answers);
        setCurrentAnswersState(answers);
        // TODO call setCurrentEnablerAnswersState()
        if(auth.user) router.post(route('questionnaire.store'), {answers}, {preserveState: true, preserveScroll: true,  // TODO send enablers to server
            onSuccess: () => toast.success(t(`Answers ${filled ? "edited" : "saved"} successfully!`)),
            onError: () => toast.error(t("Failed to save answers!"))
        });
    }

    function onEnablerPresenceAnswerChange(e){
        let el = e.target;
        setEnabledEnablers(Object.assign({}, enabledEnablers, {[el.dataset.answerId]: el.checked}));
    }

    function resetState(){
        setResult([0]);
        setFilled(false);
        setInitScrollY(window.scrollY);
    };

    function gotoFRC(){
        resetState();
        analyticsEvent("continue_to_finance_readiness_check");
        router.post(route('questionnaire.load'), {type: 'frc'});
    };

    const gotoAnalyses = () => router.get(route('analyses.render'));
    const gotoHome = () => router.get(route('home.render'));

    return (
        <Layout title={questionnaire.title} auth={auth} env={env} locale={locale}>
            {isRDM && (
                <div className="flex flex-col items-center gap-4 text-center">
                    <h2>Recommendation-Decision Matrix Tool</h2>
                    <img src={imgMap[questionnaire.title]} className="circle-img" />
                </div>
            )}
            <form onSubmit={onSubmit} id="questionnaire-form">
                <legend className="mb-2" style={
                    colorMap[questionnaire.title] ? {color: colorMap[questionnaire.title]} : {}
                }>{t(questionnaire.title)}</legend>
                <hr />
                <div className="gap-5 main-questionnaire-container" children={(!isRDM || isLegacyAnalysis) ? questionnaire.questions.map((q, i) => (
                    <Question question={q} answers={questionnaire.answers} schemes={questionnaire.schemes} currentAnswers={currentAnswersState} key={`q${q.id}`} num={i+1} required={!env.debug}/>
                )) : Object.entries(Object.groupBy(questionnaire.questions, q => q.pillar_id)).map(([pID, Qs]) => (
                    <div className="flex flex-col gap-5 mt-1" key={`pq${pID}`}>
                        <h3 className="text-xl font-bold text-gray-700">{t(pillarMap[pID].title)}</h3>
                        <div className="flex flex-col gap-5">{...Qs.map((q, i) => (
                            <Question question={q} answers={questionnaire.answers} schemes={questionnaire.schemes} currentAnswers={currentAnswersState} key={`q${q.id}`} num={i+1} required={!env.debug}/>
                        ))}</div>
                    </div>
                ))} />
                {(isRDM && !isLegacyAnalysis) && (<>
                    <hr />
                    <div className="enablers-container">
                        <h2 className="text-2xl font-bold text-gray-700">{t("Institutional Enablers")}</h2>
                        <Question question={{id: 0, note: t("Presence (Screening)"), question: t("Are any of the following institutional enablers operating in or near your municipality?")}}
                                answers={questionnaire.enablers.map((e, i) => ({id: e.id, value: i, answer: e.title}))}
                                onChange={onEnablerPresenceAnswerChange}
                                currentAnswers={Object.entries(enabledEnablers).filter(e => e[1]).map(e => e[0])}
                                required={false} multipleAllowed={true} />
                        <div className="flex flex-col gap-5">
                            {questionnaire.enablers.filter(e => enabledEnablers[e.id]).map(e => (
                                <div className="flex flex-col gap-5 mt-1" key={`e${e.id}`}>
                                    <h3 className="text-xl font-bold text-gray-700">{t(e.title)}</h3>
                                    <div className="flex flex-col gap-5">
                                        {e.questions.map((q, i) => (
                                            <Question question={q} answers={q.answers} questionnaireID={e.id} currentAnswers={currentEnablerAnswersState} key={`eq${q.id}`} num={i+1} required={!env.debug}/>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </>)}
                <button type="submit" className="mt-2 pp-btn-cyan">{t(`S${isEdit ? "ave & s" : ""}how results`)}</button>
            </form>
            {filled && (<>
                {isRDM ? (<>
                    <RDMChart barChartPercentages={result} radarChartPercentages={questionnaire.pillars.map((p, i) => ({pillar: t(p.title), score: [60,60,20,70,45,50][i]})) /* TODO radar chart pillar percentages */} baseColor={colorMap[questionnaire.title]} title={questionnaire.title} enablers={questionnaire.enablers} onLoaded={onChartLoad} />
                    {isEdit ? ( // edit mode
                        <DLBtn />
                    ) : (
                        <div className="grid grid-cols-2 gap-4">
                            <DLBtn />
                            <button type="button" onClick={gotoFRC} className="pp-btn-lime">
                                {t("Continue to the Quick Finance Readiness Check")}
                            </button>
                        </div>
                    )}
                </>) : (<>
                    <FRCChart percentage={result[0]} onLoaded={onChartLoad} />
                    <DLBtn />
                </>)}
                <div className="grid grid-cols-2 gap-4">
                    {auth.user ? (
                        <button type="button" onClick={gotoAnalyses} className="pp-btn-yellow">
                            {t("My analyses")}
                        </button>
                    ) : (
                        <button type="button" className="pp-btn-yellow" disabled>
                            {t("Log in to save and view your analyses")}
                        </button>
                    )}
                    <button type="button" onClick={gotoHome} className="pp-btn-yellow">
                        {t("Start a new analysis")}
                    </button>
                </div>
                <div id="offscreen-chart-container">
                    <div>
                        {isRDM ? (
                            <RDMChart barChartPercentages={result} radarChartPercentages={questionnaire.pillars.map((p, i) => ({pillar: t(p.title), score: [60,60,20,70,45,50][i]})) /* TODO radar chart pillar percentages */} baseColor={colorMap[questionnaire.title]} title={questionnaire.title} enablers={questionnaire.enablers} isOffscreen={true} />
                        ) : (
                            <FRCChart percentage={result[0]} isOffscreen={true} />
                        )}
                    </div>
                </div>
            </>)}
        </Layout>
    );
}
