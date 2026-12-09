const {userSchema} = require("../validation/userSchema");
const {taskSchema, patchTaskSchema} = require("../validation/taskSchema");

const validUser = {
    name: "Bob",
    email: "bob@sample.com",
    password: "SecurePass123!",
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

    it("4. The user schema requires a password.", () => {
        const {password, ...userWithoutPassword} = validUser;
        const {error} = userSchema.validate(userWithoutPassword);

        expect(
            error?.details.find((detail) => detail.context.key === "password"),
        ).toBeDefined();
    });

    it("5. The user schema requires a name.", () => {
        const {name, ...userWithoutName} = validUser;
        const {error} = userSchema.validate(userWithoutName);

        expect(
            error?.details.find((detail) => detail.context.key === "name"),
        ).toBeDefined();
    });

    it("6. The name must be valid (3 to 30 characters).", () => {
        for (const name of ["Al", "A".repeat(31)]) {
            const {error} = userSchema.validate({...validUser, name});

            expect(
                error?.details.find((detail) => detail.context.key === "name"),
            ).toBeDefined();
        }
    });

    it("7. If validation is performed on a valid user object, error comes back falsy.", () => {
        const {error} = userSchema.validate(validUser);

        expect(error).toBeFalsy();
    });
});


