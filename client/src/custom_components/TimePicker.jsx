import { useEffect, useRef, useState } from "react";
import "./Pickers.css";

const pad = (n) => String(n).padStart(2, "0");

/**
 * value:      string "HH:MM" (24h, ex. "21:00") | null
 * onChange:   (string) => void
 * minTime:    string "HH:MM" | null — orele/minutele <= minTime sunt dezactivate
 *             (adică valoarea aleasă trebuie să fie STRICT după minTime)
 * minuteStep: pasul minutelor (5 => 00, 05, 10 ... 55); pune 1 pentru toate minutele
 */
function TimePicker({ value, onChange, minTime = null, minuteStep = 5, placeholder = "00:00" }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const hoursRef = useRef(null);
    const minutesRef = useRef(null);

    const [selHour, selMinute] = value ? value.split(":") : [null, null];
    const [minH, minM] = minTime ? minTime.split(":") : [null, null];

    const hours = Array.from({ length: 24 }, (_, i) => pad(i));
    const minutes = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => pad(i * minuteStep));
    const lastMinute = minutes[minutes.length - 1];

    // Ora pe baza căreia se validează minutele (dacă nu e aleasă încă nicio oră)
    const effectiveHour = selHour ?? minH ?? "00";

    const isHourDisabled = (hh) =>
        minTime !== null && (hh < minH || (hh === minH && lastMinute <= minM));

    const isMinuteDisabled = (mm) =>
        minTime !== null && effectiveHour === minH && mm <= minM;

    // Închide la click în afară sau Escape
    useEffect(() => {
        if (!open) return;

        const onMouseDown = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
        };
        const onKeyDown = (e) => {
            if (e.key === "Escape") setOpen(false);
        };

        document.addEventListener("mousedown", onMouseDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("mousedown", onMouseDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    // La deschidere, centrează valoarea selectată în fiecare listă
    useEffect(() => {
        if (!open) return;

        [hoursRef.current, minutesRef.current].forEach((list) => {
            const item = list?.querySelector(".selected");
            if (list && item) {
                list.scrollTop = item.offsetTop - list.clientHeight / 2 + item.clientHeight / 2;
            }
        });
    }, [open]);

    const pickHour = (hh) => {
        let mm = selMinute ?? "00";
        // dacă noua oră e chiar ora minimă, mută minutele pe primul minut permis
        if (minTime !== null && hh === minH && mm <= minM) {
            mm = minutes.find((m) => m > minM);
        }
        onChange(`${hh}:${mm}`);
    };

    const pickMinute = (mm) => onChange(`${effectiveHour}:${mm}`);

    return (
        <div className={"picker" + (open ? " open" : "")} ref={rootRef}>
            <button
                type="button"
                className={"picker-trigger" + (value ? "" : " empty")}
                onClick={() => setOpen(!open)}
            >
                {value ?? placeholder}
            </button>

            {open && (
                <div className="picker-popup time-popup">
                    <div className="time-columns">
                        <div className="time-list" ref={hoursRef}>
                            {hours.map((hh) => (
                                <button
                                    type="button"
                                    key={hh}
                                    className={"time-item" + (hh === selHour ? " selected" : "")}
                                    disabled={isHourDisabled(hh)}
                                    onClick={() => pickHour(hh)}
                                >
                                    {hh}
                                </button>
                            ))}
                        </div>
                        <div className="time-list" ref={minutesRef}>
                            {minutes.map((mm) => (
                                <button
                                    type="button"
                                    key={mm}
                                    className={"time-item" + (mm === selMinute ? " selected" : "")}
                                    disabled={isMinuteDisabled(mm)}
                                    onClick={() => pickMinute(mm)}
                                >
                                    {mm}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="picker-footer">
                        <button type="button" className="picker-link" onClick={() => setOpen(false)}>
                            Gata
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default TimePicker;
