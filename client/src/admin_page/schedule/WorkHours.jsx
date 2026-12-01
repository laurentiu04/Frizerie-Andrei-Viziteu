import { useEffect, useState, useRef } from "react";
import Select from "../../custom_components/Select.jsx"
import DatePicker from "../../custom_components/DatePicker.jsx";
import TimePicker from "../../custom_components/TimePicker.jsx";
import "./WorkHours.css"

// < IMAGE IMPORTS ===========================>
import clock_img from "../assets/clock.png";
import clock_special_img from "../assets/time-star.png";
import plus_img from "../assets/plus.png";
import delete_img from "../assets/delete.png"
// <==========================================>

function WorkHours({ hours, newData, reset, setSpecialEntries, specialEntries }) {

    const start_hour_ref = useRef(null);
    const end_hour_ref = useRef(null);
    const [startHour, setStartHour] = useState("");
    const [endHour, setEndHour] = useState("");
    const [showMenu, setShowMenu] = useState(false);
    const [specialStartDate, setStartDate] = useState(null);
    const [specialEndDate, setEndDate] = useState(null);
    const [specialStartTime, setStartTime] = useState(null);
    const [specialEndTime, setEndTime] = useState(null);
    const initialSpecialEntries = useRef(structuredClone(specialEntries));
    const [deletedSpecial, setDeletedSpecial] = useState([]);

    function restrictLetter(e) {
        // Permitem tastele de control (Backspace, Delete, Tab, Escape, Enter, Săgeți)
        const isControlKey = [
            "Backspace",
            "Delete",
            "Tab",
            "Escape",
            "Enter",
            "ArrowLeft",
            "ArrowRight",
            "ArrowUp",
            "ArrowDown",
        ].includes(e.key);

        // Dacă nu este tastă de control și nu este cifră (0-9), blocăm acțiunea
        if (!isControlKey && !/[0-9]/.test(e.key)) {
            e.preventDefault();
        }
    }

    useEffect(() => {
        const resetValues = () => {
            start_hour_ref.current.value = "";
            end_hour_ref.current.value = "";
            setStartHour("");
            setEndHour("");
            newData({ start: "", end: "" })
            setSpecialEntries(initialSpecialEntries.current);
            setDeletedSpecial([])
        }

        resetValues();
    }, [reset])

    function handleStartTime() {
        var start_hour = start_hour_ref.current.value;
        if (parseInt(start_hour) > 24) {
            start_hour = "24";
            setStartHour("24");
            setStart("24");
        } else {
            setStartHour(start_hour);
        }
    }

    function handleEndTime() {
        let end_hour = end_hour_ref.current.value;
        if (parseInt(end_hour) > 24) {
            end_hour = "24";
            setEndHour("24");
            setEnd("24");
        } else {
            setEndHour(end_hour);
        }
    }

    function isInvalidTime() {
        const sh = parseInt(startHour);
        const eh = parseInt(endHour);

        if (startHour !== "" && endHour === "") {
            if (hours != null) {
                return sh >= parseInt(hours.end_hour);
            } else {
                return true;
            }
        } else if (startHour !== "" && endHour !== "") {
            return sh >= eh;
        } else if (startHour === "" && endHour !== "") {
            if (hours != null) {
                return parseInt(hours.start_hour) > eh;
            } else {
                return true;
            }
        } else {
            return false;
        }
    }

    const isNewTime = () => {
        if (hours != null) {
            if (startHour === "" && endHour === "") return false;
            else if (
                startHour !== hours.start ||
                endHour !== hours.end
            )
                return true;
            else return false;
        } else {
            if (startHour !== "" || endHour !== "") return true;
            else return false;
        }
    };

    const toMinutes = (hhmm) => {
        const [h, m] = hhmm.split(":").map(Number);
        return h * 60 + m;
    };

    const isSpecialValid = () => {
        if (!specialStartDate || !specialEndDate || !specialStartTime || !specialEndTime) return false;

        // deschiderea trebuie să fie strict înainte de închidere, mereu
        if (toMinutes(specialStartTime) >= toMinutes(specialEndTime)) return false;

        // data de sfârșit nu poate fi înaintea celei de început (comparăm doar ziua)
        const start = new Date(specialStartDate.getFullYear(), specialStartDate.getMonth(), specialStartDate.getDate());
        const end = new Date(specialEndDate.getFullYear(), specialEndDate.getMonth(), specialEndDate.getDate());
        return end >= start;
    };

    const closeMenu = () => {
        setShowMenu(false);
        setStartDate(null);
        setEndDate(null);
        setStartTime(null);
        setEndTime(null);
    };

    const formatDate = (d) =>
        d.toLocaleDateString("ro-RO", { day: "numeric", month: "short", year: "numeric" })
            .replace(".", "");

    const handleAddSpecial = () => {
        if (!isSpecialValid()) return;

        const entry = {
            startDate: formatDate(specialStartDate),  // Date
            endDate: formatDate(specialEndDate),      // Date
            openTime: specialStartTime,   // "09:00"
            closeTime: specialEndTime,    // "21:00"
        };

        setSpecialEntries((prev) => (
            prev.concat([entry])
        ));

        closeMenu();
    };

    const handleDeleteSpecial = (entry) => {
        if (deletedSpecial.includes(entry)) {
            setDeletedSpecial((prev) => (
                prev.filter((el) => (el !== entry))
            ))
            setSpecialEntries((prev) => (
                prev.concat([entry])
            ))
        } else {
            setDeletedSpecial((prev) => (
                prev.concat([entry])
            ))
            setSpecialEntries(((prev) => (
                prev.filter((el) => (el !== entry))
            )))
        }
    }

    useEffect(() => {
        const sendNewData = () => {
            newData({ start: startHour, end: endHour });
        }

        sendNewData();
    }, [startHour, endHour])

    const blockedIntervals = (specialEntries ?? []).map((e) => ({
        start: new Date(e.startDate),
        end: new Date(e.endDate),
    }));

    const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

    const maxEnd = (() => {
        if (!specialStartDate) return null;
        const start = startOfDay(specialStartDate);

        // primul program care începe după data de început aleasă
        const nextStart = blockedIntervals
            .map((i) => startOfDay(i.start))
            .filter((s) => s > start)
            .sort((a, b) => a - b)[0];

        // sfârșitul poate fi cel mult ziua dinainte
        return nextStart
            ? new Date(nextStart.getFullYear(), nextStart.getMonth(), nextStart.getDate() - 1)
            : null;
    })();

    const handleStartDate = (date) => {
        setStartDate(date);
        setEndDate(null); // sfârșitul ales anterior poate deveni invalid
    };

    return (
        <>
            <div className="work-hours">
                <section>
                    <div className="title">
                        <img className="icon" src={clock_img} />
                        <p>Program</p>
                    </div>
                    <div className="main-content">
                        <div className="start">
                            <p>Deschide</p>
                            <input
                                className={
                                    isInvalidTime()
                                        ? "start-time invalid"
                                        : isNewTime()
                                            ? "start-time new"
                                            : "start-time"
                                }
                                maxLength={2}
                                ref={start_hour_ref}
                                placeholder={
                                    hours != undefined ? hours.start + ":00" : null
                                }
                                onFocus={() => {
                                    start_hour_ref.current.value = startHour;
                                }}
                                onBlur={() => {
                                    if (startHour) start_hour_ref.current.value = startHour + ":00";
                                }}
                                onKeyDown={restrictLetter}
                                onChange={handleStartTime}
                            ></input>
                        </div>
                        <div className="end">
                            <p>Închide</p>
                            <input
                                className={
                                    isInvalidTime()
                                        ? "end-time invalid"
                                        : isNewTime()
                                            ? "end-time new"
                                            : "end-time"
                                }
                                maxLength={2}
                                ref={end_hour_ref}
                                placeholder={
                                    hours ? hours.end + ":00" : null
                                }
                                onFocus={() => {
                                    end_hour_ref.current.value = endHour;
                                }}
                                onBlur={() => {
                                    if (endHour) end_hour_ref.current.value = endHour + ":00";
                                }}
                                onKeyDown={restrictLetter}
                                onChange={handleEndTime}
                            ></input>
                        </div>
                    </div>
                </section>
                <section>
                    <div className="title">
                        <img className="icon" src={clock_special_img} />
                        <p>Program special</p>
                    </div>
                    <div className="main-content">
                        <span className="add schedule" onClick={() => setShowMenu(true)}>
                            <img className="icon" src={plus_img} />
                        </span>
                        {specialEntries && specialEntries.length > 0 &&
                            <div className="new-special-entries">
                                {specialEntries.map((entry, index) => (
                                    entry._id ? (
                                        <span key={entry._id} className="entry">
                                            <p className="date">
                                                {formatDate(new Date(entry.startDate))} - {formatDate(new Date(entry.endDate))}
                                            </p>
                                            <p className="time">{entry.openTime} - {entry.closeTime}</p>
                                            <img src={delete_img} onClick={() => handleDeleteSpecial(entry)} />
                                        </span>
                                    ) : (
                                        <span key={index} className="entry new">
                                            <p className="date">{entry.startDate} - {entry.endDate}</p>
                                            <p className="time">{entry.openTime} - {entry.closeTime}</p>
                                            <img src={delete_img} onClick={(ev) => setSpecialEntries((prev) => prev.filter((e) => e !== entry))} />
                                        </span>
                                    )
                                ))}
                            </div>
                        }
                        {deletedSpecial.length > 0 && (
                            <div className="deleted-specials">
                                <p className="label">Șterge</p>
                                {deletedSpecial.map((entry, index) => (
                                    <span key={index} className="entry new delete">
                                        <p className="date">{formatDate(new Date(entry.startDate))} - {formatDate(new Date(entry.endDate))}</p>
                                        <p className="time">{entry.openTime} - {entry.closeTime}</p>
                                        <img src={plus_img} onClick={() => handleDeleteSpecial(entry)} />
                                    </span>
                                ))}
                            </div>
                        )}
                        {showMenu ? (
                            <>
                                <div className="add-menu">
                                    <div className="menu-title">
                                        <h1>Adaugă un program special</h1>
                                        <p>Selectează intervalele de dată și oră</p>
                                    </div>
                                    <div>
                                        <section>
                                            <p>Dată începere</p>
                                            <DatePicker
                                                value={specialStartDate}
                                                onChange={handleStartDate}
                                                minDate={new Date()}
                                                excludeIntervals={blockedIntervals}
                                            />
                                        </section>
                                        <section>
                                            <p>Dată sfârșire</p>
                                            <DatePicker
                                                value={specialEndDate}
                                                onChange={setEndDate}
                                                minDate={specialStartDate ?? new Date()}
                                                maxDate={maxEnd}
                                                excludeIntervals={blockedIntervals}
                                            />
                                        </section>
                                        <section>
                                            <p>Oră deschidere</p>
                                            <TimePicker value={specialStartTime} onChange={setStartTime} />
                                        </section>
                                        <section>
                                            <p>Oră închidere</p>
                                            <TimePicker value={specialEndTime} onChange={setEndTime} />
                                        </section>
                                    </div>
                                    <div className="actions">
                                        <span
                                            className={"button add" + (isSpecialValid() ? "" : " disabled")}
                                            onClick={handleAddSpecial}
                                        >
                                            Adaugă
                                        </span>
                                        <span className="button cancel" onClick={closeMenu}>Anulează</span>
                                    </div>
                                </div>
                            </>
                        ) : null}
                    </div>
                </section>
            </div>
        </>
    )
}

export default WorkHours;