import Dropdown from '@/Components/Dropdown';
import MiscImg from '@/../img/misc/MiscImg';
import useTransHelper from '@/Helpers/TransHelpers';
import { GlossaryLink, GuidelinesLink, PPLearningHandbooksLink, PPStoriesLink } from './ExtLink';

const menuItemClasses = 'block w-full px-4 py-2 text-left text-sm leading-5 text-gray-700 hover:bg-gray-100 focus:outline-none focus:bg-gray-100 transition duration-150 ease-in-out';
const menuItemProps = {className: menuItemClasses, noStyle: true};

const Resources = () => {
    const { t } = useTransHelper();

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
                    <PPLearningHandbooksLink {...menuItemProps} text={t("Learning handbooks")}/>
                    <PPStoriesLink {...menuItemProps} text={t("PROSPECT stories")}/>
                    <GlossaryLink {...menuItemProps} text={t("Glossary")}/>
                    <GuidelinesLink {...menuItemProps} text={t("User guide")}/>
                </Dropdown.Content>
            </Dropdown>
        </div>
    );
};

export default Resources;
