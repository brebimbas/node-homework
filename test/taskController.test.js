require("dotenv").config();
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL; // point to the test database!
const prisma = require("../db/prisma");
const httpMocks = require("node-mocks-http");
const EventEmitter = require("events").EventEmitter;
const {
    index,
    show,
    create,
    update,
    deleteTask,
} = require("../controllers/taskController");

const waitForRouteHandlerCompletion = require("./waitForRouteHandlerCompletion");

// a few useful globals
let user1 = null;
let user2 = null;
let saveRes = null;
let saveData = null;
let saveTaskId = null;

beforeAll(async () => {
    await prisma.task.deleteMany({
        where: {
            User: {
                email: {
                    in: ["user1@example.com", "user2@example.com"],
                },
            },
        },
    });

    await prisma.user.deleteMany({
        where: {
            email: {
                in: ["user1@example.com", "user2@example.com"],
            },
        },
    });

    user1 = await prisma.user.create({
        data: {
            name: "User One",
            email: "user1@example.com",
            hashedPassword: "test-hash-one",
        },
    });

    user2 = await prisma.user.create({
        data: {
            name: "User Two",
            email: "user2@example.com",
            hashedPassword: "test-hash-two",
        },
    });
});

afterAll(async () => {
    await prisma.$disconnect();
});

it("14. cant create a task without a user id", async () => {
    const req = httpMocks.createRequest({
        method: "POST",
        body: {title: "first task"},
    });
    saveRes = httpMocks.createResponse({eventEmitter: EventEmitter});
    try {
        await waitForRouteHandlerCompletion(create, req, saveRes);
    } catch (e) {
        expect(e.name).toBe("TypeError");
    }
});

describe("task controller", () => {
    // Keep your existing user setup and test 14 here.

    it("15. can't create a task with a bogus user id", async () => {
        expect.assertions(1);

        const req = httpMocks.createRequest({
            method: "POST",
            body: {title: "bogus-user task"},
        });
        req.user = {id: -1};

        const res = httpMocks.createResponse({
            eventEmitter: EventEmitter,
        });

        try {
            await waitForRouteHandlerCompletion(create, req, res);
        } catch (error) {
            expect(error.name).toBe("PrismaClientKnownRequestError");
        }
    });

    it("16. creates a task for a valid user", async () => {
        const req = httpMocks.createRequest({
            method: "POST",
            body: {title: "first task"},
        });
        req.user = {id: user1.id};

        saveRes = httpMocks.createResponse({
            eventEmitter: EventEmitter,
        });

        await waitForRouteHandlerCompletion(create, req, saveRes);

        expect(saveRes.statusCode).toBe(201);
    });

    it("17. returns the expected title", () => {
        saveData = saveRes._getJSONData();
        expect(saveData.title).toBe("first task");
    });

    it("18. returns the expected isCompleted value", () => {
        expect(saveData.isCompleted).toBe(false);
    });

    it("19. omits userId from the returned object", () => {
        expect(saveData).not.toHaveProperty("userId");
    });

    it("saves the created task id for later tests", () => {
        saveTaskId = saveData.id;
        expect(saveTaskId).toBeDefined();
    });

    describe("test getting created tasks", () => {
        it("20. can't get a list of tasks without a user id", async () => {
            expect.assertions(1);

            const req = httpMocks.createRequest({method: "GET"});
            const res = httpMocks.createResponse({
                eventEmitter: EventEmitter,
            });

            try {
                await waitForRouteHandlerCompletion(index, req, res);
            } catch (error) {
                expect(error.name).toBe("TypeError");
            }
        });

        it("21. returns 200 for user1's task list", async () => {
            const req = httpMocks.createRequest({method: "GET"});
            req.user = {id: user1.id};

            saveRes = httpMocks.createResponse({
                eventEmitter: EventEmitter,
            });

            await waitForRouteHandlerCompletion(index, req, saveRes);
            expect(saveRes.statusCode).toBe(200);
        });

        it("22. returns one task", () => {
            saveData = saveRes._getJSONData();
            expect(saveData.tasks).toHaveLength(1);
        });

        it("23. returns the expected title in the list", () => {
            expect(saveData.tasks[0].title).toBe("first task");
        });

        it("24. omits userId from the listed task", () => {
            expect(saveData.tasks[0]).not.toHaveProperty("userId");
        });

        it("25. user2 gets 404 for the task list", async () => {
            const req = httpMocks.createRequest({method: "GET"});
            req.user = {id: user2.id};

            const res = httpMocks.createResponse({
                eventEmitter: EventEmitter,
            });

            await waitForRouteHandlerCompletion(index, req, res);
            expect(res.statusCode).toBe(404);
        });

        it("26. user1 can retrieve the created task", async () => {
            const req = httpMocks.createRequest({method: "GET"});
            req.user = {id: user1.id};
            req.params = {id: saveTaskId.toString()};

            const res = httpMocks.createResponse({
                eventEmitter: EventEmitter,
            });

            await waitForRouteHandlerCompletion(show, req, res);
            expect(res.statusCode).toBe(200);
        });

        it("27. user2 can't retrieve the task", async () => {
            const req = httpMocks.createRequest({method: "GET"});
            req.user = {id: user2.id};
            req.params = {id: saveTaskId.toString()};

            const res = httpMocks.createResponse({
                eventEmitter: EventEmitter,
            });

            await waitForRouteHandlerCompletion(show, req, res);
            expect(res.statusCode).toBe(404);
        });
    });

    describe("test updating and deleting tasks", () => {
        it("28. user1 can mark the task completed", async () => {
            const req = httpMocks.createRequest({
                method: "PATCH",
                body: {isCompleted: true},
            });
            req.user = {id: user1.id};
            req.params = {id: saveTaskId.toString()};

            const res = httpMocks.createResponse({
                eventEmitter: EventEmitter,
            });

            await waitForRouteHandlerCompletion(update, req, res);
            expect(res.statusCode).toBe(200);
        });

        it("29. user2 can't update the task", async () => {
            const req = httpMocks.createRequest({
                method: "PATCH",
                body: {isCompleted: false},
            });
            req.user = {id: user2.id};
            req.params = {id: saveTaskId.toString()};

            const res = httpMocks.createResponse({
                eventEmitter: EventEmitter,
            });

            await waitForRouteHandlerCompletion(update, req, res);
            expect(res.statusCode).toBe(404);
        });

        it("30. user2 can't delete the task", async () => {
            const req = httpMocks.createRequest({method: "DELETE"});
            req.user = {id: user2.id};
            req.params = {id: saveTaskId.toString()};

            const res = httpMocks.createResponse({
                eventEmitter: EventEmitter,
            });

            await waitForRouteHandlerCompletion(deleteTask, req, res);
            expect(res.statusCode).toBe(404);
        });

        it("31. user1 can delete the task", async () => {
            const req = httpMocks.createRequest({method: "DELETE"});
            req.user = {id: user1.id};
            req.params = {id: saveTaskId.toString()};

            const res = httpMocks.createResponse({
                eventEmitter: EventEmitter,
            });

            await waitForRouteHandlerCompletion(deleteTask, req, res);
            expect(res.statusCode).toBe(200);
        });

        it("32. user1's task list is empty after deletion", async () => {
            const req = httpMocks.createRequest({method: "GET"});
            req.user = {id: user1.id};

            const res = httpMocks.createResponse({
                eventEmitter: EventEmitter,
            });

            await waitForRouteHandlerCompletion(index, req, res);
            expect(res.statusCode).toBe(404);
        });
    });
});