import { TerminalIcon } from "../components/icons";
import { buttonStyles } from "../components/ui";
import { Link } from "../hooks/useRouter";

const NotFoundPage = () => (
    <div className="grid min-h-[65vh] place-items-center px-4 py-16 text-center">
        <div>
            <TerminalIcon className="mx-auto text-mint" size={42} />
            <p className="mt-6 font-mono text-sm font-bold uppercase tracking-[0.2em] text-mint">Error 404</p>
            <h1 className="mt-3 text-4xl font-semibold text-paper">This route does not exist.</h1>
            <p className="mt-3 text-sm text-muted">The requested page could not be found in the Algora system.</p>
            <Link className={buttonStyles("primary", "mt-7")} to="/">Return home</Link>
        </div>
    </div>
);

export default NotFoundPage;
