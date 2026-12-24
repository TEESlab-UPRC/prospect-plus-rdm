import Email from '@/Components/Email';
import {GAOptOutAddonLink, TEESlabLink} from '@/Components/ExtLink';
import useTransHelper from '@/Helpers/TransHelpers';
import Layout from '@/Layouts/GeneralLayout';

export default function PrivacyPolicy({ auth, env, locale }) {
    const { t, tHTML } = useTransHelper();

    return (
        <Layout title="Privacy Policy" auth={auth} env={env} locale={locale} className="max-w-5xl gap-4 justify-items-start pp-text">
            <h1 className="justify-self-center">{t("Privacy Policy")}</h1>
            <p><i>{t("This Privacy Policy describes how we collect, store, process and use your information when you use this web application.")}</i></p>
            <h2>{t("Who we are")}</h2>
            <p {...tHTML(`
                This web application was created and is hosted by :TEESlabLink.
                The application has been further enhanced within the framework of the LIFE PROSPECT CUBE project.
            `, {TEESlabLink: (<TEESlabLink text={t("TEESlab, the Technoeconomics of Energy Systems laboratory – University of Piraeus")}/>)})}/>
            <p>
                {t('Data controller: TEESlab')}<br />
                {t('Contact details:')} <Email account="teeslab" domain="unipi.gr" />
            </p>
            <h2>{t("What data we collect")}</h2>
            <div>
                <p {...tHTML(`
                    We collect the data <b>registered and logged-in users directly provide</b> to us.<br />
                    More specifically, data provided during registration or when editing your profile:
                `)}/>
                <ul>
                    <li>{t("Username")}</li>
                    <li>{t("Email address")}</li>
                    <li {...tHTML("User password <i>(more accurately, its derivative hash)</i>")}/>
                </ul>
            </div>
            <div>
                <p>{t("Additionally, during your analyses, we collect the following:")}</p>
                <ul>
                    <li>{t("The analysis information you enter")}</li>
                    <li>{t("Your questionnaire answers, including those provided during the municipal capacity assessment, the institutional enablers assessment and the Quick Finance Readiness Check")}</li>
                </ul>
            </div>
            <p {...tHTML("When you create or edit the information of your account or analyses, we might also store <b>creation/modification timestamps</b>.")}/>
            <p {...tHTML(`
                Your <b>IP address</b> might be stored, in order for the application to function and, if required, to protect our services from attacks.<br />
                This applies to all users, not just the registered and logged-in ones.
            `)}/>
            <div>
                <p {...tHTML(`
                    In addition, subject to your consent, we gather <b>analytics</b> data (using Google Analytics 4) in order to prepare <b>aggregated, anonymized statistics on visitors’ activity</b>.
                    This data includes basic information about your device/browser (e.g. language), your region/country (<i>not</i> granular location or IP address),
                    and information as you browse the website and perform certain actions (e.g. view results, edit stored information); specifically:
                `)}/>
                <ul>
                    <li>{t("Whether or not you are logged in")}</li>
                    <li>{t("Current page and title")}</li>
                    <li {...tHTML("Previous page and title (<i>only</i> if it was still within this application)")}/>
                    <li>{t("Whether you are in editing mode (where it applies)")}</li>
                    <li>{t("Current questionnaire title (where it applies)")}</li>
                    <li>{t("Outbound link text/destination (where it applies)")}</li>
                    <li>{t("Unexpected errors received")}</li>
                </ul>
            </div>
            <div>
                <b>{t("We do not intentionally send directly identifying information or specific questionnaire answers to Google Analytics. Analytics data may, however, include online identifiers.")}</b>
                <p {...tHTML(
                    "If you wish to <i><b>opt out</b></i> of making your site activity available to Google Analytics, you can do so by installing the :GAOptOutAddonLink.",
                    {GAOptOutAddonLink: (<GAOptOutAddonLink text={t("Google Analytics Opt-out Browser Add-on")}/>)}
                )}/>
            </div>
            <p {...tHTML(`
                The application is not designed to collect sensitive personal information.
                Users should avoid entering such information in any free-text fields.
            `)} />
            <h2>{t("How we process your information")}</h2>
            <div>
                <p>{t("The reasons we process your information depend on how you interact with this service and include:")}</p>
                <ul>
                    <li>{t("To facilitate account creation, recovery and user authentication")}</li>
                    <li>{t("For the application to function")}</li>
                    <li>{t("To enable registered users to save, retrieve and manage their analyses")}</li>
                    <li>{t("To understand and improve the use and performance of the application, subject to your consent where required")}</li>
                </ul>
            </div>
            <h2>{t("Legal ground for processing your data")}</h2>
            <div>
                <p>{t("We process your data on the applicable legal grounds under Regulation (EU) 2016/679 (GDPR), where such processing is necessary to:")}</p>
                <ul>
                    <li>{t("provide this service to you, as requested")}</li>
                    <li>{t("detect, prevent and address potential security issues concerning our services")}</li>
                    <li>{t("fulfil our legal obligations")}</li>
                    <li>{t("protect your vital interests or the vital interests of a third party, such as situations involving potential threats to a person's safety")}</li>
                </ul>
            </div>
            <h2>{t("With who we share your data")}</h2>
            <p {...tHTML(`
                We do <b>not</b> share your personal data with any third parties.<br />
                Where you have provided your consent, information relating to your site activity may be processed by Google Analytics, as described above.
            `)}/>
            <h2>{t("Usage of cookies")}</h2>
            <i>{t("Cookies are small text files that a website may store on your device when you visit.")}</i>
            <p {...tHTML(`
                <b>This application requires essential cookies to function</b> properly. As such, the application will store these cookies on your device, while you are using it.<br />
                You can configure your browser to block the use of cookies, but that might render this application unusable for you.<br />
                Some of these cookies might be retained for a few days, but if you wish, you can manually delete them from your browser earlier, once you have finished using the application.<br />
                <i>Please note that deleting your cookies will also instantly log you out.</i><br />
            `)}/>
            <p {...tHTML(`
                In addition, Google Analytics uses cookies to function.
                These non-essential cookies are used only with your consent, which you may withdraw at any time.
                For more information, please refer to the section <i>"What data we collect"</i>.
            `)}/>
            <h2>{t("Data retention")}</h2>
            <p {...tHTML(`
                We keep the data listed above for <b>as long as necessary</b> to fulfil the purposes already described.<br />
                When you perform <b>changes</b> on your account or analysis data, the <b>previous data will not be retained</b>.<br />
                When account or analysis data is <b>deleted by the user</b>, it is removed from the application's active database, subject to any applicable legal retention requirements and backup retention periods.
            `)}/>
            <h2>{t("Data safety")}</h2>
            <p {...tHTML(`
                We have implemented appropriate and reasonable technical security measures to secure the date we process and retain.<br />
                While we take appropriate measures to protect your information, no method of data transmission or storage can be guaranteed to be completely secure.
                You should access our services through a secure connection and device.
            `)}/>
            <h2>{t("Your rights")}</h2>
            <p {...tHTML(`
                You can request a <b>full copy</b> or the <b>full erasure</b> of your personal data that we retain by contacting us.<br />
                In addition, the aforementioned data <b>erasure does not include</b> any data we are legally required to retain or for which an applicable exception to the right to erasure exists under the GDPR.
            `)}/>
            <p {...tHTML(`
                <i>Please note that this process is not automated. We will respond to your request within the time limits established by the GDPR.</i>.<br />
                If you are looking to delete specific information, please refer to the <i>"Data retention"</i> section,
                as you might be able to take advantage of the application's functions to delete what you need in an automated way.
            `)}/>
            <p {...tHTML(`
                You may <b>rectify</b> your personal data directly through the application, but you can contact us if you are unable to, in order to assert your rights.<br />
                You may contact us in order to assert your right to find out whether your personal data is <b>being processed or to restrict or to object</b> to the processing thereof.
                Where applicable, you also have the right to data portability and the right to withdraw your consent at any time, without affecting the lawfulness of processing based on consent before its withdrawal.
            `)}/>
            <p {...tHTML(`
                We inform you that you have the right to lodge a complaint to the competent data protection authority, pursuant to Article 77 of the Regulation
                (EU) 2016/679, if you believe that your personal data have been processed in violation of any applicable law concerning data protection.
            `)}/>
            <h2>{t("Policy updates")}</h2>
            <p {...tHTML(`
                We may revise this Privacy & Cookies policy from time to time, for example due to changes in our practices or for other operational,
                legal or regulatory reasons. You should check this page occasionally to ensure you are up to date with the most current version of the policy.
            `)}/>
            <p className='w-full text-right'><i>{t('Last updated: December, 2027')}</i></p>
        </Layout>
    );
}
