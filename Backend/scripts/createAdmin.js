require("../src/config/env");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const validate = require("../src/utils/validator");
const User = require("../src/models/user");

const createFirstAdmin = async () => {
    const firstName = process.env.ADMIN_FIRST_NAME;
    const emailId = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    try {
        validate({ firstName, emailId, password });
        await mongoose.connect(process.env.DB_CONNECT_STRING);

        const existingUser = await User.findOne({ emailId });

        if (existingUser) {
            existingUser.role = "admin";
            await existingUser.save();
            console.log(`Existing account ${emailId} now has the admin role.`);
            return;
        }

        await User.create({
            firstName,
            emailId,
            password: await bcrypt.hash(password, 10),
            role: "admin",
        });

        console.log(`Admin account ${emailId} created successfully.`);
    } catch (error) {
        console.error("Admin setup failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createFirstAdmin();
