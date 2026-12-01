import { useEffect, useState } from "react";
import Select from "../../custom_components/Select";
import "./WorkDays.css"

// <IMAGE IMPORTS ========================>
import free_day_img from "../assets/free_day.png";
import delete_img from "../assets/delete.png";
import plus_img from "../assets/plus.png";
// <======================================>

function WorkDays({ dbFreeDays, newDays, reset, deletedFreeDays, setDeleted}) {

    const [addDayMenu, setAddDayMenu] = useState(false);
    const [yearOps, setYearOps] = useState(null);
    const [monthOps, setMonthOps] = useState(null);
    const [dayOps, setDayOps] = useState(null);
    const [year, setYear] = useState("");
    const [yearToggle, showYear] = useState(true);
    const [month, setMonth] = useState("");
    const [day, setDay] = useState("");
    const [freeDays, setFreeDays] = useState([]);

    const getMonthOps = () => {
        const months = [
            "ian",
            "feb",
            "mar",
            "apr",
            "mai",
            "iun",
            "iul",
            "aug",
            "sep",
            "oct",
            "noi",
            "dec",
        ];

        return months;
    };

    useEffect(() => {
        const getYearOps = () => {
            const currYear = new Date(Date.now()).getFullYear();
            const years = [{ value: currYear.toString(), label: <p>{currYear}</p> }];

            for (let i = 1; i <= 10; i++) {
                years.push({
                    value: (currYear + i).toString(),
                    label: <p>{currYear + i}</p>,
                });
            }
            setYearOps(years);
        };

        setMonthOps(getMonthOps().map((month) => ({
            value: month,
            label: <p>{month}</p>,
        })))
        getYearOps();
    }, [addDayMenu]);

    useEffect(() => {
        const getDayOps = () => {
            // how data looks inside db: "12 ian" or "12 ian 2026"
            const months = [
                "ian",
                "feb",
                "mar",
                "apr",
                "mai",
                "iun",
                "iul",
                "aug",
                "sep",
                "oct",
                "nov",
                "dec",
            ];

            const days = [];
            let currFreeDays = dbFreeDays || [];

            if (freeDays)
                currFreeDays = freeDays.concat(currFreeDays);
            const monthIndex = months.indexOf(month);

            const lastDayOfMonth = new Date(new Date().getFullYear(), monthIndex + 1, 0).getDate();

            const norm = (s) =>
                String(s).normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();

            const freeSet = new Set(currFreeDays.map(norm));

            for (let i = 1; i <= lastDayOfMonth; i++) {
                const key = !yearToggle
                    ? `${i} ${month}${year ? " " + year : ""}`
                    : `${i} ${month}`;

                if (!freeSet.has(norm(key))) {
                    days.push({ value: i.toString(), label: <p>{i}</p> });
                }
            }
            setDayOps(days);
        };

        if (month != "") getDayOps();
    }, [month, year, yearToggle, dbFreeDays]);

    const handleDayDelete = (ev) => {
        const parentText = ev.target.parentElement.innerText;
        if (deletedFreeDays === null) setDeleted([parentText]);
        else {
            if (!deletedFreeDays.includes(parentText))
                setDeleted((prev) => prev.concat([parentText]));
            else setDeleted(deletedFreeDays.filter((el) => el != parentText));
        }
    };

    const handleAddButton = (ev) => {
        const formatedDay = `${day} ${month}${yearToggle || year == "" ? "" : " " + year}`;
        if (dbFreeDays != null) {
            setFreeDays((prev) => prev.concat(formatedDay))
            newDays((prev) => prev.concat(formatedDay))
        }
        else {
            setFreeDays([formatedDay]);
            newDays([[formatedDay]]);
        } 

    setAddDayMenu(false);
    setDay("");
    setMonth("");
    setYear("");
    showYear(true);
}

useEffect(() => {
    const reset = () => {
        setFreeDays([]);
        newDays([]);
        setDeleted([]);
    }

    reset();
}, [reset])

return (
    <>
        {/* >==============> WORK DAYS <=================< */}
        <div className="work-days">
            <div className="title">
                <img className="icon" src={free_day_img} />
                <p>Zile libere</p>
            </div>
            <div className="main-content">
                <section>
                    {addDayMenu ? (
                        <>
                            <span className="overlay"></span>
                            <div className="addDayMenu">
                                <div className="menu-title">
                                    <h1>Adaugă o zi liberă</h1>
                                    <p>Selectează data pentru ziua liberă</p>
                                </div>
                                <div className="section">
                                    <div className="name">
                                        <p>An </p>
                                        <input type="checkbox" onChange={(val) => { showYear(!val.target.checked) }} />
                                    </div>
                                    <Select options={yearOps} className={!yearToggle ? "" : "disabled"} onChange={setYear} />
                                </div>
                                <div className="section">
                                    <p>Lună </p>
                                    <Select options={monthOps} onChange={setMonth} />
                                </div>
                                <div className="section">
                                    <p>Zi </p>
                                    <Select options={dayOps} onChange={setDay} />
                                </div>
                                <div className="section" style={{ justifyContent: "center" }}>
                                    <span className="cancel-button" onClick={() => {
                                        setAddDayMenu(false);
                                        setDay("");
                                        setMonth("");
                                        setYear("");
                                        showYear(true);
                                    }}>Anulează</span>
                                    <span className={day && month ? "add-button" : "add-button disabled"} onClick={(ev) => handleAddButton(ev)}>Adaugă</span>
                                </div>
                            </div>
                        </>
                    ) : (
                        <span className="add day" onClick={() => setAddDayMenu(true)}>
                            <img className="icon" src={plus_img} />
                        </span>
                    )}
                    <div className="freeDays">
                        {getMonthOps().map((month, index) => (
                            <div key={index} className="table-row">
                                <p className="row-label">{month}</p>
                                <div className="row-elements">
                                    {dbFreeDays.filter((e) => (e.includes(month))).map((date) => (
                                        <span key={date} className={
                                            deletedFreeDays != null && deletedFreeDays.includes(date)
                                                ? "elem delete new"
                                                : "elem"
                                        }>
                                            {date}
                                            <img src={delete_img} onClick={handleDayDelete} />
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
                {freeDays.length > 0 && (
                    <section>
                        <div className="newFreeDays">
                            <span className="label">Adăugate</span>
                            {freeDays.map((day) => (
                                <span className="elem new" key={day}>
                                    {day}
                                    <img
                                        src={plus_img}
                                        onClick={(event) => {
                                            if (freeDays.length == 1) {
                                                setFreeDays([]);
                                                newDays([]);
                                                return;
                                            }

                                            const elemLabel =
                                                event.currentTarget.parentElement.textContent;
                                            const newList = freeDays.filter(
                                                (item) => item != elemLabel,
                                            );
                                            setFreeDays(newList);
                                            newDays(newList)
                                        }}
                                    />
                                </span>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    </>
)
}

export default WorkDays;