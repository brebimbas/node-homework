// services/userService.js
const {Prisma} = require("@prisma/client");
const prisma = require("../db/prisma");

async function findOrCreateGoogleUser(profile) {
    const googleId = profile.id;
    const email = profile.emails?.[0]?.value?.toLowerCase();
    const name = profile.displayName || email;

    if (!googleId || !email) {
        throw new Error("Google profile is missing an ID or email");
    }

    try {
        return await prisma.$transaction(async (tx) => {
            const existingUser = await tx.user.findUnique({
                where: {email},
                select: {id: true, email: true, name: true},
            });

            if (existingUser) {
                return existingUser;
            }

            const user = await tx.user.create({
                data: {
                    email,
                    name,
                    hashedPassword: null,
                },
                select: {id: true, email: true, name: true},
            });

            const welcomeTaskData = [
                {
                    title: "Complete your profile",
                    userId: user.id,
                    priority: "medium",
                },
                {
                    title: "Add your first task",
                    userId: user.id,
                    priority: "high",
                },
                {
                    title: "Explore the app",
                    userId: user.id,
                    priority: "low",
                },
            ];

            await tx.task.createMany({data: welcomeTaskData});

            return user;
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002") {
            const existingUser = await prisma.user.findUnique({
                where: {email},
                select: {id: true, email: true, name: true},
            });

            if (existingUser) return existingUser;
        }

        throw error;
    }
}

module.exports = {findOrCreateGoogleUser};