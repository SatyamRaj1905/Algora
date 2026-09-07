import { useEffect, useState } from "react";
import { apiRequest, apiUrl } from "../api/client";
import { AlertIcon, RefreshIcon, TerminalIcon } from "./icons";
import { Button, Spinner } from "./ui";

const BackendGate = ({ children }) => {
    const [status, setStatus] = useState("checking");
    const [message, setMessage] = useState("");

    const checkBackend = async () => {
        setStatus("checking");
        setMessage("");

        try {
            const data = await apiRequest("/health");

            if (data.status !== "ok" || data.services?.redis !== "connected") {
                throw new Error("The backend is still connecting to its services.");
            }

            setStatus("ready");
        } catch (error) {
            setMessage(error.message || "The API could not be reached.");
            setStatus("error");
        }
    };

    useEffect(() => {
        checkBackend();
    }, []);

    if (status === "ready") {
        return children;
    }

    return (
        <main className="relative grid min-h-screen place-items-center overflow-hidden bg-void px-5">
            <div className="pointer-events-none absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(183,255,90,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(183,255,90,0.07)_1px,transparent_1px)] [background-size:32px_32px]" />
            <div className="relative w-full max-w-lg border border-line bg-panel p-6 shadow-2xl sm:p-8">
                <div className="flex items-center gap-3 border-b border-line pb-5">
                    <span className="grid h-10 w-10 place-items-center border border-mint/40 bg-mint/10 text-mint">
                        <TerminalIcon />
                    </span>
                    <div>
                        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-mint">ALGORA BOOT</p>
                        <p className="mt-1 text-sm text-muted">Checking application services</p>
                    </div>
                </div>

                {status === "checking" ? (
                    <div className="py-10">
                        <Spinner label="Waiting for API, MongoDB, and Redis" />
                    </div>
                ) : (
                    <div className="py-7">
                        <div className="flex gap-3 text-red-200">
                            <AlertIcon className="mt-0.5 shrink-0" />
                            <div>
                                <h1 className="font-semibold">Backend connection failed</h1>
                                <p className="mt-2 text-sm leading-6 text-muted">{message}</p>
                            </div>
                        </div>
                        <div className="mt-5 border border-line bg-void p-3 font-mono text-xs text-muted">
                            API: {apiUrl}
                        </div>
                        <Button className="mt-5 w-full" onClick={checkBackend}>
                            <RefreshIcon /> Retry connection
                        </Button>
                    </div>
                )}

                <p className="border-t border-line pt-4 text-xs leading-5 text-muted">
                    Start the backend from its own folder and wait for the listening message. Algora only opens after its data services are ready.
                </p>
            </div>
        </main>
    );
};

export default BackendGate;
