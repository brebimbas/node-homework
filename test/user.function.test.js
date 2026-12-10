require("dotenv").config();
const request = require("supertest");
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
const prisma = require("../db/prisma");

let agent;

const {app, server} = require("../app");

beforeAll(async () => {
    await prisma.task.deleteMany();
    await prisma.user.deleteMany();

    agent = request.agent(app);
});

afterAll(async () => {
    if (server.listening) {
        await new Promise((resolve, reject) => {
            server.close((error) => {
                if (error) reject(error);
                else resolve();
            });
        });
    }
    await prisma.$disconnect();
});

let saveRes = null;
let registrationCsrfToken = null;

describe("register a user ", () => {
    it("46. it creates the user entry", async () => {
        const newUser = {
            name: "John Deere",
            email: "jdeere@example.com",
            password: "Pa$$word20",
        };

        saveRes = await agent
            .post("/api/users/register")
            .send(newUser);

        registrationCsrfToken = saveRes.body.csrfToken;

        expect(saveRes.status).toBe(201);
    });

    it("47. registration returns the expected name", () => {
        expect(saveRes.body.user.name).toBe("John Deere");
    });
});

it("48. registration returns a csrfToken", () => {
    expect(registrationCsrfToken).toBeDefined();
});

it("49. can log on as the registered user", async () => {
    saveRes = await agent
        .post("/api/users/logon")
        .send({
            email: "jdeere@example.com",
            password: "Pa$$word20",
        });

    expect(saveRes.status).toBe(200);
});

it("50. logged-in user can access tasks", async () => {
    const res = await agent.get("/api/tasks");

    expect(res.status).not.toBe(401);
});

it("51. can log out", async () => {
    const res = await agent
        .post("/api/users/logoff")
        .set("X-CSRF-Token", registrationCsrfToken);

    expect(res.status).toBe(200);
});

it("52. logged-out user can no longer access tasks", async () => {
    const res = await agent.get("/api/tasks");

    expect(res.status).toBe(401);
});