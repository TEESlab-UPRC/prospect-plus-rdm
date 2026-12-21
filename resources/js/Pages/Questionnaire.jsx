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
import { mapObjValues, filterObjEntries, mapObjEntries, objArrToObj } from '@/Helpers/DataHelpers';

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
const enAns2Obj = answers => mapObjValues(Object.groupBy(answers, a => a.questionnaireId), a => ans2Obj(a));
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
    const maxEnablerAns = isRDM ? objArrToObj(questionnaire.enablers, 'id', e => Math.sumPrecise(e.questions.map(q => Math.max(...q.answers.map(a => a.value))))) : {};
    const ansMap = objArrToObj(questionnaire.answers, 'id');
    const questionMap = objArrToObj(questionnaire.questions, 'id');
    const ansInversionMap = mapObjValues(questionMap, q => q.invert_ans_val);
    const pillarQuestionWeightSums = isRDM ? mapObjValues(Object.groupBy(questionnaire.questions, q => q.pillar_id), Qs => Qs.reduce((acc, q) => acc + q.weight, 0)) : {};
    const relevanceCoefficientMap = isRDM ? mapObjValues(
        Object.groupBy(questionnaire.enablers.flatMap(e => e.schemes.map(s => [e.id, s.id, s.relevance_coefficient])), i => i[1]),  // group by schema IDs
        v => Object.fromEntries(v.map(([eID, sID, RC]) => [eID, RC / relevanceCoefficientMax]))                                     // make values normalized relevance coefficients, keyed by enabler IDs
    ) : {};  // schemaID -> [enablerID -> normalized_RC]
    const pillarMap = isRDM ? objArrToObj(questionnaire.pillars, 'id') : {};
    const [currentAnswersState, setCurrentAnswersState] = useState(currentAnswers);
    const [initScrollY, setInitScrollY] = useState(window.scrollY);
    const [filled, setFilled] = useState(false);
    const [result, setResult] = useState([0]);
    const [pillarResult, setPillarResult] = useState([]);
    const [currentEnablerAnswersState, setCurrentEnablerAnswersState] = useState(currentEnablerAnswers);
    const [enabledEnablers, setEnabledEnablers] = useState(isRDM ? objArrToObj(questionnaire.enablers, 'id', e => Object.keys(currentEnablerAnswers ?? {}).some(i => i == e.id)) : {});
    const { t } = useTransHelper();

    const getAnswersWithInversions = answers => answers.map(a => {
        if(!ansInversionMap[a.questionId]) return a;
        let value = maxAns - a.value;
        return Object.assign({}, a, {value, answerId: questionnaire.answers.find(a => a.value == value)?.id ?? a.answerId});
    });
    const reduceAns2Percent = answers => answers.reduce((a, c) => a + c.value, 0) / (answers.length * maxAns) * 100;
    const onChartLoad = () => onPageLoad(() => setTimeout(() => window.scrollY == initScrollY && centerToChart(), onChartLoadCenterDelay));

    const DLBtn = () => (<ChartDLBtn filename={resultFilename} callback={() => analyticsEvent("download_results", {
        questionnaire_title: dlQuestionnaireTitle,
        questionnaire_context: isEdit ? "later" : "initial"
    })}/>);

    useEffect(() => onPageLoad(() => {  // executed when loaded in edit mode
        if(isEdit && !filled) showResults(document.getElementById("questionnaire-form"));
    }), [currentAnswers]);

    function calcPillarScores(questionAnswerMap){   // arg: question ID -> answer value, return: pillar ID -> normalized score
        return mapObjValues(
            Object.groupBy(Object.entries(questionAnswerMap).map(([qID, aVal]) => {
                let q = questionMap[qID];
                return [q.pillar_id, q.weight * aVal];
            }), ([pID, wa]) => pID),                                                                                    // group by pillar ID
            (pqVals, pID) => (pqVals.reduce((acc, [pID, wa]) => acc + wa, 0) / pillarQuestionWeightSums[pID]) / maxAns  // for each pillar & its question-answer values, make value per pillar = sum(question_weight * answer_value) / sum(question_weight) and normalize
        );
    }

    function calcEnablerBoosts(enablerAnswers){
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
        let enablerAnswers = simplifiedAnswers(Array.from(form.querySelectorAll(".enablers-container *[data-questionnaire-id]:checked")));
        let answersWithInversions = getAnswersWithInversions(answers);
        if(isRDM){
            let enablerBoosts = {};
            if(isLegacyAnalysis) setPillarResult([]);
            else{
                enablerBoosts = calcEnablerBoosts(enablerAnswers);
                let pillarScoresGenCtxCap = calcPillarScores(objArrToObj(answersWithInversions.filter(a => a.schemeId == null), 'questionId', 'value'));
                setPillarResult(Object.entries(pillarScoresGenCtxCap).map(([pID, score]) => ({pillar: t(pillarMap[pID].title), score: score * 100})));  // turn into array of objects with pillar title & score as a percentage
            }
            setResult(questionnaire.schemes.map(s => { // for each scheme included in this questionnaire
                let schemeAnsWInversions = answersWithInversions.filter(a => a.schemeId == s.id || (a.schemeId == null && s.questions.includes(a.questionId)));
                let baseEoIScore;
                if(isLegacyAnalysis) baseEoIScore = reduceAns2Percent(schemeAnsWInversions);
                else{
                    let schemePillarWeights = objArrToObj(s.pillars, 'id', 'weight');
                    let pillarScores = calcPillarScores(objArrToObj(schemeAnsWInversions, 'questionId', 'value'));
                    let totalMustPassMultiplier = schemeAnsWInversions.filter(({questionId}) => questionMap[questionId].must_pass_schemes.includes(s.id)).map(({answerId}) => ansMap[answerId].must_pass_multiplier).reduce((acc, mul) => acc * mul, 1);
                    baseEoIScore = Math.sumPrecise(Object.entries(pillarScores).map(([pID, score]) => schemePillarWeights[pID] * score)) * totalMustPassMultiplier;
                }
                return {
                    'title': t(s.title),
                    'result': baseEoIScore,
                    'enablers': enablerBoosts[s.id]
                };
            }));
        }
        else setResult([reduceAns2Percent(answersWithInversions)]);
        analyticsEvent("view_results", {
            questionnaire_title: dlQuestionnaireTitle,
            questionnaire_context: isEdit ? (filled ? "later edit" : "later view") : (filled ? "initial submission edit" : "initial submission view")
        });
        setFilled(true);
        if(!env.debug && answers.length < form.getElementsByClassName("answer-list").length)
            toast.warning(t("Missing answers detected! The results might be inaccurate."), {autoClose: 10000});
        return {answers, enablerAnswers};
    }

    function onSubmit(e){
        e.preventDefault();
        let {answers, enablerAnswers} = showResults(e.target);
        if(!answers) return;
        setInitScrollY(window.scrollY);
        centerToChart();
        answers = ans2Obj(answers);
        setCurrentAnswersState(answers);
        enablerAnswers = enAns2Obj(enablerAnswers);
        setCurrentEnablerAnswersState(enablerAnswers)
        if(auth.user) router.post(route('questionnaire.store'), {answers, enabler_answers: enablerAnswers}, {preserveState: true, preserveScroll: true,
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
                                currentAnswers={[Object.entries(enabledEnablers).filter(e => e[1]).map(e => e[0])]}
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
                    <RDMChart barChartPercentages={result} radarChartPercentages={pillarResult} baseColor={colorMap[questionnaire.title]} title={questionnaire.title} enablers={questionnaire.enablers} onLoaded={onChartLoad} />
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
                            <RDMChart barChartPercentages={result} radarChartPercentages={pillarResult} baseColor={colorMap[questionnaire.title]} title={questionnaire.title} enablers={questionnaire.enablers} isOffscreen={true} />
                        ) : (
                            <FRCChart percentage={result[0]} isOffscreen={true} />
                        )}
                    </div>
                </div>
            </>)}
        </Layout>
    );
}
