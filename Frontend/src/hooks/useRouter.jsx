import { useEffect, useState } from "react";

const readLocation = () => ({
    pathname: window.location.pathname,
    search: window.location.search,
});

export const navigate = (to, options = {}) => {
    window.history[options.replace ? "replaceState" : "pushState"]({}, "", to);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({ top: 0, behavior: "auto" });
};

export const useRouter = () => {
    const [location, setLocation] = useState(readLocation);

    useEffect(() => {
        const updateLocation = () => setLocation(readLocation());
        window.addEventListener("popstate", updateLocation);
        return () => window.removeEventListener("popstate", updateLocation);
    }, []);

    return { ...location, navigate };
};

export const Link = ({ to, onClick, children, ...props }) => {
    const handleClick = (event) => {
        onClick?.(event);

        if (
            event.defaultPrevented
            || event.button !== 0
            || event.metaKey
            || event.ctrlKey
            || event.shiftKey
            || event.altKey
        ) {
            return;
        }

        event.preventDefault();
        navigate(to);
    };

    return (
        <a href={to} onClick={handleClick} {...props}>
            {children}
        </a>
    );
};
