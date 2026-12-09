const {userSchema} = require("../validation/userSchema");
const {taskSchema, patchTaskSchema} = require("../validation/taskSchema");

const validUser = {
    name: "Bob",
    email: "bob@sample.com",
    password: "password",
};

describe("user object validation tests", () => {
    it("doesn't permit a trivial password", () => {
        const {error} = userSchema.validate({
            ...validUser,
            password: "password",
        });

        expect(
            error?.details.find((detail) => detail.context.key === "password"),
        ).toBeDefined();
    });

    it("requires an email", () => {
        const {email, ...userWithoutEmail} = validUser;
        const {error} = userSchema.validate(userWithoutEmail);

        expect(
            error?.details.find((detail) => detail.context.key === "email"),
        ).toBeDefined();
    });
});

