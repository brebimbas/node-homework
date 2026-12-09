const {userSchema} = require("../validation/userSchema");
const {taskSchema, patchTaskSchema} = require("../validation/taskSchema");

const validUser = {
    name: "Bob",
    email: "bob@sample.com",
    password: "password",
};

describe("user object validation tests", () => {
    it("1. doesn't permit a trivial password", () => {
        const {error} = userSchema.validate({
            ...validUser,
            password: "password",
        });

        expect(
            error?.details.find((detail) => detail.context.key === "password"),
        ).toBeDefined();
    });

    it("2. The user schema requires that an email be specified", () => {
        const {email, ...userWithoutEmail} = validUser;
        const {error} = userSchema.validate(userWithoutEmail);

        expect(
            error?.details.find((detail) => detail.context.key === "email"),
        ).toBeDefined();
    });

    it("3. The user schema does not accept an invalid email.", () => {
        const {error} = userSchema.validate({
            ...validUser,
            email: "not-an-email",
        });

        expect(
            error?.details.find((detail) => detail.context.key === "email"),
        ).toBeDefined();
    });
});

