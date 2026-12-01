import { useEffect, useRef, useState } from "react";
import "./Pickers.css";

const MONTHS = [
    "Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie",
    "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie",
];
const WEEKDAYS = ["L", "Ma", "Mi", "J", "V", "S", "D"];

const pad = (n) => String(n).padStart(2, "0");
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const isSameDay = (a, b) =>
    !!a && !!b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
const formatDate = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;

/**
 * value:    Date | null
 * onChange: (Date) => void   (data la ora 00:00, fus orar local)
 * minDate:  Date | null      (zilele dinainte sunt dezactivate)
 */
function DatePicker({ value, onChange, minDate = null, maxDate = null, excludeIntervals = [], placeholder = "-- / -- / ----" }) {
    const [open, setOpen] = useState(false);
    const [viewDate, setViewDate] = useState(() => startOfDay(value ?? new Date()));
    const rootRef = useRef(null);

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

    const toggle = () => {
        if (!open) {
            const base = value ?? minDate ?? new Date();
            setViewDate(new Date(base.getFullYear(), base.getMonth(), 1));
        }
        setOpen(!open);
    };

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    // Săptămâna începe luni; afișăm mereu 6 rânduri ca să nu "sară" popup-ul
    const offset = (new Date(year, month, 1).getDay() + 6) % 7;
    const cells = Array.from({ length: 42 }, (_, i) => new Date(year, month, 1 - offset + i));

    const today = new Date();
    const min = minDate ? startOfDay(minDate) : null;
    const max = maxDate ? startOfDay(maxDate) : null;
    const blocked = excludeIntervals.map(({ start, end }) => ({
        start: startOfDay(start),
        end: startOfDay(end),
    }));

    const isDisabled = (date) =>
        (min !== null && date < min) ||
        (max !== null && date > max) ||
        blocked.some(({ start, end }) => date >= start && date <= end);

    const changeMonth = (delta) => setViewDate(new Date(year, month + delta, 1));

    const select = (date) => {
        onChange(startOfDay(date));
        setOpen(false);
    };

    return (
        <div className={"picker" + (open ? " open" : "")} ref={rootRef}>
            <button
                type="button"
                className={"picker-trigger" + (value ? "" : " empty")}
                onClick={toggle}
            >
                {value ? formatDate(value) : placeholder}
            </button>

            {open && (
                <div className="picker-popup calendar">
                    <div className="calendar-header">
                        <button type="button" className="calendar-nav" onClick={() => changeMonth(-1)} aria-label="Luna precedentă">
                            ‹
                        </button>
                        <span className="calendar-title">{MONTHS[month]} {year}</span>
                        <button type="button" className="calendar-nav" onClick={() => changeMonth(1)} aria-label="Luna următoare">
                            ›
                        </button>
                    </div>

                    <div className="calendar-grid">
                        {WEEKDAYS.map((d) => (
                            <span key={d} className="calendar-weekday">{d}</span>
                        ))}
                        {cells.map((date) => {
                            const classes = ["calendar-day"];
                            if (date.getMonth() !== month) classes.push("outside");
                            if (isSameDay(date, today)) classes.push("today");
                            if (isSameDay(date, value)) classes.push("selected");

                            return (
                                <button
                                    type="button"
                                    key={date.getTime()}
                                    className={classes.join(" ")}
                                    disabled={isDisabled(date)}
                                    onClick={() => select(date)}
                                >
                                    {date.getDate()}
                                </button>
                            );
                        })}
                    </div>

                    <div className="picker-footer">
                        <button type="button" className="picker-link" disabled={isDisabled(startOfDay(today))} onClick={() => select(new Date())}>
                            Azi
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DatePicker;
