import "./Schedule.css";

import { useEffect, useState } from "react";
import WorkHours from "./WorkHours";
import WorkDays from "./WorkDays";
import Services from "./Services";
import axios from "axios";

function Schedule() {
	const [reloadVar, setReloadVar] = useState(-1);
	const [resetSignal, setResetSignal] = useState(1);

	const [newHours, setNewHours] = useState({ start: "", end: "" })

	const [dataLoaded, setDataLoaded] = useState();
	const [saving, setSaving] = useState(false);

	const [currentWorkData, setCurrentWorkData] = useState(null);

	// >>-------> free days vars <---------<<

	const [services, setUpdatedServices] = useState([]);
	const [newEdit, setNewEdit] = useState(false);
	const [freeDays, setFreeDays] = useState([]);
	const [deletedFreeDays, setDeletedDays] = useState([]);

	const [specialEntries, setSpecialEntries] = useState([]);

	useEffect(() => {
		const getWorkData = async () => {
			try {
				const workData = await axios.get("/api/work-info");

				if (workData.data == null) console.log("no work data found");
				else {
					setCurrentWorkData(workData.data);
					setSpecialEntries(workData.data.special_days)
				}

				setDataLoaded(true);
			} catch (error) {
				console.log("Error while trying to retrieve work data: ", error);
			}
		};

		getWorkData();
	}, [reloadVar]);

	function setVarToDefault() {
		setResetSignal(resetSignal * -1);
		setUpdatedServices([]);
		setNewEdit(false)
	}

	//TODO: fa ca zilele libere care au trecut sa fie sterse din baza de date

	useEffect(() => {
		const checkNewEdit = () => {
			setNewEdit(
				document.getElementsByClassName("new").length != 0 &&
				document.getElementsByClassName("invalid").length == 0,
			);
		};

		checkNewEdit();
	}, [newHours, freeDays, deletedFreeDays, services, specialEntries]);

	async function saveEdit() {
		setSaving(true);
		const changes = {};

		if (newHours.start != "") changes.start_hour = newHours.start;
		if (newHours.end != "") changes.end_hour = newHours.end;

		// Daca am zile noi, si am date in database
		if (freeDays != null && currentWorkData?.free_days) {
			if (deletedFreeDays != null)
				changes.free_days = currentWorkData?.free_days
					.concat(freeDays)
					.filter((item) => !deletedFreeDays.includes(item));
			else changes.free_days = currentWorkData?.free_days.concat(freeDays);
		} else if (freeDays != null) {
			changes.free_days = freeDays;
		} else if (deletedFreeDays != null) {
			changes.free_days = currentWorkData?.free_days.filter(
				(item) => !deletedFreeDays.includes(item),
			);
		}

		if (services.length != 0) {
			const newServiceDetails = [0, 1, 2, 3].map(index => {
				const service = document.getElementsByClassName("service")[index];
				const inputFields = service.getElementsByTagName("input");

				const dbServiceInfo = currentWorkData.services[index];

				const name = inputFields[0].value != "" ? inputFields[0].value : dbServiceInfo.name;
				const price = inputFields[1].value != "" ? parseInt(inputFields[1].value) : dbServiceInfo.price;
				const time = inputFields[2].value != "" ? parseInt(inputFields[2].value) : dbServiceInfo.time;
				const imageURL = dbServiceInfo.imageURL;

				return {
					name: name,
					price: price,
					time: time,
					imageURL: imageURL
				}
			})

			changes.services = newServiceDetails;
		}

		const dbSpecial = currentWorkData?.special_days ?? [];
		const specialChanged =
			specialEntries.some((e) => !e._id) ||        // există intrări noi
			specialEntries.length !== dbSpecial.length;  // s-a șters ceva

		if (specialChanged) {
			changes.special_days = specialEntries.map(
				({ _id, startDate, endDate, openTime, closeTime }) => ({
					_id, // undefined la cele noi, dispare la serializare
					startDate,
					endDate,
					openTime,
					closeTime,
				}),
			);
		}

		try {
			const response = await axios.post("/api/work-info", changes);
			if (response.status == 200) {
				setSaving(false);
				setReloadVar(reloadVar * -1);
				setVarToDefault();
			}
		} catch (error) {
			console.log(error);
		}
	}

	return !dataLoaded ? (
		<>
			<p>loading data...</p>
		</>
	) : (
		<>
			<div className="schedule-ct">
				<WorkHours
					hours={{ start: currentWorkData.start_hour, end: currentWorkData.end_hour }}
					newData={setNewHours}
					reset={resetSignal}
					setSpecialEntries={setSpecialEntries}
					specialEntries={specialEntries}
				/>
				<WorkDays dbFreeDays={currentWorkData.free_days} newDays={setFreeDays} reset={resetSignal} deletedFreeDays={deletedFreeDays} setDeleted={setDeletedDays} />
				<Services dbServices={currentWorkData.services} newServices={setUpdatedServices} reset={resetSignal} services={services} setUpdatedServices={setUpdatedServices} />
				<div className={newEdit ? "edit-actions" : "edit-actions disabled"}>
					<span
						onClick={saveEdit}
						className={saving ? "save-edit saving" : "save-edit"}
					>
						Salvează
					</span>
					<span
						className={saving ? "cancel-edit saving" : "cancel-edit"}
						onClick={setVarToDefault}
					>
						Anulează
					</span>
				</div>
			</div>
		</>
	);
}

export default Schedule;
