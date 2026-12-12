import MiscImg from "@/../img/misc/MiscImg";
import useTransHelper from "@/Helpers/TransHelpers";

const Footer = () => {
    const { tHTML } = useTransHelper();

    return (
        <footer>
            <div className="footer-disclaimer">
                <div>
                    <img src={MiscImg.LifeProgramme}/>
                    <p {...tHTML("Co-funded by the European Union under project ID 101212861.")} />
                </div>
                <div className="vr"></div>
                <div>
                    <img src={MiscImg.GreenFund}/>
                    <p {...tHTML("Supported by the Green Fund.")} />
                </div>
            </div>
        </footer>
    );
};

export default Footer;
