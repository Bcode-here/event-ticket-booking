import "dotenv/config";
import { prisma } from "./db.js";

await prisma.user.update({
    where: { email: process.argv[2] },
    data: { role: "admin" },
});
console.log("User is now an admin");