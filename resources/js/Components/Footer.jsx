import MiscImg from "@/../img/misc/MiscImg";
import useTransHelper from "@/Helpers/TransHelpers";

const Footer = () => {
    const { tHTML } = useTransHelper();

    return (
        <footer>
            <div className="footer-disclaimer">
                <div>
                    <img src={MiscImg.LifeProgramme}/>
                    <p>Co-funded by the European Union under project ID 101212861.</p>
                </div>
                <div className="vr"></div>
                <div>
                    <img src={MiscImg.GreenFund}/>
                    <p>Supported by the Green Fund.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
