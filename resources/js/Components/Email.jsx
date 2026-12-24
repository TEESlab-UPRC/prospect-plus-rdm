import { useState, useEffect } from "react";
import useTransHelper from '@/Helpers/TransHelpers';
import { onPageLoad } from "@/Helpers/DomHelpers";

const warmupDelay = 2;  // sec

const Email = ({ account, domain }) => {
    const { t } = useTransHelper();
    const [visible, setVisible] = useState(false);
    const email = `${account}@${domain}`;

    useEffect(() => onPageLoad(() => {
        setVisible(false);
        setTimeout(() => {
            setVisible(true);
        }, warmupDelay * 1000);
    }), [email]);

    return visible ? (
        <a href={`mailto:${email}`}>{email}</a>
    ) : (
        <a>{t("Loading...")}</a>
    );
};

export default Email;
