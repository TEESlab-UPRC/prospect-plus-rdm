import Dropdown from '@/Components/Dropdown';
import MiscImg from '@/../img/misc/MiscImg';
import { analyticsLinkClick } from '@/Helpers/AnalyticsHelpers';
import useTransHelper from '@/Helpers/TransHelpers';
import Websites from '@/Constants/Websites';

const Resources = () => {
    const { t } = useTransHelper();
    const Link = ({ dest, text, noAnalytics = false, ...props }) => (<Dropdown.Link {...props} href={dest} target="_blank" onClick={() => noAnalytics || analyticsLinkClick(dest, text)}>{text}</Dropdown.Link>);

    return (
        <div className="menubar-menu">
            <Dropdown>
                <Dropdown.Trigger>
                    <button type="button" className="!font-medium menubar-menu-trigger">
                        <span>{t("Resources")}</span>
                        <img src={MiscImg.MenuArrow}/>
                    </button>
                </Dropdown.Trigger>

                <Dropdown.Content contentClasses="menubar-menu-content">
                    <Link dest={Websites.PPLearningHandbooks} text={t("Learning handbooks")}/>
                    <Link dest={Websites.PPStories} text={t("PROSPECT stories")}/>
                    <Link dest={Websites.Glossary} text={t("Glossary")}/>
                    <Link dest={Websites.Guidelines} text={t("User guide")}/>
                </Dropdown.Content>
            </Dropdown>
        </div>
    );
};

export default Resources;
