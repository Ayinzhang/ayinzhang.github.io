document.addEventListener("DOMContentLoaded", function () {
    const msgToEnglish = "EN";
    const msgToChinese = "ZH";

    const isOnEnglishSite = () => /^\/en(?:\/|$)/.test(window.location.pathname);

    const setTranslateButtonText = () => {
        const btn = document.getElementById("translateLink");
        if (btn) btn.textContent = isOnEnglishSite() ? msgToChinese : msgToEnglish;
    };

    const getTranslatedUrl = () => {
        const targetUrl = new URL(window.location.href);
        if (isOnEnglishSite()) {
            targetUrl.pathname = targetUrl.pathname.replace(/^\/en(?=\/|$)/, "") || "/";
        } else {
            targetUrl.pathname = `/en${targetUrl.pathname}`;
        }
        return targetUrl;
    };

    const getTaxonomy = (pathname) => {
        const sitePath = pathname.replace(/^\/en(?=\/|$)/, "");
        const match = sitePath.match(/^\/(tags|categories)\/[^/]+(?:\/|$)/);
        return match ? match[1] : null;
    };

    const switchLang = async () => {
        const targetUrl = getTranslatedUrl();
        const taxonomy = getTaxonomy(targetUrl.pathname);
        if (taxonomy) {
            try {
                const response = await fetch(targetUrl.href, { method: "HEAD", cache: "no-cache" });
                if (!response.ok) {
                    targetUrl.pathname = `${isOnEnglishSite() ? "" : "/en"}/${taxonomy}/`;
                    targetUrl.search = "";
                    targetUrl.hash = "";
                }
            } catch (error) {
                console.warn("Could not verify translated taxonomy page; opening its index instead.", error);
                targetUrl.pathname = `${isOnEnglishSite() ? "" : "/en"}/${taxonomy}/`;
                targetUrl.search = "";
                targetUrl.hash = "";
            }
        }
        window.location.href = targetUrl.href;
    };

    // Butterfly v5.x delegates #translateLink clicks via #rightside to
    // window.translateFn.translatePage(). Override that function so the
    // delegated handler triggers our cross-site redirect instead of tw_cn's
    // simplified/traditional conversion.
    const overrideAndLabel = () => {
        window.translateFn = window.translateFn || {};
        window.translateFn.translatePage = switchLang;
        setTranslateButtonText();
    };

    overrideAndLabel();
    document.addEventListener("pjax:complete", overrideAndLabel);
});
