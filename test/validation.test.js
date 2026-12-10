const {userSchema} = require("../validation/userSchema");
const {taskSchema, patchTaskSchema} = require("../validation/taskSchema");

const validUser = {
    name: "Bob",
    email: "bob@sample.com",
    password: "SecurePass123!",
};

const validTask = {
    title: "Finish the report",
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

    it("6a. The name must be at least 3 characters.", () => {
        const {error} = userSchema.validate({...validUser, name: "Al"});

        expect(
            error?.details.find((detail) => detail.context.key === "name"),
        ).toBeDefined();
    });

    it("6b. The name must be at most 30 characters.", () => {
        const {error} = userSchema.validate({
            ...validUser,
            name: "A".repeat(31),
        });

        expect(
            error?.details.find((detail) => detail.context.key === "name"),
        ).toBeDefined();
    });

    it("7. If validation is performed on a valid user object, error comes back falsy.", () => {
        const {error} = userSchema.validate(validUser);

        expect(error).toBeFalsy();
    });
});

describe("task object validation tests", () => {
    it("8. The task schema requires a title.", () => {
        const {title, ...taskWithoutTitle} = validTask;
        const {error} = taskSchema.validate(taskWithoutTitle);

        expect(
            error?.details.find((detail) => detail.context.key === "title"),
        ).toBeDefined();
    });

    it("9. If an isCompleted value is specified, it must be valid.", () => {
        const {error} = taskSchema.validate({
            ...validTask,
            isCompleted: "yes",
        });

        expect(
            error?.details.find((detail) => detail.context.key === "isCompleted"),
        ).toBeDefined();
    });

    it("10. If isCompleted is omitted and the rest of the object is valid, validation defaults it to false.", () => {
        const {error, value} = taskSchema.validate(validTask);

        expect({
            errorIsFalsy: !error,
            isCompleted: value.isCompleted,
        }).toEqual({
            errorIsFalsy: true,
            isCompleted: false,
        });
    });

    it("11. If isCompleted is true in the provided object, it remains true after validation.",
        () => {
            const {error, value} = taskSchema.validate({
                ...validTask,
                isCompleted: true,
            });

            expect({
                errorIsFalsy: !error,
                isCompleted: value.isCompleted,
            }).toEqual({
                errorIsFalsy: true,
                isCompleted: true,
            });
        }
    );
});

describe("patch task object validation tests", () => {
    it("12. The patchTaskSchema does not require a title.", () => {
        const {error} = patchTaskSchema.validate({isCompleted: true});

        expect(error).toBeFalsy();
    });

    it("13. If no value is provided for isCompleted, it remains undefined in the returned value.",
        () => {
            const {error, value} = patchTaskSchema.validate({
                priority: "high",
            });

            expect({
                errorIsFalsy: !error,
                isCompleted: value.isCompleted,
            }).toEqual({
                errorIsFalsy: true,
                isCompleted: undefined,
            });
        }
    );
});