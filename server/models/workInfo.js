const mongoose = require("mongoose");

const specialDaySchema = new mongoose.Schema({
	startDate: { type: Date, required: true },
	endDate: { type: Date, required: true },
	openTime: { type: String, required: true }, // "09:00"
	closeTime: { type: String, required: true }, // "21:00"
});

const serviceSchema = new mongoose.Schema({
	name: { type: String, required: true },
	price: { type: Number, required: true },
	time: { type: Number, required: true },
});

const workInfoSchema = new mongoose.Schema(
	{
		start_hour: { type: String },
		end_hour: { type: String },
		free_days: { type: Array },
		services: { type: [serviceSchema], default: [] },
		special_days: { type: [specialDaySchema], default: [] },
	},
	{ collection: "work_info" },
);

module.exports = mongoose.connection.useDb("work-info").model("WorkInfo", workInfoSchema);