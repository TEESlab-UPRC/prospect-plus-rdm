import Resources from '@/Components/Resources';
import Menu from '@/Components/Menu';
import { TEESlabLogo, PROSPECTlogo } from '@/Components/Logo';
import useTransHelper from '@/Helpers/TransHelpers';

const MenuBar = ({ user }) => {
    const { t } = useTransHelper();

    return (
        <div id="menubar">
            <div className="menubar-logos">
                <TEESlabLogo />
                <PROSPECTlogo />
            </div>
            <div>
                <Resources />
                <Menu user={user}/>
            </div>
        </div>
    );
};

export default MenuBar;
